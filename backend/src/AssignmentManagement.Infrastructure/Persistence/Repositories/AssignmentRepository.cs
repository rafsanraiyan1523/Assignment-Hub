using AssignmentManagement.Application.Common.Interfaces;
using AssignmentManagement.Domain.Enums;
using Microsoft.EntityFrameworkCore;
using DomainAssignment = AssignmentManagement.Domain.Entities.Assignment;

namespace AssignmentManagement.Infrastructure.Persistence.Repositories;

public class AssignmentRepository : IAssignmentRepository
{
    private readonly ApplicationDbContext _dbContext;

    public AssignmentRepository(ApplicationDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    private IQueryable<DomainAssignment> WithIncludes() => _dbContext.Assignments
        .AsNoTracking()
        .Include(a => a.SchoolClass)
        .Include(a => a.Subject)
        .Include(a => a.Teacher);

    public Task<DomainAssignment?> GetByIdAsync(Guid id, CancellationToken cancellationToken)
    {
        return WithIncludes().FirstOrDefaultAsync(a => a.Id == id, cancellationToken);
    }

    public async Task<IReadOnlyList<DomainAssignment>> GetAllAsync(CancellationToken cancellationToken)
    {
        return await WithIncludes().OrderByDescending(a => a.CreatedAt).ToListAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<DomainAssignment>> GetAllForTeacherAsync(Guid teacherId, CancellationToken cancellationToken)
    {
        return await WithIncludes()
            .Where(a => a.TeacherId == teacherId)
            .OrderByDescending(a => a.CreatedAt)
            .ToListAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<DomainAssignment>> GetPublishedForClassesAsync(IReadOnlyCollection<Guid> schoolClassIds, CancellationToken cancellationToken)
    {
        if (schoolClassIds.Count == 0)
        {
            return [];
        }

        return await WithIncludes()
            .Where(a => a.Status == AssignmentStatus.Published && schoolClassIds.Contains(a.SchoolClassId))
            .OrderByDescending(a => a.PublishedAt)
            .ToListAsync(cancellationToken);
    }

    public Task<bool> HasSubmissionsAsync(Guid assignmentId, CancellationToken cancellationToken)
    {
        return _dbContext.Submissions.AsNoTracking().AnyAsync(s => s.AssignmentId == assignmentId, cancellationToken);
    }

    public async Task AddAsync(DomainAssignment assignment, CancellationToken cancellationToken)
    {
        await _dbContext.Assignments.AddAsync(assignment, cancellationToken);
        await _dbContext.SaveChangesAsync(cancellationToken);
    }

    public async Task UpdateAsync(DomainAssignment assignment, CancellationToken cancellationToken)
    {
        _dbContext.Assignments.Update(assignment);
        await _dbContext.SaveChangesAsync(cancellationToken);
    }

    public async Task DeleteAsync(DomainAssignment assignment, CancellationToken cancellationToken)
    {
        _dbContext.Assignments.Remove(assignment);
        await _dbContext.SaveChangesAsync(cancellationToken);
    }
}
