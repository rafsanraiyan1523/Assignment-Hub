using AssignmentManagement.Application.Common.Interfaces;
using AssignmentManagement.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace AssignmentManagement.Infrastructure.Persistence.Repositories;

public class SubmissionRepository : ISubmissionRepository
{
    private readonly ApplicationDbContext _dbContext;

    public SubmissionRepository(ApplicationDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    private IQueryable<Submission> WithIncludes() => _dbContext.Submissions
        .AsNoTracking()
        .Include(s => s.Assignment)
        .Include(s => s.Student);

    public Task<Submission?> GetByIdAsync(Guid id, CancellationToken cancellationToken)
    {
        return WithIncludes().FirstOrDefaultAsync(s => s.Id == id, cancellationToken);
    }

    public Task<Submission?> GetByAssignmentAndStudentAsync(Guid assignmentId, Guid studentId, CancellationToken cancellationToken)
    {
        return WithIncludes().FirstOrDefaultAsync(s => s.AssignmentId == assignmentId && s.StudentId == studentId, cancellationToken);
    }

    public async Task<IReadOnlyList<Submission>> GetAllForAssignmentAsync(Guid assignmentId, CancellationToken cancellationToken)
    {
        return await WithIncludes()
            .Where(s => s.AssignmentId == assignmentId)
            .OrderBy(s => s.SubmittedAt)
            .ToListAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<Submission>> GetAllForStudentAsync(Guid studentId, CancellationToken cancellationToken)
    {
        return await WithIncludes()
            .Where(s => s.StudentId == studentId)
            .OrderByDescending(s => s.SubmittedAt)
            .ToListAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<Submission>> GetAllAsync(CancellationToken cancellationToken)
    {
        return await WithIncludes()
            .OrderByDescending(s => s.SubmittedAt)
            .ToListAsync(cancellationToken);
    }

    public Task<int?> GetHighestMarksAsync(Guid assignmentId, CancellationToken cancellationToken)
    {
        return _dbContext.Submissions.AsNoTracking()
            .Where(s => s.AssignmentId == assignmentId)
            .Select(s => s.Marks)
            .MaxAsync(cancellationToken);
    }

    public async Task AddAsync(Submission submission, CancellationToken cancellationToken)
    {
        await _dbContext.Submissions.AddAsync(submission, cancellationToken);
        await _dbContext.SaveChangesAsync(cancellationToken);
    }

    public async Task UpdateAsync(Submission submission, CancellationToken cancellationToken)
    {
        _dbContext.Submissions.Update(submission);
        await _dbContext.SaveChangesAsync(cancellationToken);
    }
}
