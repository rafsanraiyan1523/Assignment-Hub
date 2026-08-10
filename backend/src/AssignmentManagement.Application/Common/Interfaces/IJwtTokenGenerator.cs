using AssignmentManagement.Domain.Entities;

namespace AssignmentManagement.Application.Common.Interfaces;

public interface IJwtTokenGenerator
{
    JwtToken GenerateToken(User user);
}

public record JwtToken(string AccessToken, DateTime ExpiresAtUtc);
