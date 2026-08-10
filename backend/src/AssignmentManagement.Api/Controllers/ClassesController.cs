using AssignmentManagement.Api.Authorization;
using AssignmentManagement.Application.DTOs.Classes;
using AssignmentManagement.Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AssignmentManagement.Api.Controllers;

/// <summary>Classes/courses. Any authenticated user can read the list (e.g. teachers/students need class names); only Admin may create, edit, or delete.</summary>
[ApiController]
[Route("api/classes")]
[Authorize]
public class ClassesController : ControllerBase
{
    private readonly IClassService _classService;

    public ClassesController(IClassService classService)
    {
        _classService = classService;
    }

    [HttpGet]
    [ProducesResponseType(typeof(IReadOnlyList<ClassDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<ClassDto>>> GetAll(CancellationToken cancellationToken)
    {
        var classes = await _classService.GetAllAsync(cancellationToken);
        return Ok(classes);
    }

    [HttpGet("{id:guid}")]
    [ProducesResponseType(typeof(ClassDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ClassDto>> GetById(Guid id, CancellationToken cancellationToken)
    {
        var schoolClass = await _classService.GetByIdAsync(id, cancellationToken);
        return Ok(schoolClass);
    }

    [HttpPost]
    [Authorize(Roles = Roles.Admin)]
    [ProducesResponseType(typeof(ClassDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<ClassDto>> Create([FromBody] SaveClassRequestDto request, CancellationToken cancellationToken)
    {
        var schoolClass = await _classService.CreateAsync(request, cancellationToken);
        return CreatedAtAction(nameof(GetById), new { id = schoolClass.Id }, schoolClass);
    }

    [HttpPut("{id:guid}")]
    [Authorize(Roles = Roles.Admin)]
    [ProducesResponseType(typeof(ClassDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<ClassDto>> Update(Guid id, [FromBody] SaveClassRequestDto request, CancellationToken cancellationToken)
    {
        var schoolClass = await _classService.UpdateAsync(id, request, cancellationToken);
        return Ok(schoolClass);
    }

    [HttpDelete("{id:guid}")]
    [Authorize(Roles = Roles.Admin)]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken cancellationToken)
    {
        await _classService.DeleteAsync(id, cancellationToken);
        return NoContent();
    }
}
