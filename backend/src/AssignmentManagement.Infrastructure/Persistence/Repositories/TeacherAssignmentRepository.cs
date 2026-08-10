using AssignmentManagement.Application.Common.Interfaces;
using AssignmentManagement.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace AssignmentManagement.Infrastructure.Persistence.Repositories;

public class TeacherAssignmentRepository : ITeacherAssignmentRepository
{
    private readonly ApplicationDbContext _dbContext;

    public TeacherAssignmentRepository(ApplicationDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<IReadOnlyList<TeacherAssignment>> GetAllAsync(Guid? teacherId, CancellationToken cancellationToken)
    {
        var query = _dbContext.TeacherAssignments
            .AsNoTracking()
            .Include(a => a.Teacher)
            .Include(a => a.SchoolClass)
            .Include(a => a.Subject)
            .AsQueryable();

        if (teacherId.HasValue)
        {
            query = query.Where(a => a.TeacherId == teacherId.Value);
        }

        return await query.OrderBy(a => a.SchoolClass.Name).ThenBy(a => a.Subject.Name).ToListAsync(cancellationToken);
    }

    public Task<TeacherAssignment?> GetByIdAsync(Guid id, CancellationToken cancellationToken)
    {
        return _dbContext.TeacherAssignments
            .AsNoTracking()
            .Include(a => a.Teacher)
            .Include(a => a.SchoolClass)
            .Include(a => a.Subject)
            .FirstOrDefaultAsync(a => a.Id == id, cancellationToken);
    }

    public Task<bool> ExistsAsync(Guid teacherId, Guid schoolClassId, Guid subjectId, CancellationToken cancellationToken)
    {
        return _dbContext.TeacherAssignments.AsNoTracking().AnyAsync(
            a => a.TeacherId == teacherId && a.SchoolClassId == schoolClassId && a.SubjectId == subjectId,
            cancellationToken);
    }

    public async Task AddAsync(TeacherAssignment teacherAssignment, CancellationToken cancellationToken)
    {
        await _dbContext.TeacherAssignments.AddAsync(teacherAssignment, cancellationToken);
        await _dbContext.SaveChangesAsync(cancellationToken);
    }

    public async Task DeleteAsync(TeacherAssignment teacherAssignment, CancellationToken cancellationToken)
    {
        _dbContext.TeacherAssignments.Remove(teacherAssignment);
        await _dbContext.SaveChangesAsync(cancellationToken);
    }
}
