namespace AssignmentManagement.Domain.Enums;

/// <summary>
/// Submitted: on-time, not yet reviewed. Late: submitted after the deadline (only possible when the
/// assignment allows late submissions), not yet reviewed. Reviewed: the teacher has recorded marks
/// and/or feedback - this supersedes Submitted/Late once grading happens (the original SubmittedAt vs
/// the assignment Deadline can still be compared to tell whether a reviewed submission was late).
/// </summary>
public enum SubmissionStatus
{
    Submitted = 1,
    Late = 2,
    Reviewed = 3
}
