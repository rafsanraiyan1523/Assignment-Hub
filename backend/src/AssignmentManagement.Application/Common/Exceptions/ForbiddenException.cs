using System.Net;

namespace AssignmentManagement.Application.Common.Exceptions;

/// <summary>
/// Thrown when the caller's role is correct but the specific action is not permitted for them
/// (e.g. a Teacher editing another teacher's assignment, or a student submitting to a class they are not in).
/// </summary>
public class ForbiddenException : AppException
{
    public ForbiddenException(string message) : base(message, HttpStatusCode.Forbidden)
    {
    }
}
