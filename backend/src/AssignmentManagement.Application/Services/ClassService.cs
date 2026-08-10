using AssignmentManagement.Application.Common.Exceptions;
using AssignmentManagement.Application.Common.Interfaces;
using AssignmentManagement.Application.DTOs.Classes;
using AssignmentManagement.Domain.Entities;
using Microsoft.Extensions.Logging;

namespace AssignmentManagement.Application.Services;

public class ClassService : IClassService
{
    private readonly IClassRepository _classRepository;
    private readonly ILogger<ClassService> _logger;

    public ClassService(IClassRepository classRepository, ILogger<ClassService> logger)
    {
        _classRepository = classRepository;
        _logger = logger;
    }

    public async Task<IReadOnlyList<ClassDto>> GetAllAsync(CancellationToken cancellationToken)
    {
        var classes = await _classRepository.GetAllAsync(cancellationToken);
        return classes.Select(MapToDto).ToList();
    }

    public async Task<ClassDto> GetByIdAsync(Guid id, CancellationToken cancellationToken)
    {
        var schoolClass = await _classRepository.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException("Class not found.");

        return MapToDto(schoolClass);
    }

    public async Task<ClassDto> CreateAsync(SaveClassRequestDto request, CancellationToken cancellationToken)
    {
        if (await _classRepository.ExistsByNameAsync(request.Name, null, cancellationToken))
        {
            throw new ConflictException($"A class named '{request.Name}' already exists.");
        }

        var schoolClass = new SchoolClass
        {
            Id = Guid.NewGuid(),
            Name = request.Name,
            Description = request.Description
        };

        await _classRepository.AddAsync(schoolClass, cancellationToken);
        _logger.LogInformation("Class {ClassId} '{ClassName}' created", schoolClass.Id, schoolClass.Name);

        return MapToDto(schoolClass);
    }

    public async Task<ClassDto> UpdateAsync(Guid id, SaveClassRequestDto request, CancellationToken cancellationToken)
    {
        var schoolClass = await _classRepository.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException("Class not found.");

        if (await _classRepository.ExistsByNameAsync(request.Name, id, cancellationToken))
        {
            throw new ConflictException($"A class named '{request.Name}' already exists.");
        }

        schoolClass.Name = request.Name;
        schoolClass.Description = request.Description;

        await _classRepository.UpdateAsync(schoolClass, cancellationToken);
        _logger.LogInformation("Class {ClassId} updated", schoolClass.Id);

        return MapToDto(schoolClass);
    }

    public async Task DeleteAsync(Guid id, CancellationToken cancellationToken)
    {
        var schoolClass = await _classRepository.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException("Class not found.");

        if (await _classRepository.IsReferencedByAssignmentsAsync(id, cancellationToken))
        {
            throw new ConflictException("This class cannot be deleted because assignments have been created for it.");
        }

        await _classRepository.DeleteAsync(schoolClass, cancellationToken);
        _logger.LogInformation("Class {ClassId} deleted", id);
    }

    private static ClassDto MapToDto(SchoolClass schoolClass) => new()
    {
        Id = schoolClass.Id,
        Name = schoolClass.Name,
        Description = schoolClass.Description,
        CreatedAt = schoolClass.CreatedAt,
        UpdatedAt = schoolClass.UpdatedAt
    };
}
