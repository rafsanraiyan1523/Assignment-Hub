using AssignmentManagement.Api.Authorization;
using AssignmentManagement.Application.DTOs.StudentEnrollments;
using AssignmentManagement.Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AssignmentManagement.Api.Controllers;

/// <summary>Enrolls a Student into a Class. Admin manages these; a Student may view their own enrollments.</summary>
[ApiController]
[Route("api/student-enrollments")]
[Authorize(Roles = Roles.Admin + "," + Roles.Student)]
public class StudentEnrollmentsController : ControllerBase
{
    private readonly IStudentEnrollmentService _studentEnrollmentService;

    public StudentEnrollmentsController(IStudentEnrollmentService studentEnrollmentService)
    {
        _studentEnrollmentService = studentEnrollmentService;
    }

    /// <summary>Admin receives every enrollment; a Student receives only their own.</summary>
    [HttpGet]
    [ProducesResponseType(typeof(IReadOnlyList<StudentEnrollmentDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<StudentEnrollmentDto>>> GetAll(CancellationToken cancellationToken)
    {
        var enrollments = await _studentEnrollmentService.GetAllAsync(cancellationToken);
        return Ok(enrollments);
    }

    [HttpPost]
    [Authorize(Roles = Roles.Admin)]
    [ProducesResponseType(typeof(StudentEnrollmentDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<StudentEnrollmentDto>> Create([FromBody] CreateStudentEnrollmentRequestDto request, CancellationToken cancellationToken)
    {
        var created = await _studentEnrollmentService.CreateAsync(request, cancellationToken);
        return CreatedAtAction(nameof(GetAll), created);
    }

    [HttpDelete("{id:guid}")]
    [Authorize(Roles = Roles.Admin)]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken cancellationToken)
    {
        await _studentEnrollmentService.DeleteAsync(id, cancellationToken);
        return NoContent();
    }
}
