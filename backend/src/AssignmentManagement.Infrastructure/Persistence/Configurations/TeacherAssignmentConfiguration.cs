using AssignmentManagement.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace AssignmentManagement.Infrastructure.Persistence.Configurations;

public class TeacherAssignmentConfiguration : IEntityTypeConfiguration<TeacherAssignment>
{
    public void Configure(EntityTypeBuilder<TeacherAssignment> builder)
    {
        builder.ToTable("TeacherAssignments");

        builder.HasKey(a => a.Id);

        // A teacher can only be assigned to teach the same subject in the same class once.
        builder.HasIndex(a => new { a.TeacherId, a.SchoolClassId, a.SubjectId })
            .IsUnique();

        builder.HasOne(a => a.Teacher)
            .WithMany(u => u.TeacherAssignments)
            .HasForeignKey(a => a.TeacherId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(a => a.SchoolClass)
            .WithMany(c => c.TeacherAssignments)
            .HasForeignKey(a => a.SchoolClassId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(a => a.Subject)
            .WithMany(s => s.TeacherAssignments)
            .HasForeignKey(a => a.SubjectId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.Property(a => a.CreatedAt)
            .IsRequired();

        builder.Property(a => a.UpdatedAt)
            .IsRequired();
    }
}
