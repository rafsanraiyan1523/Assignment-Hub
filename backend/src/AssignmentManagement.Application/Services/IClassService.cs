using AssignmentManagement.Application.DTOs.Classes;

namespace AssignmentManagement.Application.Services;

public interface IClassService
{
    Task<IReadOnlyList<ClassDto>> GetAllAsync(CancellationToken cancellationToken);
    Task<ClassDto> GetByIdAsync(Guid id, CancellationToken cancellationToken);
    Task<ClassDto> CreateAsync(SaveClassRequestDto request, CancellationToken cancellationToken);
    Task<ClassDto> UpdateAsync(Guid id, SaveClassRequestDto request, CancellationToken cancellationToken);
    Task DeleteAsync(Guid id, CancellationToken cancellationToken);
}
