using AssignmentManagement.Domain.Enums;

namespace AssignmentManagement.Application.Common.Interfaces;

/// <summary>
/// Exposes the identity of the caller making the current request, derived from their JWT claims.
/// Lets Application-layer services enforce ownership rules (e.g. "only the owning teacher may edit
/// this assignment") without depending on ASP.NET Core's HttpContext directly.
/// </summary>
public interface ICurrentUserService
{
    Guid UserId { get; }
    UserRole Role { get; }
}
