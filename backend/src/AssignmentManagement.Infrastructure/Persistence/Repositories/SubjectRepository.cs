using AssignmentManagement.Application.Common.Interfaces;
using AssignmentManagement.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace AssignmentManagement.Infrastructure.Persistence.Repositories;

public class SubjectRepository : ISubjectRepository
{
    private readonly ApplicationDbContext _dbContext;

    public SubjectRepository(ApplicationDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<IReadOnlyList<Subject>> GetAllAsync(CancellationToken cancellationToken)
    {
        return await _dbContext.Subjects
            .AsNoTracking()
            .OrderBy(s => s.Name)
            .ToListAsync(cancellationToken);
    }

    public Task<Subject?> GetByIdAsync(Guid id, CancellationToken cancellationToken)
    {
        return _dbContext.Subjects
            .AsNoTracking()
            .FirstOrDefaultAsync(s => s.Id == id, cancellationToken);
    }

    public Task<bool> ExistsByNameAsync(string name, Guid? excludeId, CancellationToken cancellationToken)
    {
        return _dbContext.Subjects
            .AsNoTracking()
            .AnyAsync(s => s.Name.ToLower() == name.ToLower() && (excludeId == null || s.Id != excludeId), cancellationToken);
    }

    public Task<bool> IsReferencedByAssignmentsAsync(Guid subjectId, CancellationToken cancellationToken)
    {
        return _dbContext.Assignments
            .AsNoTracking()
            .AnyAsync(a => a.SubjectId == subjectId, cancellationToken);
    }

    public async Task AddAsync(Subject subject, CancellationToken cancellationToken)
    {
        await _dbContext.Subjects.AddAsync(subject, cancellationToken);
        await _dbContext.SaveChangesAsync(cancellationToken);
    }

    public async Task UpdateAsync(Subject subject, CancellationToken cancellationToken)
    {
        _dbContext.Subjects.Update(subject);
        await _dbContext.SaveChangesAsync(cancellationToken);
    }

    public async Task DeleteAsync(Subject subject, CancellationToken cancellationToken)
    {
        _dbContext.Subjects.Remove(subject);
        await _dbContext.SaveChangesAsync(cancellationToken);
    }
}
