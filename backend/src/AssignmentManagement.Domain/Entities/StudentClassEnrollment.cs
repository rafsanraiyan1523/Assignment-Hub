using AssignmentManagement.Domain.Common;

namespace AssignmentManagement.Domain.Entities;

/// <summary>
/// Enrolls a Student (User) into a SchoolClass.
/// </summary>
public class StudentClassEnrollment : IAuditableEntity
{
    public Guid Id { get; set; }

    public Guid StudentId { get; set; }
    public User Student { get; set; } = null!;

    public Guid SchoolClassId { get; set; }
    public SchoolClass SchoolClass { get; set; } = null!;

    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}
