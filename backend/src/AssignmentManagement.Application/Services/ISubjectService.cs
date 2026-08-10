using AssignmentManagement.Application.DTOs.Subjects;

namespace AssignmentManagement.Application.Services;

public interface ISubjectService
{
    Task<IReadOnlyList<SubjectDto>> GetAllAsync(CancellationToken cancellationToken);
    Task<SubjectDto> GetByIdAsync(Guid id, CancellationToken cancellationToken);
    Task<SubjectDto> CreateAsync(SaveSubjectRequestDto request, CancellationToken cancellationToken);
    Task<SubjectDto> UpdateAsync(Guid id, SaveSubjectRequestDto request, CancellationToken cancellationToken);
    Task DeleteAsync(Guid id, CancellationToken cancellationToken);
}
