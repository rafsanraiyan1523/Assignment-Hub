using System.ComponentModel.DataAnnotations;

namespace AssignmentManagement.Application.DTOs.Classes;

/// <summary>Shared by both create and update - a class has the same two editable fields either way.</summary>
public class SaveClassRequestDto
{
    [Required]
    [MaxLength(200)]
    public string Name { get; set; } = string.Empty;

    [MaxLength(1000)]
    public string? Description { get; set; }
}
