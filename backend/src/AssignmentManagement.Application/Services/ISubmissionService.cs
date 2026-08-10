using AssignmentManagement.Application.DTOs.Submissions;

namespace AssignmentManagement.Application.Services;

public interface ISubmissionService
{
    /// <summary>Admin can view any submission; a Teacher only submissions for their own assignments; a Student only their own.</summary>
    Task<SubmissionDto> GetByIdAsync(Guid id, CancellationToken cancellationToken);

    /// <summary>Admin only - every submission in the system, across every assignment.</summary>
    Task<IReadOnlyList<SubmissionDto>> GetAllAsync(CancellationToken cancellationToken);

    /// <summary>Admin or the owning Teacher only - every submission received for one assignment.</summary>
    Task<IReadOnlyList<SubmissionDto>> GetForAssignmentAsync(Guid assignmentId, CancellationToken cancellationToken);

    /// <summary>Student only - every submission they have made, across all assignments.</summary>
    Task<IReadOnlyList<SubmissionDto>> GetMineAsync(CancellationToken cancellationToken);

    /// <summary>Student only - their own submission for one assignment, or null if they have not submitted yet.</summary>
    Task<SubmissionDto?> GetMineForAssignmentAsync(Guid assignmentId, CancellationToken cancellationToken);

    /// <summary>Student only - creates their submission for an eligible, published assignment.</summary>
    Task<SubmissionDto> CreateAsync(Guid assignmentId, SaveSubmissionRequestDto request, CancellationToken cancellationToken);

    /// <summary>Student only - updates their own submission, allowed only before the deadline.</summary>
    Task<SubmissionDto> UpdateMineAsync(Guid assignmentId, SaveSubmissionRequestDto request, CancellationToken cancellationToken);

    /// <summary>Teacher only, and only for their own assignments - records marks/feedback/status.</summary>
    Task<SubmissionDto> ReviewAsync(Guid id, ReviewSubmissionRequestDto request, CancellationToken cancellationToken);
}
