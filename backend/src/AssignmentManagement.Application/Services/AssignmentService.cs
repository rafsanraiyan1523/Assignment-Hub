using AssignmentManagement.Application.Common.Exceptions;
using AssignmentManagement.Application.Common.Interfaces;
using AssignmentManagement.Application.DTOs.Assignments;
using AssignmentManagement.Domain.Enums;
using Microsoft.Extensions.Logging;
using DomainAssignment = AssignmentManagement.Domain.Entities.Assignment;

namespace AssignmentManagement.Application.Services;

public class AssignmentService : IAssignmentService
{
    private readonly IAssignmentRepository _assignmentRepository;
    private readonly IClassRepository _classRepository;
    private readonly ISubjectRepository _subjectRepository;
    private readonly ITeacherAssignmentRepository _teacherAssignmentRepository;
    private readonly IStudentEnrollmentRepository _studentEnrollmentRepository;
    private readonly ISubmissionRepository _submissionRepository;
    private readonly ICurrentUserService _currentUserService;
    private readonly ILogger<AssignmentService> _logger;

    public AssignmentService(
        IAssignmentRepository assignmentRepository,
        IClassRepository classRepository,
        ISubjectRepository subjectRepository,
        ITeacherAssignmentRepository teacherAssignmentRepository,
        IStudentEnrollmentRepository studentEnrollmentRepository,
        ISubmissionRepository submissionRepository,
        ICurrentUserService currentUserService,
        ILogger<AssignmentService> logger)
    {
        _assignmentRepository = assignmentRepository;
        _classRepository = classRepository;
        _subjectRepository = subjectRepository;
        _teacherAssignmentRepository = teacherAssignmentRepository;
        _studentEnrollmentRepository = studentEnrollmentRepository;
        _submissionRepository = submissionRepository;
        _currentUserService = currentUserService;
        _logger = logger;
    }

    public async Task<IReadOnlyList<AssignmentDto>> GetAllAsync(CancellationToken cancellationToken)
    {
        var assignments = _currentUserService.Role switch
        {
            UserRole.Admin => await _assignmentRepository.GetAllAsync(cancellationToken),
            UserRole.Teacher => await _assignmentRepository.GetAllForTeacherAsync(_currentUserService.UserId, cancellationToken),
            UserRole.Student => await GetEligibleForStudentAsync(cancellationToken),
            _ => []
        };

        return assignments.Select(MapToDto).ToList();
    }

    public async Task<AssignmentDto> GetByIdAsync(Guid id, CancellationToken cancellationToken)
    {
        var assignment = await GetVisibleAssignmentOrThrowAsync(id, cancellationToken);
        return MapToDto(assignment);
    }

    public async Task<AssignmentDto> CreateAsync(CreateAssignmentRequestDto request, CancellationToken cancellationToken)
    {
        if (await _classRepository.GetByIdAsync(request.SchoolClassId, cancellationToken) is null)
        {
            throw new ValidationException("SchoolClassId does not refer to an existing class.");
        }

        if (await _subjectRepository.GetByIdAsync(request.SubjectId, cancellationToken) is null)
        {
            throw new ValidationException("SubjectId does not refer to an existing subject.");
        }

        var teacherId = _currentUserService.UserId;

        if (!await _teacherAssignmentRepository.ExistsAsync(teacherId, request.SchoolClassId, request.SubjectId, cancellationToken))
        {
            throw new ForbiddenException("You are not assigned to teach this subject in this class.");
        }

        if (request.Deadline <= DateTime.UtcNow)
        {
            throw new ValidationException("Deadline must be in the future.");
        }

        var assignment = new DomainAssignment
        {
            Id = Guid.NewGuid(),
            Title = request.Title,
            Description = request.Description,
            Deadline = request.Deadline,
            MaximumMarks = request.MaximumMarks,
            AllowLateSubmissions = request.AllowLateSubmissions,
            SchoolClassId = request.SchoolClassId,
            SubjectId = request.SubjectId,
            TeacherId = teacherId,
            Status = AssignmentStatus.Draft
        };

        await _assignmentRepository.AddAsync(assignment, cancellationToken);
        _logger.LogInformation("Assignment {AssignmentId} '{Title}' created by teacher {TeacherId} as Draft", assignment.Id, assignment.Title, teacherId);

        var created = await _assignmentRepository.GetByIdAsync(assignment.Id, cancellationToken);
        return MapToDto(created!);
    }

    public async Task<AssignmentDto> UpdateAsync(Guid id, UpdateAssignmentRequestDto request, CancellationToken cancellationToken)
    {
        var assignment = await GetOwnedAssignmentOrThrowAsync(id, cancellationToken);

        if (request.MaximumMarks < assignment.MaximumMarks)
        {
            var highestGivenMarks = await _submissionRepository.GetHighestMarksAsync(id, cancellationToken);
            if (highestGivenMarks.HasValue && request.MaximumMarks < highestGivenMarks.Value)
            {
                throw new ConflictException(
                    $"Cannot lower MaximumMarks below {highestGivenMarks.Value} - a submission has already been given that many marks.");
            }
        }

        assignment.Title = request.Title;
        assignment.Description = request.Description;
        assignment.Deadline = request.Deadline;
        assignment.MaximumMarks = request.MaximumMarks;
        assignment.AllowLateSubmissions = request.AllowLateSubmissions;

        await _assignmentRepository.UpdateAsync(assignment, cancellationToken);
        _logger.LogInformation("Assignment {AssignmentId} updated by teacher {TeacherId}", id, _currentUserService.UserId);

        return MapToDto(assignment);
    }

    public async Task DeleteAsync(Guid id, CancellationToken cancellationToken)
    {
        var assignment = await GetOwnedAssignmentOrThrowAsync(id, cancellationToken);

        if (await _assignmentRepository.HasSubmissionsAsync(id, cancellationToken))
        {
            throw new ConflictException("This assignment cannot be deleted because students have already submitted to it.");
        }

        await _assignmentRepository.DeleteAsync(assignment, cancellationToken);
        _logger.LogInformation("Assignment {AssignmentId} deleted by teacher {TeacherId}", id, _currentUserService.UserId);
    }

    public async Task<AssignmentDto> PublishAsync(Guid id, CancellationToken cancellationToken)
    {
        var assignment = await GetOwnedAssignmentOrThrowAsync(id, cancellationToken);

        if (assignment.Status == AssignmentStatus.Published)
        {
            throw new ConflictException("This assignment is already published.");
        }

        assignment.Status = AssignmentStatus.Published;
        assignment.PublishedAt = DateTime.UtcNow;

        await _assignmentRepository.UpdateAsync(assignment, cancellationToken);
        _logger.LogInformation("Assignment {AssignmentId} published by teacher {TeacherId}", id, _currentUserService.UserId);

        return MapToDto(assignment);
    }

    private async Task<IReadOnlyList<DomainAssignment>> GetEligibleForStudentAsync(CancellationToken cancellationToken)
    {
        var classIds = await _studentEnrollmentRepository.GetEnrolledClassIdsAsync(_currentUserService.UserId, cancellationToken);
        return await _assignmentRepository.GetPublishedForClassesAsync(classIds, cancellationToken);
    }

    /// <summary>
    /// Resolves an assignment applying the same visibility rules as <see cref="GetAllAsync"/>: Admin can
    /// see anything; a Teacher can only see their own; a Student can only see Published assignments for
    /// classes they are enrolled in. Anything outside those rules is reported as NotFound rather than
    /// Forbidden, so a caller cannot infer that a hidden assignment exists at all.
    /// </summary>
    private async Task<DomainAssignment> GetVisibleAssignmentOrThrowAsync(Guid id, CancellationToken cancellationToken)
    {
        var assignment = await _assignmentRepository.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException("Assignment not found.");

        switch (_currentUserService.Role)
        {
            case UserRole.Admin:
                return assignment;

            case UserRole.Teacher:
                if (assignment.TeacherId != _currentUserService.UserId)
                {
                    throw new NotFoundException("Assignment not found.");
                }
                return assignment;

            case UserRole.Student:
                if (assignment.Status != AssignmentStatus.Published
                    || !await _studentEnrollmentRepository.ExistsAsync(_currentUserService.UserId, assignment.SchoolClassId, cancellationToken))
                {
                    throw new NotFoundException("Assignment not found.");
                }
                return assignment;

            default:
                throw new NotFoundException("Assignment not found.");
        }
    }

    /// <summary>Like <see cref="GetVisibleAssignmentOrThrowAsync"/>, but only ever satisfied by the owning teacher (used by mutating operations).</summary>
    private async Task<DomainAssignment> GetOwnedAssignmentOrThrowAsync(Guid id, CancellationToken cancellationToken)
    {
        var assignment = await _assignmentRepository.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException("Assignment not found.");

        if (assignment.TeacherId != _currentUserService.UserId)
        {
            throw new NotFoundException("Assignment not found.");
        }

        return assignment;
    }

    private static AssignmentDto MapToDto(DomainAssignment assignment) => new()
    {
        Id = assignment.Id,
        Title = assignment.Title,
        Description = assignment.Description,
        Deadline = assignment.Deadline,
        MaximumMarks = assignment.MaximumMarks,
        Status = assignment.Status.ToString(),
        AllowLateSubmissions = assignment.AllowLateSubmissions,
        SchoolClassId = assignment.SchoolClassId,
        SchoolClassName = assignment.SchoolClass.Name,
        SubjectId = assignment.SubjectId,
        SubjectName = assignment.Subject.Name,
        TeacherId = assignment.TeacherId,
        TeacherName = assignment.Teacher.Name,
        PublishedAt = assignment.PublishedAt,
        CreatedAt = assignment.CreatedAt,
        UpdatedAt = assignment.UpdatedAt
    };
}
