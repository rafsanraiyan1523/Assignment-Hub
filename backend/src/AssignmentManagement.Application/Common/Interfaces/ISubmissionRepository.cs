using AssignmentManagement.Domain.Entities;

namespace AssignmentManagement.Application.Common.Interfaces;

public interface ISubmissionRepository
{
    /// <summary>Includes Assignment and Student navigation properties.</summary>
    Task<Submission?> GetByIdAsync(Guid id, CancellationToken cancellationToken);
    Task<Submission?> GetByAssignmentAndStudentAsync(Guid assignmentId, Guid studentId, CancellationToken cancellationToken);
    Task<IReadOnlyList<Submission>> GetAllForAssignmentAsync(Guid assignmentId, CancellationToken cancellationToken);
    Task<IReadOnlyList<Submission>> GetAllForStudentAsync(Guid studentId, CancellationToken cancellationToken);
    Task<IReadOnlyList<Submission>> GetAllAsync(CancellationToken cancellationToken);
    Task<int?> GetHighestMarksAsync(Guid assignmentId, CancellationToken cancellationToken);
    Task AddAsync(Submission submission, CancellationToken cancellationToken);
    Task UpdateAsync(Submission submission, CancellationToken cancellationToken);
}
