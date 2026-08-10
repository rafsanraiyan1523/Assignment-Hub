using AssignmentManagement.Application.Common.Exceptions;
using AssignmentManagement.Application.Common.Interfaces;
using AssignmentManagement.Application.DTOs.Subjects;
using AssignmentManagement.Domain.Entities;
using Microsoft.Extensions.Logging;

namespace AssignmentManagement.Application.Services;

public class SubjectService : ISubjectService
{
    private readonly ISubjectRepository _subjectRepository;
    private readonly ILogger<SubjectService> _logger;

    public SubjectService(ISubjectRepository subjectRepository, ILogger<SubjectService> logger)
    {
        _subjectRepository = subjectRepository;
        _logger = logger;
    }

    public async Task<IReadOnlyList<SubjectDto>> GetAllAsync(CancellationToken cancellationToken)
    {
        var subjects = await _subjectRepository.GetAllAsync(cancellationToken);
        return subjects.Select(MapToDto).ToList();
    }

    public async Task<SubjectDto> GetByIdAsync(Guid id, CancellationToken cancellationToken)
    {
        var subject = await _subjectRepository.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException("Subject not found.");

        return MapToDto(subject);
    }

    public async Task<SubjectDto> CreateAsync(SaveSubjectRequestDto request, CancellationToken cancellationToken)
    {
        if (await _subjectRepository.ExistsByNameAsync(request.Name, null, cancellationToken))
        {
            throw new ConflictException($"A subject named '{request.Name}' already exists.");
        }

        var subject = new Subject
        {
            Id = Guid.NewGuid(),
            Name = request.Name,
            Description = request.Description
        };

        await _subjectRepository.AddAsync(subject, cancellationToken);
        _logger.LogInformation("Subject {SubjectId} '{SubjectName}' created", subject.Id, subject.Name);

        return MapToDto(subject);
    }

    public async Task<SubjectDto> UpdateAsync(Guid id, SaveSubjectRequestDto request, CancellationToken cancellationToken)
    {
        var subject = await _subjectRepository.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException("Subject not found.");

        if (await _subjectRepository.ExistsByNameAsync(request.Name, id, cancellationToken))
        {
            throw new ConflictException($"A subject named '{request.Name}' already exists.");
        }

        subject.Name = request.Name;
        subject.Description = request.Description;

        await _subjectRepository.UpdateAsync(subject, cancellationToken);
        _logger.LogInformation("Subject {SubjectId} updated", subject.Id);

        return MapToDto(subject);
    }

    public async Task DeleteAsync(Guid id, CancellationToken cancellationToken)
    {
        var subject = await _subjectRepository.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException("Subject not found.");

        if (await _subjectRepository.IsReferencedByAssignmentsAsync(id, cancellationToken))
        {
            throw new ConflictException("This subject cannot be deleted because assignments have been created for it.");
        }

        await _subjectRepository.DeleteAsync(subject, cancellationToken);
        _logger.LogInformation("Subject {SubjectId} deleted", id);
    }

    private static SubjectDto MapToDto(Subject subject) => new()
    {
        Id = subject.Id,
        Name = subject.Name,
        Description = subject.Description,
        CreatedAt = subject.CreatedAt,
        UpdatedAt = subject.UpdatedAt
    };
}
