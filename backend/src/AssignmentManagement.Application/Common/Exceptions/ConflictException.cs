using System.Net;

namespace AssignmentManagement.Application.Common.Exceptions;

/// <summary>
/// Thrown for duplicate resources or disallowed state transitions (e.g. re-publishing an already
/// published assignment, or deleting a class that still has assignments).
/// </summary>
public class ConflictException : AppException
{
    public ConflictException(string message) : base(message, HttpStatusCode.Conflict)
    {
    }
}
