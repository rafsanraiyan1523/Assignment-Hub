using AssignmentManagement.Api.Authorization;
using AssignmentManagement.Application.DTOs.Submissions;
using AssignmentManagement.Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AssignmentManagement.Api.Controllers;

/// <summary>
/// Submission endpoints are nested under /api/assignments/{assignmentId}/submissions for the
/// student-facing submit/update/view-mine actions, and under /api/submissions for cross-assignment
/// listing (a student's full history) and the single-resource get/review actions.
/// </summary>
[ApiController]
[Route("api/submissions")]
[Authorize]
public class SubmissionsController : ControllerBase
{
    private readonly ISubmissionService _submissionService;

    public SubmissionsController(ISubmissionService submissionService)
    {
        _submissionService = submissionService;
    }

    /// <summary>Admin only - every submission in the system, across every assignment and class.</summary>
    [HttpGet]
    [Authorize(Roles = Roles.Admin)]
    [ProducesResponseType(typeof(IReadOnlyList<SubmissionDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<SubmissionDto>>> GetAll(CancellationToken cancellationToken)
    {
        var submissions = await _submissionService.GetAllAsync(cancellationToken);
        return Ok(submissions);
    }

    /// <summary>Admin, or the Teacher who owns the assignment - every submission received for it.</summary>
    [HttpGet("/api/assignments/{assignmentId:guid}/submissions")]
    [Authorize(Roles = Roles.Admin + "," + Roles.Teacher)]
    [ProducesResponseType(typeof(IReadOnlyList<SubmissionDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<IReadOnlyList<SubmissionDto>>> GetForAssignment(Guid assignmentId, CancellationToken cancellationToken)
    {
        var submissions = await _submissionService.GetForAssignmentAsync(assignmentId, cancellationToken);
        return Ok(submissions);
    }

    /// <summary>The current student's own submission for one assignment, if they have submitted.</summary>
    [HttpGet("/api/assignments/{assignmentId:guid}/submissions/mine")]
    [Authorize(Roles = Roles.Student)]
    [ProducesResponseType(typeof(SubmissionDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<SubmissionDto>> GetMineForAssignment(Guid assignmentId, CancellationToken cancellationToken)
    {
        var submission = await _submissionService.GetMineForAssignmentAsync(assignmentId, cancellationToken);
        return submission is null ? NotFound() : Ok(submission);
    }

    /// <summary>Submits an answer to an eligible, published assignment. Enforces the deadline/late-submission rule server-side.</summary>
    [HttpPost("/api/assignments/{assignmentId:guid}/submissions")]
    [Authorize(Roles = Roles.Student)]
    [ProducesResponseType(typeof(SubmissionDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<SubmissionDto>> Create(Guid assignmentId, [FromBody] SaveSubmissionRequestDto request, CancellationToken cancellationToken)
    {
        var submission = await _submissionService.CreateAsync(assignmentId, request, cancellationToken);
        return CreatedAtAction(nameof(GetMineForAssignment), new { assignmentId }, submission);
    }

    /// <summary>Updates the student's own submission content. Only allowed before the assignment's deadline.</summary>
    [HttpPut("/api/assignments/{assignmentId:guid}/submissions/mine")]
    [Authorize(Roles = Roles.Student)]
    [ProducesResponseType(typeof(SubmissionDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<SubmissionDto>> UpdateMine(Guid assignmentId, [FromBody] SaveSubmissionRequestDto request, CancellationToken cancellationToken)
    {
        var submission = await _submissionService.UpdateMineAsync(assignmentId, request, cancellationToken);
        return Ok(submission);
    }

    /// <summary>Every submission the current student has made, across all assignments.</summary>
    [HttpGet("mine")]
    [Authorize(Roles = Roles.Student)]
    [ProducesResponseType(typeof(IReadOnlyList<SubmissionDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<SubmissionDto>>> GetMine(CancellationToken cancellationToken)
    {
        var submissions = await _submissionService.GetMineAsync(cancellationToken);
        return Ok(submissions);
    }

    /// <summary>Admin, the owning Teacher, or the owning Student only.</summary>
    [HttpGet("{id:guid}")]
    [ProducesResponseType(typeof(SubmissionDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<SubmissionDto>> GetById(Guid id, CancellationToken cancellationToken)
    {
        var submission = await _submissionService.GetByIdAsync(id, cancellationToken);
        return Ok(submission);
    }

    /// <summary>Records marks and/or feedback and/or status. Only the teacher who owns the assignment may review it. Marks may not exceed the assignment's maximum.</summary>
    [HttpPatch("{id:guid}/review")]
    [Authorize(Roles = Roles.Teacher)]
    [ProducesResponseType(typeof(SubmissionDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<SubmissionDto>> Review(Guid id, [FromBody] ReviewSubmissionRequestDto request, CancellationToken cancellationToken)
    {
        var submission = await _submissionService.ReviewAsync(id, request, cancellationToken);
        return Ok(submission);
    }
}
