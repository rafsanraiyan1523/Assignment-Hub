using AssignmentManagement.Domain.Entities;

namespace AssignmentManagement.Application.Common.Interfaces;

public interface ITeacherAssignmentRepository
{
    /// <summary>Pass null to get every teacher-assignment (Admin view); pass a teacher id to get only theirs.</summary>
    Task<IReadOnlyList<TeacherAssignment>> GetAllAsync(Guid? teacherId, CancellationToken cancellationToken);
    Task<TeacherAssignment?> GetByIdAsync(Guid id, CancellationToken cancellationToken);
    Task<bool> ExistsAsync(Guid teacherId, Guid schoolClassId, Guid subjectId, CancellationToken cancellationToken);
    Task AddAsync(TeacherAssignment teacherAssignment, CancellationToken cancellationToken);
    Task DeleteAsync(TeacherAssignment teacherAssignment, CancellationToken cancellationToken);
}
