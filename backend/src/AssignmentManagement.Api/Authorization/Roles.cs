using AssignmentManagement.Domain.Enums;

namespace AssignmentManagement.Api.Authorization;

/// <summary>
/// String constants for [Authorize(Roles = ...)], kept in sync with <see cref="UserRole"/>.
/// </summary>
public static class Roles
{
    public const string Admin = nameof(UserRole.Admin);
    public const string Teacher = nameof(UserRole.Teacher);
    public const string Student = nameof(UserRole.Student);
}
