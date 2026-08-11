using AssignmentManagement.Application.Common.Interfaces;
using AssignmentManagement.Domain.Enums;

namespace AssignmentManagement.Application.Tests.TestSupport;

/// <summary>Simple settable stand-in for ICurrentUserService, so each test can act as whichever user it needs.</summary>
public class TestCurrentUserService : ICurrentUserService
{
    public TestCurrentUserService(Guid userId, UserRole role)
    {
        UserId = userId;
        Role = role;
    }

    public Guid UserId { get; }
    public UserRole Role { get; }
}
