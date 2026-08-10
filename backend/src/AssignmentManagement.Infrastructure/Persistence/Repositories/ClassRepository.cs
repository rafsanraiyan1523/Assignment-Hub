using AssignmentManagement.Application.Common.Interfaces;
using AssignmentManagement.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace AssignmentManagement.Infrastructure.Persistence.Repositories;

public class ClassRepository : IClassRepository
{
    private readonly ApplicationDbContext _dbContext;

    public ClassRepository(ApplicationDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<IReadOnlyList<SchoolClass>> GetAllAsync(CancellationToken cancellationToken)
    {
        return await _dbContext.SchoolClasses
            .AsNoTracking()
            .OrderBy(c => c.Name)
            .ToListAsync(cancellationToken);
    }

    public Task<SchoolClass?> GetByIdAsync(Guid id, CancellationToken cancellationToken)
    {
        return _dbContext.SchoolClasses
            .AsNoTracking()
            .FirstOrDefaultAsync(c => c.Id == id, cancellationToken);
    }

    public Task<bool> ExistsByNameAsync(string name, Guid? excludeId, CancellationToken cancellationToken)
    {
        return _dbContext.SchoolClasses
            .AsNoTracking()
            .AnyAsync(c => c.Name.ToLower() == name.ToLower() && (excludeId == null || c.Id != excludeId), cancellationToken);
    }

    public Task<bool> IsReferencedByAssignmentsAsync(Guid classId, CancellationToken cancellationToken)
    {
        return _dbContext.Assignments
            .AsNoTracking()
            .AnyAsync(a => a.SchoolClassId == classId, cancellationToken);
    }

    public async Task AddAsync(SchoolClass schoolClass, CancellationToken cancellationToken)
    {
        await _dbContext.SchoolClasses.AddAsync(schoolClass, cancellationToken);
        await _dbContext.SaveChangesAsync(cancellationToken);
    }

    public async Task UpdateAsync(SchoolClass schoolClass, CancellationToken cancellationToken)
    {
        _dbContext.SchoolClasses.Update(schoolClass);
        await _dbContext.SaveChangesAsync(cancellationToken);
    }

    public async Task DeleteAsync(SchoolClass schoolClass, CancellationToken cancellationToken)
    {
        _dbContext.SchoolClasses.Remove(schoolClass);
        await _dbContext.SaveChangesAsync(cancellationToken);
    }
}
