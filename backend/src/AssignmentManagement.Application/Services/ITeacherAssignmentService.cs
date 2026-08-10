using AssignmentManagement.Application.DTOs.TeacherAssignments;

namespace AssignmentManagement.Application.Services;

public interface ITeacherAssignmentService
{
    /// <summary>Admin sees every teacher-assignment; a Teacher sees only their own.</summary>
    Task<IReadOnlyList<TeacherAssignmentDto>> GetAllAsync(CancellationToken cancellationToken);
    Task<TeacherAssignmentDto> CreateAsync(CreateTeacherAssignmentRequestDto request, CancellationToken cancellationToken);
    Task DeleteAsync(Guid id, CancellationToken cancellationToken);
}
