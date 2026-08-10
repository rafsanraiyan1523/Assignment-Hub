using AssignmentManagement.Application.Common.Interfaces;
using AssignmentManagement.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace AssignmentManagement.Infrastructure.Persistence.Repositories;

public class StudentEnrollmentRepository : IStudentEnrollmentRepository
{
    private readonly ApplicationDbContext _dbContext;

    public StudentEnrollmentRepository(ApplicationDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<IReadOnlyList<StudentClassEnrollment>> GetAllAsync(Guid? studentId, CancellationToken cancellationToken)
    {
        var query = _dbContext.StudentClassEnrollments
            .AsNoTracking()
            .Include(e => e.Student)
            .Include(e => e.SchoolClass)
            .AsQueryable();

        if (studentId.HasValue)
        {
            query = query.Where(e => e.StudentId == studentId.Value);
        }

        return await query.OrderBy(e => e.SchoolClass.Name).ToListAsync(cancellationToken);
    }

    public Task<StudentClassEnrollment?> GetByIdAsync(Guid id, CancellationToken cancellationToken)
    {
        return _dbContext.StudentClassEnrollments
            .AsNoTracking()
            .Include(e => e.Student)
            .Include(e => e.SchoolClass)
            .FirstOrDefaultAsync(e => e.Id == id, cancellationToken);
    }

    public Task<bool> ExistsAsync(Guid studentId, Guid schoolClassId, CancellationToken cancellationToken)
    {
        return _dbContext.StudentClassEnrollments.AsNoTracking()
            .AnyAsync(e => e.StudentId == studentId && e.SchoolClassId == schoolClassId, cancellationToken);
    }

    public async Task<IReadOnlyList<Guid>> GetEnrolledClassIdsAsync(Guid studentId, CancellationToken cancellationToken)
    {
        return await _dbContext.StudentClassEnrollments.AsNoTracking()
            .Where(e => e.StudentId == studentId)
            .Select(e => e.SchoolClassId)
            .ToListAsync(cancellationToken);
    }

    public async Task AddAsync(StudentClassEnrollment enrollment, CancellationToken cancellationToken)
    {
        await _dbContext.StudentClassEnrollments.AddAsync(enrollment, cancellationToken);
        await _dbContext.SaveChangesAsync(cancellationToken);
    }

    public async Task DeleteAsync(StudentClassEnrollment enrollment, CancellationToken cancellationToken)
    {
        _dbContext.StudentClassEnrollments.Remove(enrollment);
        await _dbContext.SaveChangesAsync(cancellationToken);
    }
}
