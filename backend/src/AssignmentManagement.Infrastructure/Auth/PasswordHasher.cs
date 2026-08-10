using AssignmentManagement.Application.Common.Interfaces;
using Microsoft.AspNetCore.Identity;

namespace AssignmentManagement.Infrastructure.Auth;

/// <summary>
/// Wraps ASP.NET Core Identity's PasswordHasher, which uses PBKDF2 with a per-password salt.
/// The generic parameter is unused by the hasher itself and is only required by the Identity API surface.
/// </summary>
public class PasswordHasher : IPasswordHasher
{
    private readonly PasswordHasher<object> _hasher = new();

    public string HashPassword(string password) => _hasher.HashPassword(new object(), password);

    public bool VerifyPassword(string password, string passwordHash)
    {
        var result = _hasher.VerifyHashedPassword(new object(), passwordHash, password);
        return result is PasswordVerificationResult.Success or PasswordVerificationResult.SuccessRehashNeeded;
    }
}
