using AssignmentManagement.Domain.Entities;

namespace AssignmentManagement.Application.Common.Interfaces;

public interface IStudentEnrollmentRepository
{
    /// <summary>Pass null to get every enrollment (Admin view); pass a student id to get only theirs.</summary>
    Task<IReadOnlyList<StudentClassEnrollment>> GetAllAsync(Guid? studentId, CancellationToken cancellationToken);
    Task<StudentClassEnrollment?> GetByIdAsync(Guid id, CancellationToken cancellationToken);
    Task<bool> ExistsAsync(Guid studentId, Guid schoolClassId, CancellationToken cancellationToken);
    Task<IReadOnlyList<Guid>> GetEnrolledClassIdsAsync(Guid studentId, CancellationToken cancellationToken);
    Task AddAsync(StudentClassEnrollment enrollment, CancellationToken cancellationToken);
    Task DeleteAsync(StudentClassEnrollment enrollment, CancellationToken cancellationToken);
}
