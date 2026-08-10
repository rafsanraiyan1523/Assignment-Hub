using System.ComponentModel.DataAnnotations;
using AssignmentManagement.Domain.Enums;

namespace AssignmentManagement.Application.DTOs.Submissions;

/// <summary>
/// All fields are optional so a teacher can, for example, update only the feedback without re-sending
/// marks. At least one field must be supplied (enforced via IValidatableObject).
/// </summary>
public class ReviewSubmissionRequestDto : IValidatableObject
{
    [Range(0, 1000, ErrorMessage = "Marks must be between 0 and 1000.")]
    public int? Marks { get; set; }

    [MaxLength(4000)]
    public string? Feedback { get; set; }

    public SubmissionStatus? Status { get; set; }

    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (Marks is null && Feedback is null && Status is null)
        {
            yield return new ValidationResult(
                "At least one of Marks, Feedback, or Status must be provided.",
                [nameof(Marks), nameof(Feedback), nameof(Status)]);
        }
    }
}
