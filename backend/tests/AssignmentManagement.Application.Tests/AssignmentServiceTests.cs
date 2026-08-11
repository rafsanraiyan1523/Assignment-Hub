using AssignmentManagement.Application.Common.Exceptions;
using AssignmentManagement.Application.Common.Interfaces;
using AssignmentManagement.Application.DTOs.Assignments;
using AssignmentManagement.Application.Services;
using AssignmentManagement.Application.Tests.TestSupport;
using AssignmentManagement.Domain.Entities;
using AssignmentManagement.Domain.Enums;
using Microsoft.Extensions.Logging.Abstractions;
using Moq;
using Xunit;
using DomainAssignment = AssignmentManagement.Domain.Entities.Assignment;

namespace AssignmentManagement.Application.Tests;

public class AssignmentServiceTests
{
    private readonly Mock<IAssignmentRepository> _assignmentRepository = new();
    private readonly Mock<IClassRepository> _classRepository = new();
    private readonly Mock<ISubjectRepository> _subjectRepository = new();
    private readonly Mock<ITeacherAssignmentRepository> _teacherAssignmentRepository = new();
    private readonly Mock<IStudentEnrollmentRepository> _studentEnrollmentRepository = new();
    private readonly Mock<ISubmissionRepository> _submissionRepository = new();

    private readonly Guid _classId = Guid.NewGuid();
    private readonly Guid _subjectId = Guid.NewGuid();
    private readonly Guid _teacherId = Guid.NewGuid();
    private readonly Guid _otherTeacherId = Guid.NewGuid();
    private readonly Guid _studentId = Guid.NewGuid();

    private AssignmentService BuildService(UserRole role, Guid userId) =>
        new(
            _assignmentRepository.Object,
            _classRepository.Object,
            _subjectRepository.Object,
            _teacherAssignmentRepository.Object,
            _studentEnrollmentRepository.Object,
            _submissionRepository.Object,
            new TestCurrentUserService(userId, role),
            NullLogger<AssignmentService>.Instance);

    private DomainAssignment MakeAssignment(AssignmentStatus status, Guid? teacherId = null, DateTime? deadline = null, int maxMarks = 100) => new()
    {
        Id = Guid.NewGuid(),
        Title = "Algebra Basics",
        Description = "Solve the attached worksheet.",
        Deadline = deadline ?? DateTime.UtcNow.AddDays(7),
        MaximumMarks = maxMarks,
        Status = status,
        SchoolClassId = _classId,
        SchoolClass = new SchoolClass { Id = _classId, Name = "Grade 10 - A" },
        SubjectId = _subjectId,
        Subject = new Subject { Id = _subjectId, Name = "Mathematics" },
        TeacherId = teacherId ?? _teacherId,
        Teacher = new User { Id = teacherId ?? _teacherId, Name = "Sarah Johnson", Role = UserRole.Teacher }
    };

    // ----- Create -----

    [Fact]
    public async Task CreateAsync_TeacherAssignedToClassAndSubject_CreatesAssignmentAsDraft()
    {
        var service = BuildService(UserRole.Teacher, _teacherId);
        var request = new CreateAssignmentRequestDto
        {
            Title = "Algebra Basics",
            Description = "Worksheet",
            Deadline = DateTime.UtcNow.AddDays(3),
            MaximumMarks = 100,
            SchoolClassId = _classId,
            SubjectId = _subjectId
        };

        _classRepository.Setup(r => r.GetByIdAsync(_classId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(new SchoolClass { Id = _classId, Name = "Grade 10 - A" });
        _subjectRepository.Setup(r => r.GetByIdAsync(_subjectId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(new Subject { Id = _subjectId, Name = "Mathematics" });
        _teacherAssignmentRepository.Setup(r => r.ExistsAsync(_teacherId, _classId, _subjectId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(true);

        DomainAssignment? captured = null;
        _assignmentRepository.Setup(r => r.AddAsync(It.IsAny<DomainAssignment>(), It.IsAny<CancellationToken>()))
            .Callback<DomainAssignment, CancellationToken>((a, _) =>
            {
                a.SchoolClass = new SchoolClass { Id = _classId, Name = "Grade 10 - A" };
                a.Subject = new Subject { Id = _subjectId, Name = "Mathematics" };
                a.Teacher = new User { Id = _teacherId, Name = "Sarah Johnson", Role = UserRole.Teacher };
                captured = a;
            })
            .Returns(Task.CompletedTask);
        _assignmentRepository.Setup(r => r.GetByIdAsync(It.IsAny<Guid>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync(() => captured);

        var result = await service.CreateAsync(request, CancellationToken.None);

        Assert.Equal("Draft", result.Status);
        Assert.Equal(_teacherId, captured!.TeacherId);
    }

    [Fact]
    public async Task CreateAsync_TeacherNotAssignedToClassSubjectPair_ThrowsForbidden()
    {
        var service = BuildService(UserRole.Teacher, _teacherId);
        var request = new CreateAssignmentRequestDto
        {
            Title = "Algebra Basics",
            Description = "Worksheet",
            Deadline = DateTime.UtcNow.AddDays(3),
            MaximumMarks = 100,
            SchoolClassId = _classId,
            SubjectId = _subjectId
        };

        _classRepository.Setup(r => r.GetByIdAsync(_classId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(new SchoolClass { Id = _classId, Name = "Grade 10 - A" });
        _subjectRepository.Setup(r => r.GetByIdAsync(_subjectId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(new Subject { Id = _subjectId, Name = "Mathematics" });
        _teacherAssignmentRepository.Setup(r => r.ExistsAsync(_teacherId, _classId, _subjectId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(false);

        await Assert.ThrowsAsync<ForbiddenException>(() => service.CreateAsync(request, CancellationToken.None));

        _assignmentRepository.Verify(r => r.AddAsync(It.IsAny<DomainAssignment>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task CreateAsync_DeadlineInThePast_ThrowsValidationException()
    {
        var service = BuildService(UserRole.Teacher, _teacherId);
        var request = new CreateAssignmentRequestDto
        {
            Title = "Algebra Basics",
            Description = "Worksheet",
            Deadline = DateTime.UtcNow.AddDays(-1),
            MaximumMarks = 100,
            SchoolClassId = _classId,
            SubjectId = _subjectId
        };

        _classRepository.Setup(r => r.GetByIdAsync(_classId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(new SchoolClass { Id = _classId, Name = "Grade 10 - A" });
        _subjectRepository.Setup(r => r.GetByIdAsync(_subjectId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(new Subject { Id = _subjectId, Name = "Mathematics" });
        _teacherAssignmentRepository.Setup(r => r.ExistsAsync(_teacherId, _classId, _subjectId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(true);

        await Assert.ThrowsAsync<ValidationException>(() => service.CreateAsync(request, CancellationToken.None));
    }

    [Theory]
    [InlineData("", "Description", 100)]
    [InlineData("Title", "", 100)]
    [InlineData("Title", "Description", 0)]
    [InlineData("Title", "Description", 1001)]
    public void CreateAssignmentRequestDto_MissingOrOutOfRangeRequiredFields_FailsDataAnnotationValidation(string title, string description, int maxMarks)
    {
        var request = new CreateAssignmentRequestDto
        {
            Title = title,
            Description = description,
            Deadline = DateTime.UtcNow.AddDays(1),
            MaximumMarks = maxMarks,
            SchoolClassId = Guid.NewGuid(),
            SubjectId = Guid.NewGuid()
        };

        var results = new List<System.ComponentModel.DataAnnotations.ValidationResult>();
        var isValid = System.ComponentModel.DataAnnotations.Validator.TryValidateObject(
            request, new System.ComponentModel.DataAnnotations.ValidationContext(request), results, validateAllProperties: true);

        Assert.False(isValid);
        Assert.NotEmpty(results);
    }

    // ----- Visibility (Draft vs Published, per-role) -----

    [Fact]
    public async Task GetByIdAsync_DraftAssignment_IsNotVisibleToStudent()
    {
        var assignment = MakeAssignment(AssignmentStatus.Draft);
        _assignmentRepository.Setup(r => r.GetByIdAsync(assignment.Id, It.IsAny<CancellationToken>())).ReturnsAsync(assignment);
        _studentEnrollmentRepository.Setup(r => r.ExistsAsync(_studentId, _classId, It.IsAny<CancellationToken>())).ReturnsAsync(true);

        var service = BuildService(UserRole.Student, _studentId);

        await Assert.ThrowsAsync<NotFoundException>(() => service.GetByIdAsync(assignment.Id, CancellationToken.None));
    }

    [Fact]
    public async Task GetByIdAsync_PublishedAssignment_IsVisibleToEligibleEnrolledStudent()
    {
        var assignment = MakeAssignment(AssignmentStatus.Published);
        _assignmentRepository.Setup(r => r.GetByIdAsync(assignment.Id, It.IsAny<CancellationToken>())).ReturnsAsync(assignment);
        _studentEnrollmentRepository.Setup(r => r.ExistsAsync(_studentId, _classId, It.IsAny<CancellationToken>())).ReturnsAsync(true);

        var service = BuildService(UserRole.Student, _studentId);

        var result = await service.GetByIdAsync(assignment.Id, CancellationToken.None);

        Assert.Equal("Published", result.Status);
    }

    [Fact]
    public async Task GetByIdAsync_PublishedAssignmentForClassStudentIsNotEnrolledIn_ThrowsNotFound()
    {
        var assignment = MakeAssignment(AssignmentStatus.Published);
        _assignmentRepository.Setup(r => r.GetByIdAsync(assignment.Id, It.IsAny<CancellationToken>())).ReturnsAsync(assignment);
        _studentEnrollmentRepository.Setup(r => r.ExistsAsync(_studentId, _classId, It.IsAny<CancellationToken>())).ReturnsAsync(false);

        var service = BuildService(UserRole.Student, _studentId);

        await Assert.ThrowsAsync<NotFoundException>(() => service.GetByIdAsync(assignment.Id, CancellationToken.None));
    }

    // ----- Ownership enforcement -----

    [Fact]
    public async Task UpdateAsync_ByNonOwningTeacher_ThrowsNotFound()
    {
        var assignment = MakeAssignment(AssignmentStatus.Draft, teacherId: _teacherId);
        _assignmentRepository.Setup(r => r.GetByIdAsync(assignment.Id, It.IsAny<CancellationToken>())).ReturnsAsync(assignment);

        var service = BuildService(UserRole.Teacher, _otherTeacherId);
        var request = new UpdateAssignmentRequestDto
        {
            Title = "Changed",
            Description = "Changed",
            Deadline = assignment.Deadline,
            MaximumMarks = assignment.MaximumMarks,
            AllowLateSubmissions = false
        };

        await Assert.ThrowsAsync<NotFoundException>(() => service.UpdateAsync(assignment.Id, request, CancellationToken.None));

        _assignmentRepository.Verify(r => r.UpdateAsync(It.IsAny<DomainAssignment>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task UpdateAsync_ByOwningTeacher_Succeeds()
    {
        var assignment = MakeAssignment(AssignmentStatus.Draft, teacherId: _teacherId);
        _assignmentRepository.Setup(r => r.GetByIdAsync(assignment.Id, It.IsAny<CancellationToken>())).ReturnsAsync(assignment);
        _submissionRepository.Setup(r => r.GetHighestMarksAsync(assignment.Id, It.IsAny<CancellationToken>())).ReturnsAsync((int?)null);

        var service = BuildService(UserRole.Teacher, _teacherId);
        var request = new UpdateAssignmentRequestDto
        {
            Title = "Algebra Basics (Revised)",
            Description = assignment.Description,
            Deadline = assignment.Deadline,
            MaximumMarks = assignment.MaximumMarks,
            AllowLateSubmissions = true
        };

        var result = await service.UpdateAsync(assignment.Id, request, CancellationToken.None);

        Assert.Equal("Algebra Basics (Revised)", result.Title);
        Assert.True(result.AllowLateSubmissions);
    }

    [Fact]
    public async Task PublishAsync_ByNonOwningTeacher_ThrowsNotFound()
    {
        var assignment = MakeAssignment(AssignmentStatus.Draft, teacherId: _teacherId);
        _assignmentRepository.Setup(r => r.GetByIdAsync(assignment.Id, It.IsAny<CancellationToken>())).ReturnsAsync(assignment);

        var service = BuildService(UserRole.Teacher, _otherTeacherId);

        await Assert.ThrowsAsync<NotFoundException>(() => service.PublishAsync(assignment.Id, CancellationToken.None));
    }

    [Fact]
    public async Task PublishAsync_AlreadyPublished_ThrowsConflict()
    {
        var assignment = MakeAssignment(AssignmentStatus.Published, teacherId: _teacherId);
        _assignmentRepository.Setup(r => r.GetByIdAsync(assignment.Id, It.IsAny<CancellationToken>())).ReturnsAsync(assignment);

        var service = BuildService(UserRole.Teacher, _teacherId);

        await Assert.ThrowsAsync<ConflictException>(() => service.PublishAsync(assignment.Id, CancellationToken.None));
    }
}
