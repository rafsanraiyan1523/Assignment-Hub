using AssignmentManagement.Application.DTOs.Auth;
using AssignmentManagement.Application.DTOs.Users;
using AssignmentManagement.Domain.Enums;

namespace AssignmentManagement.Application.Services;

public interface IUserManagementService
{
    Task<IReadOnlyList<UserDto>> GetAllAsync(UserRole? role, CancellationToken cancellationToken);
    Task<UserDto> GetByIdAsync(Guid id, CancellationToken cancellationToken);
    Task<UserDto> CreateAsync(CreateUserRequestDto request, CancellationToken cancellationToken);
    Task<UserDto> UpdateAsync(Guid id, UpdateUserRequestDto request, CancellationToken cancellationToken);
    Task<UserDto> UpdateStatusAsync(Guid id, UpdateUserStatusRequestDto request, CancellationToken cancellationToken);
}
