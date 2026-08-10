using AssignmentManagement.Application.Common.Exceptions;
using AssignmentManagement.Application.Common.Interfaces;
using AssignmentManagement.Application.DTOs.Submissions;
using AssignmentManagement.Domain.Entities;
using AssignmentManagement.Domain.Enums;
using Microsoft.Extensions.Logging;

namespace AssignmentManagement.Application.Services;

public class SubmissionService : ISubmissionService
{
    private readonly ISubmissionRepository _submissionRepository;
    private readonly IAssignmentRepository _assignmentRepository;
    private readonly IStudentEnrollmentRepository _studentEnrollmentRepository;
    private readonly ICurrentUserService _currentUserService;
    private readonly ILogger<SubmissionService> _logger;

    public SubmissionService(
        ISubmissionRepository submissionRepository,
        IAssignmentRepository assignmentRepository,
        IStudentEnrollmentRepository studentEnrollmentRepository,
        ICurrentUserService currentUserService,
        ILogger<SubmissionService> logger)
    {
        _submissionRepository = submissionRepository;
        _assignmentRepository = assignmentRepository;
        _studentEnrollmentRepository = studentEnrollmentRepository;
        _currentUserService = currentUserService;
        _logger = logger;
    }

    public async Task<SubmissionDto> GetByIdAsync(Guid id, CancellationToken cancellationToken)
    {
        var submission = await _submissionRepository.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException("Submission not found.");

        EnsureVisible(submission);

        return MapToDto(submission);
    }

    public async Task<IReadOnlyList<SubmissionDto>> GetAllAsync(CancellationToken cancellationToken)
    {
        var submissions = await _submissionRepository.GetAllAsync(cancellationToken);
        return submissions.Select(MapToDto).ToList();
    }

    public async Task<IReadOnlyList<SubmissionDto>> GetForAssignmentAsync(Guid assignmentId, CancellationToken cancellationToken)
    {
        var assignment = await _assignmentRepository.GetByIdAsync(assignmentId, cancellationToken)
            ?? throw new NotFoundException("Assignment not found.");

        if (_currentUserService.Role == UserRole.Teacher && assignment.TeacherId != _currentUserService.UserId)
        {
            throw new NotFoundException("Assignment not found.");
        }

        var submissions = await _submissionRepository.GetAllForAssignmentAsync(assignmentId, cancellationToken);
        return submissions.Select(MapToDto).ToList();
    }

    public async Task<IReadOnlyList<SubmissionDto>> GetMineAsync(CancellationToken cancellationToken)
    {
        var submissions = await _submissionRepository.GetAllForStudentAsync(_currentUserService.UserId, cancellationToken);
        return submissions.Select(MapToDto).ToList();
    }

    public async Task<SubmissionDto?> GetMineForAssignmentAsync(Guid assignmentId, CancellationToken cancellationToken)
    {
        var submission = await _submissionRepository.GetByAssignmentAndStudentAsync(assignmentId, _currentUserService.UserId, cancellationToken);
        return submission is null ? null : MapToDto(submission);
    }

    public async Task<SubmissionDto> CreateAsync(Guid assignmentId, SaveSubmissionRequestDto request, CancellationToken cancellationToken)
    {
        var studentId = _currentUserService.UserId;
        var assignment = await GetSubmittableAssignmentOrThrowAsync(assignmentId, studentId, cancellationToken);

        if (await _submissionRepository.GetByAssignmentAndStudentAsync(assignmentId, studentId, cancellationToken) is not null)
        {
            throw new ConflictException("You have already submitted to this assignment. Update your existing submission instead.");
        }

        var now = DateTime.UtcNow;
        var isLate = now > assignment.Deadline;

        if (isLate && !assignment.AllowLateSubmissions)
        {
            throw new ForbiddenException("The deadline for this assignment has passed and late submissions are not allowed.");
        }

        var submission = new Submission
        {
            Id = Guid.NewGuid(),
            AssignmentId = assignmentId,
            StudentId = studentId,
            Content = request.Content,
            SubmittedAt = now,
            Status = isLate ? SubmissionStatus.Late : SubmissionStatus.Submitted
        };

        await _submissionRepository.AddAsync(submission, cancellationToken);
        _logger.LogInformation(
            "Student {StudentId} submitted to assignment {AssignmentId} (status {Status})",
            studentId, assignmentId, submission.Status);

        var created = await _submissionRepository.GetByIdAsync(submission.Id, cancellationToken);
        return MapToDto(created!);
    }

    public async Task<SubmissionDto> UpdateMineAsync(Guid assignmentId, SaveSubmissionRequestDto request, CancellationToken cancellationToken)
    {
        var studentId = _currentUserService.UserId;

        var submission = await _submissionRepository.GetByAssignmentAndStudentAsync(assignmentId, studentId, cancellationToken)
            ?? throw new NotFoundException("You have not submitted to this assignment yet.");

        if (DateTime.UtcNow > submission.Assignment.Deadline)
        {
            throw new ForbiddenException("The deadline has passed; you can no longer update your submission.");
        }

        submission.Content = request.Content;
        submission.SubmittedAt = DateTime.UtcNow;
        submission.Status = SubmissionStatus.Submitted;

        await _submissionRepository.UpdateAsync(submission, cancellationToken);
        _logger.LogInformation("Student {StudentId} updated their submission for assignment {AssignmentId}", studentId, assignmentId);

        return MapToDto(submission);
    }

    public async Task<SubmissionDto> ReviewAsync(Guid id, ReviewSubmissionRequestDto request, CancellationToken cancellationToken)
    {
        var submission = await _submissionRepository.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException("Submission not found.");

        if (submission.Assignment.TeacherId != _currentUserService.UserId)
        {
            throw new NotFoundException("Submission not found.");
        }

        if (request.Marks.HasValue && request.Marks.Value > submission.Assignment.MaximumMarks)
        {
            throw new ValidationException($"Marks cannot exceed this assignment's maximum of {submission.Assignment.MaximumMarks}.");
        }

        if (request.Marks.HasValue)
        {
            submission.Marks = request.Marks.Value;
        }

        if (request.Feedback is not null)
        {
            submission.Feedback = request.Feedback;
        }

        if (request.Status.HasValue)
        {
            submission.Status = request.Status.Value;
        }
        else if (request.Marks.HasValue || request.Feedback is not null)
        {
            submission.Status = SubmissionStatus.Reviewed;
        }

        await _submissionRepository.UpdateAsync(submission, cancellationToken);
        _logger.LogInformation(
            "Teacher {TeacherId} reviewed submission {SubmissionId} (marks={Marks}, status={Status})",
            _currentUserService.UserId, id, submission.Marks, submission.Status);

        return MapToDto(submission);
    }

    private void EnsureVisible(Submission submission)
    {
        var visible = _currentUserService.Role switch
        {
            UserRole.Admin => true,
            UserRole.Teacher => submission.Assignment.TeacherId == _currentUserService.UserId,
            UserRole.Student => submission.StudentId == _currentUserService.UserId,
            _ => false
        };

        if (!visible)
        {
            throw new NotFoundException("Submission not found.");
        }
    }

    /// <summary>An assignment is submittable by a student only when it is Published and the student is enrolled in its class - both checked here and reported as NotFound to match the assignment visibility rules in AssignmentService.</summary>
    private async Task<Domain.Entities.Assignment> GetSubmittableAssignmentOrThrowAsync(Guid assignmentId, Guid studentId, CancellationToken cancellationToken)
    {
        var assignment = await _assignmentRepository.GetByIdAsync(assignmentId, cancellationToken)
            ?? throw new NotFoundException("Assignment not found.");

        if (assignment.Status != AssignmentStatus.Published
            || !await _studentEnrollmentRepository.ExistsAsync(studentId, assignment.SchoolClassId, cancellationToken))
        {
            throw new NotFoundException("Assignment not found.");
        }

        return assignment;
    }

    private static SubmissionDto MapToDto(Submission submission) => new()
    {
        Id = submission.Id,
        AssignmentId = submission.AssignmentId,
        AssignmentTitle = submission.Assignment.Title,
        StudentId = submission.StudentId,
        StudentName = submission.Student.Name,
        Content = submission.Content,
        SubmittedAt = submission.SubmittedAt,
        Status = submission.Status.ToString(),
        Marks = submission.Marks,
        Feedback = submission.Feedback,
        UpdatedAt = submission.UpdatedAt
    };
}
