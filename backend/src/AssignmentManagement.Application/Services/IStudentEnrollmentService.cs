using AssignmentManagement.Application.DTOs.StudentEnrollments;

namespace AssignmentManagement.Application.Services;

public interface IStudentEnrollmentService
{
    /// <summary>Admin sees every enrollment; a Student sees only their own.</summary>
    Task<IReadOnlyList<StudentEnrollmentDto>> GetAllAsync(CancellationToken cancellationToken);
    Task<StudentEnrollmentDto> CreateAsync(CreateStudentEnrollmentRequestDto request, CancellationToken cancellationToken);
    Task DeleteAsync(Guid id, CancellationToken cancellationToken);
}
