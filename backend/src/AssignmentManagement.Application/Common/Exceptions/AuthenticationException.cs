using System.Net;

namespace AssignmentManagement.Application.Common.Exceptions;

/// <summary>
/// Thrown for login failures: unknown email, wrong password, or an inactive account.
/// Maps to HTTP 401 without revealing which of those conditions occurred.
/// </summary>
public class AuthenticationException : AppException
{
    public AuthenticationException(string message) : base(message, HttpStatusCode.Unauthorized)
    {
    }
}
