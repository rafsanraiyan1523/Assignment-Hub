using AssignmentManagement.Api.Authorization;
using AssignmentManagement.Application.DTOs.Assignments;
using AssignmentManagement.Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AssignmentManagement.Api.Controllers;

/// <summary>
/// Admin sees every assignment; a Teacher sees (and manages) only their own; a Student sees only
/// Published assignments for classes they are enrolled in. Enforced in AssignmentService, not here.
/// </summary>
[ApiController]
[Route("api/assignments")]
[Authorize]
public class AssignmentsController : ControllerBase
{
    private readonly IAssignmentService _assignmentService;

    public AssignmentsController(IAssignmentService assignmentService)
    {
        _assignmentService = assignmentService;
    }

    [HttpGet]
    [ProducesResponseType(typeof(IReadOnlyList<AssignmentDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<AssignmentDto>>> GetAll(CancellationToken cancellationToken)
    {
        var assignments = await _assignmentService.GetAllAsync(cancellationToken);
        return Ok(assignments);
    }

    [HttpGet("{id:guid}")]
    [ProducesResponseType(typeof(AssignmentDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<AssignmentDto>> GetById(Guid id, CancellationToken cancellationToken)
    {
        var assignment = await _assignmentService.GetByIdAsync(id, cancellationToken);
        return Ok(assignment);
    }

    /// <summary>Creates a new assignment as a Draft. The caller must be assigned (via /api/teacher-assignments) to teach the given subject in the given class.</summary>
    [HttpPost]
    [Authorize(Roles = Roles.Teacher)]
    [ProducesResponseType(typeof(AssignmentDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<ActionResult<AssignmentDto>> Create([FromBody] CreateAssignmentRequestDto request, CancellationToken cancellationToken)
    {
        var assignment = await _assignmentService.CreateAsync(request, cancellationToken);
        return CreatedAtAction(nameof(GetById), new { id = assignment.Id }, assignment);
    }

    /// <summary>Updates title/description/deadline/marks/late-submission policy. Class, Subject, and Teacher cannot be changed after creation.</summary>
    [HttpPut("{id:guid}")]
    [Authorize(Roles = Roles.Teacher)]
    [ProducesResponseType(typeof(AssignmentDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<AssignmentDto>> Update(Guid id, [FromBody] UpdateAssignmentRequestDto request, CancellationToken cancellationToken)
    {
        var assignment = await _assignmentService.UpdateAsync(id, request, cancellationToken);
        return Ok(assignment);
    }

    /// <summary>Blocked once at least one student has submitted, to avoid destroying academic work.</summary>
    [HttpDelete("{id:guid}")]
    [Authorize(Roles = Roles.Teacher)]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken cancellationToken)
    {
        await _assignmentService.DeleteAsync(id, cancellationToken);
        return NoContent();
    }

    /// <summary>Draft -> Published (one-way). Only then does the assignment become visible to eligible students.</summary>
    [HttpPatch("{id:guid}/publish")]
    [Authorize(Roles = Roles.Teacher)]
    [ProducesResponseType(typeof(AssignmentDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<AssignmentDto>> Publish(Guid id, CancellationToken cancellationToken)
    {
        var assignment = await _assignmentService.PublishAsync(id, cancellationToken);
        return Ok(assignment);
    }
}
