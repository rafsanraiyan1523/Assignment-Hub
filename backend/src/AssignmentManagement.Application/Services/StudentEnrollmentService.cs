using AssignmentManagement.Application.Common.Exceptions;
using AssignmentManagement.Application.Common.Interfaces;
using AssignmentManagement.Application.DTOs.StudentEnrollments;
using AssignmentManagement.Domain.Entities;
using AssignmentManagement.Domain.Enums;
using Microsoft.Extensions.Logging;

namespace AssignmentManagement.Application.Services;

public class StudentEnrollmentService : IStudentEnrollmentService
{
    private readonly IStudentEnrollmentRepository _studentEnrollmentRepository;
    private readonly IUserRepository _userRepository;
    private readonly IClassRepository _classRepository;
    private readonly ICurrentUserService _currentUserService;
    private readonly ILogger<StudentEnrollmentService> _logger;

    public StudentEnrollmentService(
        IStudentEnrollmentRepository studentEnrollmentRepository,
        IUserRepository userRepository,
        IClassRepository classRepository,
        ICurrentUserService currentUserService,
        ILogger<StudentEnrollmentService> logger)
    {
        _studentEnrollmentRepository = studentEnrollmentRepository;
        _userRepository = userRepository;
        _classRepository = classRepository;
        _currentUserService = currentUserService;
        _logger = logger;
    }

    public async Task<IReadOnlyList<StudentEnrollmentDto>> GetAllAsync(CancellationToken cancellationToken)
    {
        var studentId = _currentUserService.Role == UserRole.Admin ? (Guid?)null : _currentUserService.UserId;
        var enrollments = await _studentEnrollmentRepository.GetAllAsync(studentId, cancellationToken);
        return enrollments.Select(MapToDto).ToList();
    }

    public async Task<StudentEnrollmentDto> CreateAsync(CreateStudentEnrollmentRequestDto request, CancellationToken cancellationToken)
    {
        var student = await _userRepository.GetByIdAsync(request.StudentId, cancellationToken)
            ?? throw new ValidationException("StudentId does not refer to an existing user.");

        if (student.Role != UserRole.Student)
        {
            throw new ValidationException("StudentId must refer to a user with the Student role.");
        }

        if (await _classRepository.GetByIdAsync(request.SchoolClassId, cancellationToken) is null)
        {
            throw new ValidationException("SchoolClassId does not refer to an existing class.");
        }

        if (await _studentEnrollmentRepository.ExistsAsync(request.StudentId, request.SchoolClassId, cancellationToken))
        {
            throw new ConflictException("This student is already enrolled in this class.");
        }

        var enrollment = new StudentClassEnrollment
        {
            Id = Guid.NewGuid(),
            StudentId = request.StudentId,
            SchoolClassId = request.SchoolClassId
        };

        await _studentEnrollmentRepository.AddAsync(enrollment, cancellationToken);
        _logger.LogInformation("Student {StudentId} enrolled in class {ClassId}", request.StudentId, request.SchoolClassId);

        var created = await _studentEnrollmentRepository.GetByIdAsync(enrollment.Id, cancellationToken);
        return MapToDto(created!);
    }

    public async Task DeleteAsync(Guid id, CancellationToken cancellationToken)
    {
        var enrollment = await _studentEnrollmentRepository.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException("Student enrollment not found.");

        await _studentEnrollmentRepository.DeleteAsync(enrollment, cancellationToken);
        _logger.LogInformation("Student enrollment {EnrollmentId} deleted", id);
    }

    private static StudentEnrollmentDto MapToDto(StudentClassEnrollment entity) => new()
    {
        Id = entity.Id,
        StudentId = entity.StudentId,
        StudentName = entity.Student.Name,
        SchoolClassId = entity.SchoolClassId,
        SchoolClassName = entity.SchoolClass.Name,
        CreatedAt = entity.CreatedAt
    };
}
