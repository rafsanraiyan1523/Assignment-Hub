namespace AssignmentManagement.Application.DTOs.Submissions;

public class SubmissionDto
{
    public Guid Id { get; set; }

    public Guid AssignmentId { get; set; }
    public string AssignmentTitle { get; set; } = string.Empty;

    public Guid StudentId { get; set; }
    public string StudentName { get; set; } = string.Empty;

    public string Content { get; set; } = string.Empty;
    public DateTime SubmittedAt { get; set; }
    public string Status { get; set; } = string.Empty;
    public int? Marks { get; set; }
    public string? Feedback { get; set; }

    public DateTime UpdatedAt { get; set; }
}
