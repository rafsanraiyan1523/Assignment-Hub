using System.Net;

namespace AssignmentManagement.Application.Common.Exceptions;

/// <summary>
/// Base type for exceptions that the global exception handling middleware translates into a specific HTTP status code.
/// </summary>
public abstract class AppException : Exception
{
    public HttpStatusCode StatusCode { get; }

    protected AppException(string message, HttpStatusCode statusCode) : base(message)
    {
        StatusCode = statusCode;
    }
}
