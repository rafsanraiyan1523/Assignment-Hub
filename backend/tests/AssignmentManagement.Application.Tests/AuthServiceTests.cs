using AssignmentManagement.Application.Common.Exceptions;
using AssignmentManagement.Application.Common.Interfaces;
using AssignmentManagement.Application.DTOs.Auth;
using AssignmentManagement.Application.Services;
using AssignmentManagement.Domain.Entities;
using AssignmentManagement.Domain.Enums;
using Microsoft.Extensions.Logging.Abstractions;
using Moq;
using Xunit;

namespace AssignmentManagement.Application.Tests;

public class AuthServiceTests
{
    private readonly Mock<IUserRepository> _userRepository = new();
    private readonly Mock<IPasswordHasher> _passwordHasher = new();
    private readonly Mock<IJwtTokenGenerator> _jwtTokenGenerator = new();
    private readonly AuthService _sut;

    public AuthServiceTests()
    {
        _sut = new AuthService(
            _userRepository.Object,
            _passwordHasher.Object,
            _jwtTokenGenerator.Object,
            NullLogger<AuthService>.Instance);
    }

    private static User ActiveUser(string email = "teacher1@demo.local", string hash = "hashed-password") => new()
    {
        Id = Guid.NewGuid(),
        Name = "Sarah Johnson",
        Email = email,
        PasswordHash = hash,
        Role = UserRole.Teacher,
        IsActive = true
    };

    [Fact]
    public async Task LoginAsync_ValidCredentials_ReturnsAccessTokenAndUserProfile()
    {
        var user = ActiveUser();
        _userRepository.Setup(r => r.GetByEmailAsync(user.Email, It.IsAny<CancellationToken>())).ReturnsAsync(user);
        _passwordHasher.Setup(h => h.VerifyPassword("correct-password", user.PasswordHash)).Returns(true);
        _jwtTokenGenerator.Setup(j => j.GenerateToken(user))
            .Returns(new JwtToken("signed.jwt.token", DateTime.UtcNow.AddHours(1)));

        var result = await _sut.LoginAsync(new LoginRequestDto { Email = user.Email, Password = "correct-password" }, CancellationToken.None);

        Assert.Equal("signed.jwt.token", result.AccessToken);
        Assert.Equal(user.Id, result.User.Id);
        Assert.Equal("Teacher", result.User.Role);
    }

    [Fact]
    public async Task LoginAsync_WrongPassword_ThrowsAuthenticationException()
    {
        var user = ActiveUser();
        _userRepository.Setup(r => r.GetByEmailAsync(user.Email, It.IsAny<CancellationToken>())).ReturnsAsync(user);
        _passwordHasher.Setup(h => h.VerifyPassword("wrong-password", user.PasswordHash)).Returns(false);

        await Assert.ThrowsAsync<AuthenticationException>(() =>
            _sut.LoginAsync(new LoginRequestDto { Email = user.Email, Password = "wrong-password" }, CancellationToken.None));

        _jwtTokenGenerator.Verify(j => j.GenerateToken(It.IsAny<User>()), Times.Never);
    }

    [Fact]
    public async Task LoginAsync_UnknownEmail_ThrowsAuthenticationException()
    {
        _userRepository.Setup(r => r.GetByEmailAsync("nobody@demo.local", It.IsAny<CancellationToken>()))
            .ReturnsAsync((User?)null);

        await Assert.ThrowsAsync<AuthenticationException>(() =>
            _sut.LoginAsync(new LoginRequestDto { Email = "nobody@demo.local", Password = "anything" }, CancellationToken.None));
    }

    [Fact]
    public async Task LoginAsync_InactiveUser_ThrowsAuthenticationExceptionEvenWithCorrectPassword()
    {
        var user = ActiveUser();
        user.IsActive = false;
        _userRepository.Setup(r => r.GetByEmailAsync(user.Email, It.IsAny<CancellationToken>())).ReturnsAsync(user);
        _passwordHasher.Setup(h => h.VerifyPassword("correct-password", user.PasswordHash)).Returns(true);

        await Assert.ThrowsAsync<AuthenticationException>(() =>
            _sut.LoginAsync(new LoginRequestDto { Email = user.Email, Password = "correct-password" }, CancellationToken.None));

        _jwtTokenGenerator.Verify(j => j.GenerateToken(It.IsAny<User>()), Times.Never);
    }
}
