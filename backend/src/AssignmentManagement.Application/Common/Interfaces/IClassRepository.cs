using AssignmentManagement.Domain.Entities;

namespace AssignmentManagement.Application.Common.Interfaces;

public interface IClassRepository
{
    Task<IReadOnlyList<SchoolClass>> GetAllAsync(CancellationToken cancellationToken);
    Task<SchoolClass?> GetByIdAsync(Guid id, CancellationToken cancellationToken);
    Task<bool> ExistsByNameAsync(string name, Guid? excludeId, CancellationToken cancellationToken);
    Task<bool> IsReferencedByAssignmentsAsync(Guid classId, CancellationToken cancellationToken);
    Task AddAsync(SchoolClass schoolClass, CancellationToken cancellationToken);
    Task UpdateAsync(SchoolClass schoolClass, CancellationToken cancellationToken);
    Task DeleteAsync(SchoolClass schoolClass, CancellationToken cancellationToken);
}
