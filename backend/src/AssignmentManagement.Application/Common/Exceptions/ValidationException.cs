using System.Net;

namespace AssignmentManagement.Application.Common.Exceptions;

/// <summary>
/// Thrown for business-rule validation failures that data annotations on a DTO cannot express
/// (e.g. a referenced SchoolClassId that does not exist, or a deadline that is not in the future).
/// </summary>
public class ValidationException : AppException
{
    public ValidationException(string message) : base(message, HttpStatusCode.BadRequest)
    {
    }
}
