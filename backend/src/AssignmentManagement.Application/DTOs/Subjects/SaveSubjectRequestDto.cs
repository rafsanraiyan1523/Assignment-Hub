using System.ComponentModel.DataAnnotations;

namespace AssignmentManagement.Application.DTOs.Subjects;

public class SaveSubjectRequestDto
{
    [Required]
    [MaxLength(200)]
    public string Name { get; set; } = string.Empty;

    [MaxLength(1000)]
    public string? Description { get; set; }
}
