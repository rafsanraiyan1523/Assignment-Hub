using AssignmentManagement.Application.DTOs.Assignments;

namespace AssignmentManagement.Application.Services;

public interface IAssignmentService
{
    /// <summary>Admin sees every assignment; a Teacher sees only their own; a Student sees only Published assignments for their enrolled classes.</summary>
    Task<IReadOnlyList<AssignmentDto>> GetAllAsync(CancellationToken cancellationToken);

    /// <summary>Same visibility rules as <see cref="GetAllAsync"/>, applied to a single assignment - throws NotFoundException if the caller may not see it.</summary>
    Task<AssignmentDto> GetByIdAsync(Guid id, CancellationToken cancellationToken);

    Task<AssignmentDto> CreateAsync(CreateAssignmentRequestDto request, CancellationToken cancellationToken);
    Task<AssignmentDto> UpdateAsync(Guid id, UpdateAssignmentRequestDto request, CancellationToken cancellationToken);
    Task DeleteAsync(Guid id, CancellationToken cancellationToken);
    Task<AssignmentDto> PublishAsync(Guid id, CancellationToken cancellationToken);
}
