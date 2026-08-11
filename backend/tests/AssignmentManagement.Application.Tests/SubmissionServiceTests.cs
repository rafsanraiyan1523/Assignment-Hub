using AssignmentManagement.Application.Common.Exceptions;
using AssignmentManagement.Application.Common.Interfaces;
using AssignmentManagement.Application.DTOs.Submissions;
using AssignmentManagement.Application.Services;
using AssignmentManagement.Application.Tests.TestSupport;
using AssignmentManagement.Domain.Entities;
using AssignmentManagement.Domain.Enums;
using Microsoft.Extensions.Logging.Abstractions;
using Moq;
using Xunit;
using DomainAssignment = AssignmentManagement.Domain.Entities.Assignment;

namespace AssignmentManagement.Application.Tests;

public class SubmissionServiceTests
{
    private readonly Mock<ISubmissionRepository> _submissionRepository = new();
    private readonly Mock<IAssignmentRepository> _assignmentRepository = new();
    private readonly Mock<IStudentEnrollmentRepository> _studentEnrollmentRepository = new();

    private readonly Guid _classId = Guid.NewGuid();
    private readonly Guid _otherClassId = Guid.NewGuid();
    private readonly Guid _teacherId = Guid.NewGuid();
    private readonly Guid _otherTeacherId = Guid.NewGuid();
    private readonly Guid _studentId = Guid.NewGuid();
    private readonly Guid _otherStudentId = Guid.NewGuid();

    private SubmissionService BuildService(UserRole role, Guid userId) =>
        new(
            _submissionRepository.Object,
            _assignmentRepository.Object,
            _studentEnrollmentRepository.Object,
            new TestCurrentUserService(userId, role),
            NullLogger<SubmissionService>.Instance);

    private DomainAssignment MakeAssignment(
        AssignmentStatus status = AssignmentStatus.Published,
        DateTime? deadline = null,
        bool allowLate = false,
        int maxMarks = 100,
        Guid? classId = null,
        Guid? teacherId = null) => new()
    {
        Id = Guid.NewGuid(),
        Title = "Algebra Basics",
        Description = "Solve the attached worksheet.",
        Deadline = deadline ?? DateTime.UtcNow.AddDays(7),
        MaximumMarks = maxMarks,
        Status = status,
        AllowLateSubmissions = allowLate,
        SchoolClassId = classId ?? _classId,
        SchoolClass = new SchoolClass { Id = classId ?? _classId, Name = "Grade 10 - A" },
        SubjectId = Guid.NewGuid(),
        Subject = new Subject { Name = "Mathematics" },
        TeacherId = teacherId ?? _teacherId,
        Teacher = new User { Id = teacherId ?? _teacherId, Name = "Sarah Johnson", Role = UserRole.Teacher }
    };

    private Submission MakeSubmission(DomainAssignment assignment, Guid? studentId = null, int? marks = null) => new()
    {
        Id = Guid.NewGuid(),
        AssignmentId = assignment.Id,
        Assignment = assignment,
        StudentId = studentId ?? _studentId,
        Student = new User { Id = studentId ?? _studentId, Name = "Emma Wilson", Role = UserRole.Student },
        Content = "My answer",
        SubmittedAt = DateTime.UtcNow,
        Status = SubmissionStatus.Submitted,
        Marks = marks
    };

    // ----- Submission creation / eligibility -----

    [Fact]
    public async Task CreateAsync_EligibleEnrolledStudent_SubmitsSuccessfully()
    {
        var assignment = MakeAssignment();
        _assignmentRepository.Setup(r => r.GetByIdAsync(assignment.Id, It.IsAny<CancellationToken>())).ReturnsAsync(assignment);
        _studentEnrollmentRepository.Setup(r => r.ExistsAsync(_studentId, _classId, It.IsAny<CancellationToken>())).ReturnsAsync(true);
        _submissionRepository.Setup(r => r.GetByAssignmentAndStudentAsync(assignment.Id, _studentId, It.IsAny<CancellationToken>()))
            .ReturnsAsync((Submission?)null);

        Submission? captured = null;
        _submissionRepository.Setup(r => r.AddAsync(It.IsAny<Submission>(), It.IsAny<CancellationToken>()))
            .Callback<Submission, CancellationToken>((s, _) =>
            {
                s.Assignment = assignment;
                s.Student = new User { Id = _studentId, Name = "Emma Wilson" };
                captured = s;
            })
            .Returns(Task.CompletedTask);
        _submissionRepository.Setup(r => r.GetByIdAsync(It.IsAny<Guid>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync(() => captured);

        var service = BuildService(UserRole.Student, _studentId);
        var result = await service.CreateAsync(assignment.Id, new SaveSubmissionRequestDto { Content = "My answer" }, CancellationToken.None);

        Assert.Equal("Submitted", result.Status);
    }

    [Fact]
    public async Task CreateAsync_StudentNotEnrolledInAssignmentsClass_ThrowsNotFound()
    {
        var assignment = MakeAssignment(classId: _otherClassId);
        _assignmentRepository.Setup(r => r.GetByIdAsync(assignment.Id, It.IsAny<CancellationToken>())).ReturnsAsync(assignment);
        _studentEnrollmentRepository.Setup(r => r.ExistsAsync(_studentId, _otherClassId, It.IsAny<CancellationToken>())).ReturnsAsync(false);

        var service = BuildService(UserRole.Student, _studentId);

        await Assert.ThrowsAsync<NotFoundException>(() =>
            service.CreateAsync(assignment.Id, new SaveSubmissionRequestDto { Content = "My answer" }, CancellationToken.None));

        _submissionRepository.Verify(r => r.AddAsync(It.IsAny<Submission>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task CreateAsync_DraftAssignment_ThrowsNotFoundEvenForEnrolledStudent()
    {
        var assignment = MakeAssignment(status: AssignmentStatus.Draft);
        _assignmentRepository.Setup(r => r.GetByIdAsync(assignment.Id, It.IsAny<CancellationToken>())).ReturnsAsync(assignment);
        _studentEnrollmentRepository.Setup(r => r.ExistsAsync(_studentId, _classId, It.IsAny<CancellationToken>())).ReturnsAsync(true);

        var service = BuildService(UserRole.Student, _studentId);

        await Assert.ThrowsAsync<NotFoundException>(() =>
            service.CreateAsync(assignment.Id, new SaveSubmissionRequestDto { Content = "My answer" }, CancellationToken.None));

        _submissionRepository.Verify(r => r.AddAsync(It.IsAny<Submission>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task CreateAsync_PastDeadlineWithLateSubmissionsDisallowed_ThrowsForbidden()
    {
        var assignment = MakeAssignment(deadline: DateTime.UtcNow.AddDays(-1), allowLate: false);
        _assignmentRepository.Setup(r => r.GetByIdAsync(assignment.Id, It.IsAny<CancellationToken>())).ReturnsAsync(assignment);
        _studentEnrollmentRepository.Setup(r => r.ExistsAsync(_studentId, _classId, It.IsAny<CancellationToken>())).ReturnsAsync(true);
        _submissionRepository.Setup(r => r.GetByAssignmentAndStudentAsync(assignment.Id, _studentId, It.IsAny<CancellationToken>()))
            .ReturnsAsync((Submission?)null);

        var service = BuildService(UserRole.Student, _studentId);

        await Assert.ThrowsAsync<ForbiddenException>(() =>
            service.CreateAsync(assignment.Id, new SaveSubmissionRequestDto { Content = "Late answer" }, CancellationToken.None));
    }

    [Fact]
    public async Task CreateAsync_PastDeadlineWithLateSubmissionsAllowed_SucceedsWithLateStatus()
    {
        var assignment = MakeAssignment(deadline: DateTime.UtcNow.AddDays(-1), allowLate: true);
        _assignmentRepository.Setup(r => r.GetByIdAsync(assignment.Id, It.IsAny<CancellationToken>())).ReturnsAsync(assignment);
        _studentEnrollmentRepository.Setup(r => r.ExistsAsync(_studentId, _classId, It.IsAny<CancellationToken>())).ReturnsAsync(true);
        _submissionRepository.Setup(r => r.GetByAssignmentAndStudentAsync(assignment.Id, _studentId, It.IsAny<CancellationToken>()))
            .ReturnsAsync((Submission?)null);

        Submission? captured = null;
        _submissionRepository.Setup(r => r.AddAsync(It.IsAny<Submission>(), It.IsAny<CancellationToken>()))
            .Callback<Submission, CancellationToken>((s, _) =>
            {
                s.Assignment = assignment;
                s.Student = new User { Id = _studentId, Name = "Emma Wilson" };
                captured = s;
            })
            .Returns(Task.CompletedTask);
        _submissionRepository.Setup(r => r.GetByIdAsync(It.IsAny<Guid>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync(() => captured);

        var service = BuildService(UserRole.Student, _studentId);
        var result = await service.CreateAsync(assignment.Id, new SaveSubmissionRequestDto { Content = "Late answer" }, CancellationToken.None);

        Assert.Equal("Late", result.Status);
    }

    [Fact]
    public async Task CreateAsync_SecondSubmissionToSameAssignment_ThrowsConflict()
    {
        var assignment = MakeAssignment();
        var existing = MakeSubmission(assignment);
        _assignmentRepository.Setup(r => r.GetByIdAsync(assignment.Id, It.IsAny<CancellationToken>())).ReturnsAsync(assignment);
        _studentEnrollmentRepository.Setup(r => r.ExistsAsync(_studentId, _classId, It.IsAny<CancellationToken>())).ReturnsAsync(true);
        _submissionRepository.Setup(r => r.GetByAssignmentAndStudentAsync(assignment.Id, _studentId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(existing);

        var service = BuildService(UserRole.Student, _studentId);

        await Assert.ThrowsAsync<ConflictException>(() =>
            service.CreateAsync(assignment.Id, new SaveSubmissionRequestDto { Content = "Second attempt" }, CancellationToken.None));
    }

    // ----- Update before/after deadline -----

    [Fact]
    public async Task UpdateMineAsync_BeforeDeadline_UpdatesContent()
    {
        var assignment = MakeAssignment(deadline: DateTime.UtcNow.AddDays(1));
        var submission = MakeSubmission(assignment);
        _submissionRepository.Setup(r => r.GetByAssignmentAndStudentAsync(assignment.Id, _studentId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(submission);

        var service = BuildService(UserRole.Student, _studentId);
        var result = await service.UpdateMineAsync(assignment.Id, new SaveSubmissionRequestDto { Content = "Revised answer" }, CancellationToken.None);

        Assert.Equal("Revised answer", submission.Content);
        _submissionRepository.Verify(r => r.UpdateAsync(submission, It.IsAny<CancellationToken>()), Times.Once);
    }

    [Fact]
    public async Task UpdateMineAsync_AfterDeadline_ThrowsForbiddenAndDoesNotUpdate()
    {
        var assignment = MakeAssignment(deadline: DateTime.UtcNow.AddDays(-1), allowLate: true);
        var submission = MakeSubmission(assignment);
        _submissionRepository.Setup(r => r.GetByAssignmentAndStudentAsync(assignment.Id, _studentId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(submission);

        var service = BuildService(UserRole.Student, _studentId);

        await Assert.ThrowsAsync<ForbiddenException>(() =>
            service.UpdateMineAsync(assignment.Id, new SaveSubmissionRequestDto { Content = "Too late" }, CancellationToken.None));

        _submissionRepository.Verify(r => r.UpdateAsync(It.IsAny<Submission>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    // ----- Visibility -----

    [Fact]
    public async Task GetByIdAsync_AnotherStudentsSubmission_ThrowsNotFound()
    {
        var assignment = MakeAssignment();
        var submission = MakeSubmission(assignment, studentId: _otherStudentId);
        _submissionRepository.Setup(r => r.GetByIdAsync(submission.Id, It.IsAny<CancellationToken>())).ReturnsAsync(submission);

        var service = BuildService(UserRole.Student, _studentId);

        await Assert.ThrowsAsync<NotFoundException>(() => service.GetByIdAsync(submission.Id, CancellationToken.None));
    }

    [Fact]
    public async Task GetByIdAsync_OwnSubmission_IsVisible()
    {
        var assignment = MakeAssignment();
        var submission = MakeSubmission(assignment, studentId: _studentId);
        _submissionRepository.Setup(r => r.GetByIdAsync(submission.Id, It.IsAny<CancellationToken>())).ReturnsAsync(submission);

        var service = BuildService(UserRole.Student, _studentId);
        var result = await service.GetByIdAsync(submission.Id, CancellationToken.None);

        Assert.Equal(submission.Id, result.Id);
    }

    // ----- Review (marks/feedback) -----

    [Fact]
    public async Task ReviewAsync_OwningTeacher_RecordsMarksFeedbackAndMarksAsReviewed()
    {
        var assignment = MakeAssignment(maxMarks: 100, teacherId: _teacherId);
        var submission = MakeSubmission(assignment);
        _submissionRepository.Setup(r => r.GetByIdAsync(submission.Id, It.IsAny<CancellationToken>())).ReturnsAsync(submission);

        var service = BuildService(UserRole.Teacher, _teacherId);
        var result = await service.ReviewAsync(submission.Id, new ReviewSubmissionRequestDto { Marks = 85, Feedback = "Good work" }, CancellationToken.None);

        Assert.Equal(85, result.Marks);
        Assert.Equal("Reviewed", result.Status);
    }

    [Fact]
    public async Task ReviewAsync_NonOwningTeacher_ThrowsNotFound()
    {
        var assignment = MakeAssignment(teacherId: _teacherId);
        var submission = MakeSubmission(assignment);
        _submissionRepository.Setup(r => r.GetByIdAsync(submission.Id, It.IsAny<CancellationToken>())).ReturnsAsync(submission);

        var service = BuildService(UserRole.Teacher, _otherTeacherId);

        await Assert.ThrowsAsync<NotFoundException>(() =>
            service.ReviewAsync(submission.Id, new ReviewSubmissionRequestDto { Marks = 50 }, CancellationToken.None));

        _submissionRepository.Verify(r => r.UpdateAsync(It.IsAny<Submission>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task ReviewAsync_MarksExceedAssignmentMaximum_ThrowsValidationException()
    {
        var assignment = MakeAssignment(maxMarks: 50, teacherId: _teacherId);
        var submission = MakeSubmission(assignment);
        _submissionRepository.Setup(r => r.GetByIdAsync(submission.Id, It.IsAny<CancellationToken>())).ReturnsAsync(submission);

        var service = BuildService(UserRole.Teacher, _teacherId);

        await Assert.ThrowsAsync<ValidationException>(() =>
            service.ReviewAsync(submission.Id, new ReviewSubmissionRequestDto { Marks = 51 }, CancellationToken.None));

        _submissionRepository.Verify(r => r.UpdateAsync(It.IsAny<Submission>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public void ReviewSubmissionRequestDto_NegativeMarks_FailsDataAnnotationValidation()
    {
        var request = new ReviewSubmissionRequestDto { Marks = -1 };

        var results = new List<System.ComponentModel.DataAnnotations.ValidationResult>();
        var isValid = System.ComponentModel.DataAnnotations.Validator.TryValidateObject(
            request, new System.ComponentModel.DataAnnotations.ValidationContext(request), results, validateAllProperties: true);

        Assert.False(isValid);
        Assert.Contains(results, r => r.MemberNames.Contains(nameof(ReviewSubmissionRequestDto.Marks)));
    }
}
