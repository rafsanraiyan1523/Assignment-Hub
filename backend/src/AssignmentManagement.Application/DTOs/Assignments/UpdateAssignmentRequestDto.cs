using System.ComponentModel.DataAnnotations;

namespace AssignmentManagement.Application.DTOs.Assignments;

/// <summary>
/// Class, Subject, and Teacher are intentionally not editable after creation (see README
/// "Business assumptions") - create a new assignment instead if those need to change.
/// </summary>
public class UpdateAssignmentRequestDto
{
    [Required]
    [MaxLength(200)]
    public string Title { get; set; } = string.Empty;

    [Required]
    [MaxLength(4000)]
    public string Description { get; set; } = string.Empty;

    [Required]
    public DateTime Deadline { get; set; }

    [Required]
    [Range(1, 1000, ErrorMessage = "MaximumMarks must be between 1 and 1000.")]
    public int MaximumMarks { get; set; }

    public bool AllowLateSubmissions { get; set; }
}
