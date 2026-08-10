using AssignmentManagement.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace AssignmentManagement.Infrastructure.Persistence.Configurations;

public class StudentClassEnrollmentConfiguration : IEntityTypeConfiguration<StudentClassEnrollment>
{
    public void Configure(EntityTypeBuilder<StudentClassEnrollment> builder)
    {
        builder.ToTable("StudentClassEnrollments");

        builder.HasKey(e => e.Id);

        // A student can only be enrolled in a given class once.
        builder.HasIndex(e => new { e.StudentId, e.SchoolClassId })
            .IsUnique();

        builder.HasOne(e => e.Student)
            .WithMany(u => u.ClassEnrollments)
            .HasForeignKey(e => e.StudentId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(e => e.SchoolClass)
            .WithMany(c => c.StudentEnrollments)
            .HasForeignKey(e => e.SchoolClassId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.Property(e => e.CreatedAt)
            .IsRequired();

        builder.Property(e => e.UpdatedAt)
            .IsRequired();
    }
}
