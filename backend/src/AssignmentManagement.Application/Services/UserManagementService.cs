using AssignmentManagement.Application.Common.Exceptions;
using AssignmentManagement.Application.Common.Interfaces;
using AssignmentManagement.Application.DTOs.Auth;
using AssignmentManagement.Application.DTOs.Users;
using AssignmentManagement.Domain.Entities;
using AssignmentManagement.Domain.Enums;
using Microsoft.Extensions.Logging;

namespace AssignmentManagement.Application.Services;

public class UserManagementService : IUserManagementService
{
    private readonly IUserRepository _userRepository;
    private readonly IPasswordHasher _passwordHasher;
    private readonly ILogger<UserManagementService> _logger;

    public UserManagementService(IUserRepository userRepository, IPasswordHasher passwordHasher, ILogger<UserManagementService> logger)
    {
        _userRepository = userRepository;
        _passwordHasher = passwordHasher;
        _logger = logger;
    }

    public async Task<IReadOnlyList<UserDto>> GetAllAsync(UserRole? role, CancellationToken cancellationToken)
    {
        var users = await _userRepository.GetAllAsync(role, cancellationToken);
        return users.Select(MapToDto).ToList();
    }

    public async Task<UserDto> GetByIdAsync(Guid id, CancellationToken cancellationToken)
    {
        var user = await _userRepository.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException("User not found.");

        return MapToDto(user);
    }

    public async Task<UserDto> CreateAsync(CreateUserRequestDto request, CancellationToken cancellationToken)
    {
        if (await _userRepository.GetByEmailAsync(request.Email, cancellationToken) is not null)
        {
            throw new ConflictException($"A user with email '{request.Email}' already exists.");
        }

        var user = new User
        {
            Id = Guid.NewGuid(),
            Name = request.Name,
            Email = request.Email,
            PasswordHash = _passwordHasher.HashPassword(request.Password),
            Role = request.Role,
            IsActive = true
        };

        await _userRepository.AddAsync(user, cancellationToken);
        _logger.LogInformation("User {UserId} created with role {Role}", user.Id, user.Role);

        return MapToDto(user);
    }

    public async Task<UserDto> UpdateAsync(Guid id, UpdateUserRequestDto request, CancellationToken cancellationToken)
    {
        var user = await _userRepository.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException("User not found.");

        var existingWithEmail = await _userRepository.GetByEmailAsync(request.Email, cancellationToken);
        if (existingWithEmail is not null && existingWithEmail.Id != id)
        {
            throw new ConflictException($"A user with email '{request.Email}' already exists.");
        }

        user.Name = request.Name;
        user.Email = request.Email;
        user.Role = request.Role;

        await _userRepository.UpdateAsync(user, cancellationToken);
        _logger.LogInformation("User {UserId} updated", user.Id);

        return MapToDto(user);
    }

    public async Task<UserDto> UpdateStatusAsync(Guid id, UpdateUserStatusRequestDto request, CancellationToken cancellationToken)
    {
        var user = await _userRepository.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException("User not found.");

        user.IsActive = request.IsActive;

        await _userRepository.UpdateAsync(user, cancellationToken);
        _logger.LogInformation("User {UserId} {Action}", user.Id, request.IsActive ? "activated" : "deactivated");

        return MapToDto(user);
    }

    private static UserDto MapToDto(User user) => new()
    {
        Id = user.Id,
        Name = user.Name,
        Email = user.Email,
        Role = user.Role.ToString(),
        IsActive = user.IsActive
    };
}
