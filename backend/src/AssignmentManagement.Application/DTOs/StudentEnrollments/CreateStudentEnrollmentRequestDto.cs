using System.ComponentModel.DataAnnotations;

namespace AssignmentManagement.Application.DTOs.StudentEnrollments;

public class CreateStudentEnrollmentRequestDto
{
    [Required]
    public Guid StudentId { get; set; }

    [Required]
    public Guid SchoolClassId { get; set; }
}
