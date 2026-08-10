using System.ComponentModel.DataAnnotations;

namespace AssignmentManagement.Application.DTOs.Users;

public class UpdateUserStatusRequestDto
{
    [Required]
    public bool IsActive { get; set; }
}
