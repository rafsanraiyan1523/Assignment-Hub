using AssignmentManagement.Api.Authorization;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AssignmentManagement.Api.Controllers;

/// <summary>
/// Minimal endpoints that exist only to prove backend role-based authorization is enforced.
/// Real Admin/Teacher/Student functionality is added in later phases.
/// </summary>
[ApiController]
[Route("api/role-test")]
[Authorize]
public class RoleTestController : ControllerBase
{
    [HttpGet("admin-only")]
    [Authorize(Roles = Roles.Admin)]
    public IActionResult AdminOnly() => Ok(new { message = "Hello Admin, access granted." });

    [HttpGet("teacher-only")]
    [Authorize(Roles = Roles.Teacher)]
    public IActionResult TeacherOnly() => Ok(new { message = "Hello Teacher, access granted." });

    [HttpGet("student-only")]
    [Authorize(Roles = Roles.Student)]
    public IActionResult StudentOnly() => Ok(new { message = "Hello Student, access granted." });
}
