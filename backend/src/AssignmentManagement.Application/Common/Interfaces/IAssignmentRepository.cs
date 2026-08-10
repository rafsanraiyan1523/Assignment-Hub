using AssignmentManagement.Domain.Entities;

namespace AssignmentManagement.Application.Common.Interfaces;

public interface IAssignmentRepository
{
    /// <summary>Includes SchoolClass, Subject, and Teacher navigation properties.</summary>
    Task<Assignment?> GetByIdAsync(Guid id, CancellationToken cancellationToken);
    Task<IReadOnlyList<Assignment>> GetAllAsync(CancellationToken cancellationToken);
    Task<IReadOnlyList<Assignment>> GetAllForTeacherAsync(Guid teacherId, CancellationToken cancellationToken);
    Task<IReadOnlyList<Assignment>> GetPublishedForClassesAsync(IReadOnlyCollection<Guid> schoolClassIds, CancellationToken cancellationToken);
    Task<bool> HasSubmissionsAsync(Guid assignmentId, CancellationToken cancellationToken);
    Task AddAsync(Assignment assignment, CancellationToken cancellationToken);
    Task UpdateAsync(Assignment assignment, CancellationToken cancellationToken);
    Task DeleteAsync(Assignment assignment, CancellationToken cancellationToken);
}
