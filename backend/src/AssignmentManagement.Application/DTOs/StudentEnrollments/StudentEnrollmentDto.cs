namespace AssignmentManagement.Application.DTOs.StudentEnrollments;

public class StudentEnrollmentDto
{
    public Guid Id { get; set; }
    public Guid StudentId { get; set; }
    public string StudentName { get; set; } = string.Empty;
    public Guid SchoolClassId { get; set; }
    public string SchoolClassName { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
}
