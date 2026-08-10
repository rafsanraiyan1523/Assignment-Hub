using AssignmentManagement.Domain.Entities;

namespace AssignmentManagement.Application.Common.Interfaces;

public interface ISubjectRepository
{
    Task<IReadOnlyList<Subject>> GetAllAsync(CancellationToken cancellationToken);
    Task<Subject?> GetByIdAsync(Guid id, CancellationToken cancellationToken);
    Task<bool> ExistsByNameAsync(string name, Guid? excludeId, CancellationToken cancellationToken);
    Task<bool> IsReferencedByAssignmentsAsync(Guid subjectId, CancellationToken cancellationToken);
    Task AddAsync(Subject subject, CancellationToken cancellationToken);
    Task UpdateAsync(Subject subject, CancellationToken cancellationToken);
    Task DeleteAsync(Subject subject, CancellationToken cancellationToken);
}
