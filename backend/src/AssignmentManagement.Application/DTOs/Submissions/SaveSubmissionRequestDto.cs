using System.ComponentModel.DataAnnotations;

namespace AssignmentManagement.Application.DTOs.Submissions;

/// <summary>Shared by both create (submit) and update - a submission has one editable field: its content.</summary>
public class SaveSubmissionRequestDto
{
    [Required]
    [MaxLength(10000)]
    public string Content { get; set; } = string.Empty;
}
