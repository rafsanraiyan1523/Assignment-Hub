using AssignmentManagement.Application.Common.Exceptions;
using AssignmentManagement.Application.Common.Interfaces;
using AssignmentManagement.Application.DTOs.TeacherAssignments;
using AssignmentManagement.Domain.Entities;
using AssignmentManagement.Domain.Enums;
using Microsoft.Extensions.Logging;

namespace AssignmentManagement.Application.Services;

public class TeacherAssignmentService : ITeacherAssignmentService
{
    private readonly ITeacherAssignmentRepository _teacherAssignmentRepository;
    private readonly IUserRepository _userRepository;
    private readonly IClassRepository _classRepository;
    private readonly ISubjectRepository _subjectRepository;
    private readonly ICurrentUserService _currentUserService;
    private readonly ILogger<TeacherAssignmentService> _logger;

    public TeacherAssignmentService(
        ITeacherAssignmentRepository teacherAssignmentRepository,
        IUserRepository userRepository,
        IClassRepository classRepository,
        ISubjectRepository subjectRepository,
        ICurrentUserService currentUserService,
        ILogger<TeacherAssignmentService> logger)
    {
        _teacherAssignmentRepository = teacherAssignmentRepository;
        _userRepository = userRepository;
        _classRepository = classRepository;
        _subjectRepository = subjectRepository;
        _currentUserService = currentUserService;
        _logger = logger;
    }

    public async Task<IReadOnlyList<TeacherAssignmentDto>> GetAllAsync(CancellationToken cancellationToken)
    {
        var teacherId = _currentUserService.Role == UserRole.Admin ? (Guid?)null : _currentUserService.UserId;
        var assignments = await _teacherAssignmentRepository.GetAllAsync(teacherId, cancellationToken);
        return assignments.Select(MapToDto).ToList();
    }

    public async Task<TeacherAssignmentDto> CreateAsync(CreateTeacherAssignmentRequestDto request, CancellationToken cancellationToken)
    {
        var teacher = await _userRepository.GetByIdAsync(request.TeacherId, cancellationToken)
            ?? throw new ValidationException("TeacherId does not refer to an existing user.");

        if (teacher.Role != UserRole.Teacher)
        {
            throw new ValidationException("TeacherId must refer to a user with the Teacher role.");
        }

        if (await _classRepository.GetByIdAsync(request.SchoolClassId, cancellationToken) is null)
        {
            throw new ValidationException("SchoolClassId does not refer to an existing class.");
        }

        if (await _subjectRepository.GetByIdAsync(request.SubjectId, cancellationToken) is null)
        {
            throw new ValidationException("SubjectId does not refer to an existing subject.");
        }

        if (await _teacherAssignmentRepository.ExistsAsync(request.TeacherId, request.SchoolClassId, request.SubjectId, cancellationToken))
        {
            throw new ConflictException("This teacher is already assigned to this subject in this class.");
        }

        var teacherAssignment = new TeacherAssignment
        {
            Id = Guid.NewGuid(),
            TeacherId = request.TeacherId,
            SchoolClassId = request.SchoolClassId,
            SubjectId = request.SubjectId
        };

        await _teacherAssignmentRepository.AddAsync(teacherAssignment, cancellationToken);
        _logger.LogInformation(
            "Teacher {TeacherId} assigned to class {ClassId} / subject {SubjectId}",
            request.TeacherId, request.SchoolClassId, request.SubjectId);

        var created = await _teacherAssignmentRepository.GetByIdAsync(teacherAssignment.Id, cancellationToken);
        return MapToDto(created!);
    }

    public async Task DeleteAsync(Guid id, CancellationToken cancellationToken)
    {
        var teacherAssignment = await _teacherAssignmentRepository.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException("Teacher assignment not found.");

        await _teacherAssignmentRepository.DeleteAsync(teacherAssignment, cancellationToken);
        _logger.LogInformation("Teacher assignment {TeacherAssignmentId} deleted", id);
    }

    private static TeacherAssignmentDto MapToDto(TeacherAssignment entity) => new()
    {
        Id = entity.Id,
        TeacherId = entity.TeacherId,
        TeacherName = entity.Teacher.Name,
        SchoolClassId = entity.SchoolClassId,
        SchoolClassName = entity.SchoolClass.Name,
        SubjectId = entity.SubjectId,
        SubjectName = entity.Subject.Name,
        CreatedAt = entity.CreatedAt
    };
}
