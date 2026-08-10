using AssignmentManagement.Domain.Common;

namespace AssignmentManagement.Domain.Entities;

/// <summary>
/// Represents the "Class/Course" entity from the project brief (named SchoolClass to avoid colliding with the C# "class" keyword in prose/tooling).
/// </summary>
public class SchoolClass : IAuditableEntity
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }

    public ICollection<TeacherAssignment> TeacherAssignments { get; set; } = new List<TeacherAssignment>();
    public ICollection<StudentClassEnrollment> StudentEnrollments { get; set; } = new List<StudentClassEnrollment>();
    public ICollection<Assignment> Assignments { get; set; } = new List<Assignment>();
}
