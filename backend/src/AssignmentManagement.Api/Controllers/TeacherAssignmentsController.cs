using AssignmentManagement.Api.Authorization;
using AssignmentManagement.Application.DTOs.TeacherAssignments;
using AssignmentManagement.Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AssignmentManagement.Api.Controllers;

/// <summary>Links a Teacher to a Subject within a Class. Admin manages these; a Teacher may view their own.</summary>
[ApiController]
[Route("api/teacher-assignments")]
[Authorize(Roles = Roles.Admin + "," + Roles.Teacher)]
public class TeacherAssignmentsController : ControllerBase
{
    private readonly ITeacherAssignmentService _teacherAssignmentService;

    public TeacherAssignmentsController(ITeacherAssignmentService teacherAssignmentService)
    {
        _teacherAssignmentService = teacherAssignmentService;
    }

    /// <summary>Admin receives every teacher-assignment; a Teacher receives only their own.</summary>
    [HttpGet]
    [ProducesResponseType(typeof(IReadOnlyList<TeacherAssignmentDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<TeacherAssignmentDto>>> GetAll(CancellationToken cancellationToken)
    {
        var assignments = await _teacherAssignmentService.GetAllAsync(cancellationToken);
        return Ok(assignments);
    }

    [HttpPost]
    [Authorize(Roles = Roles.Admin)]
    [ProducesResponseType(typeof(TeacherAssignmentDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<TeacherAssignmentDto>> Create([FromBody] CreateTeacherAssignmentRequestDto request, CancellationToken cancellationToken)
    {
        var created = await _teacherAssignmentService.CreateAsync(request, cancellationToken);
        return CreatedAtAction(nameof(GetAll), created);
    }

    [HttpDelete("{id:guid}")]
    [Authorize(Roles = Roles.Admin)]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken cancellationToken)
    {
        await _teacherAssignmentService.DeleteAsync(id, cancellationToken);
        return NoContent();
    }
}
