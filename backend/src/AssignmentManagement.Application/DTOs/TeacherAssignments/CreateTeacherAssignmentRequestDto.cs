using System.ComponentModel.DataAnnotations;

namespace AssignmentManagement.Application.DTOs.TeacherAssignments;

public class CreateTeacherAssignmentRequestDto
{
    [Required]
    public Guid TeacherId { get; set; }

    [Required]
    public Guid SchoolClassId { get; set; }

    [Required]
    public Guid SubjectId { get; set; }
}
