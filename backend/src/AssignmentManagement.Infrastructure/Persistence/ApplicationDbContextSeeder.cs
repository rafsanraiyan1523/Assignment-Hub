using AssignmentManagement.Application.Common.Interfaces;
using AssignmentManagement.Domain.Entities;
using AssignmentManagement.Domain.Enums;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace AssignmentManagement.Infrastructure.Persistence;

/// <summary>
/// Seeds a realistic demo dataset (1 Admin, 2 Teachers, 3 Students, 2 classes, 2 subjects, teacher/student
/// assignments, and a handful of assignments/submissions in different states) for local development and
/// grading. These credentials are for local/demo use only and must never be reused in a real deployment.
/// </summary>
public class ApplicationDbContextSeeder
{
    public const string DemoPassword = "Passw0rd!";

    private readonly ApplicationDbContext _dbContext;
    private readonly IPasswordHasher _passwordHasher;
    private readonly ILogger<ApplicationDbContextSeeder> _logger;

    public ApplicationDbContextSeeder(
        ApplicationDbContext dbContext,
        IPasswordHasher passwordHasher,
        ILogger<ApplicationDbContextSeeder> logger)
    {
        _dbContext = dbContext;
        _passwordHasher = passwordHasher;
        _logger = logger;
    }

    public async Task SeedAsync(CancellationToken cancellationToken = default)
    {
        if (await _dbContext.Users.AnyAsync(cancellationToken))
        {
            return;
        }

        // --- Users ---
        var admin = CreateUser("Admin User", "admin@demo.local", UserRole.Admin);
        var teacher1 = CreateUser("Sarah Johnson", "teacher1@demo.local", UserRole.Teacher);
        var teacher2 = CreateUser("David Lee", "teacher2@demo.local", UserRole.Teacher);
        var student1 = CreateUser("Emma Wilson", "student1@demo.local", UserRole.Student);
        var student2 = CreateUser("Liam Brown", "student2@demo.local", UserRole.Student);
        var student3 = CreateUser("Olivia Davis", "student3@demo.local", UserRole.Student);
        var users = new[] { admin, teacher1, teacher2, student1, student2, student3 };

        // --- Classes & subjects ---
        var classA = CreateClass("Grade 10 - Section A", "Homeroom class for Grade 10, Section A.");
        var classB = CreateClass("Grade 10 - Section B", "Homeroom class for Grade 10, Section B.");
        var classes = new[] { classA, classB };

        var math = CreateSubject("Mathematics", "Core mathematics curriculum.");
        var science = CreateSubject("Science", "General science curriculum.");
        var subjects = new[] { math, science };

        // --- Teacher / student assignments ---
        var teacherAssignments = new[]
        {
            CreateTeacherAssignment(teacher1.Id, classA.Id, math.Id),
            CreateTeacherAssignment(teacher1.Id, classB.Id, math.Id),
            CreateTeacherAssignment(teacher2.Id, classA.Id, science.Id)
        };

        var studentEnrollments = new[]
        {
            CreateEnrollment(student1.Id, classA.Id),
            CreateEnrollment(student2.Id, classA.Id),
            CreateEnrollment(student3.Id, classB.Id)
        };

        // --- Assignments (mix of Draft and Published) ---
        var now = DateTime.UtcNow;

        var algebraWorksheet = CreateAssignment(
            "Algebra Basics Worksheet", "Solve the 10 algebra problems attached in class.",
            deadline: now.AddDays(7), maxMarks: 100, classA.Id, math.Id, teacher1.Id,
            status: AssignmentStatus.Published, allowLate: true, publishedAt: now.AddDays(-1));

        var quadraticQuiz = CreateAssignment(
            "Quadratic Equations Quiz", "Short quiz covering the quadratic formula and factoring.",
            deadline: now.AddDays(14), maxMarks: 50, classA.Id, math.Id, teacher1.Id,
            status: AssignmentStatus.Draft, allowLate: false, publishedAt: null);

        var labReport = CreateAssignment(
            "Newton's Laws Lab Report", "Write up the results of the Newton's Laws lab experiment.",
            deadline: now.AddDays(-2), maxMarks: 100, classA.Id, science.Id, teacher2.Id,
            status: AssignmentStatus.Published, allowLate: false, publishedAt: now.AddDays(-5));

        var geometryIntro = CreateAssignment(
            "Geometry Intro", "Introductory worksheet on angles and shapes.",
            deadline: now.AddDays(5), maxMarks: 100, classB.Id, math.Id, teacher1.Id,
            status: AssignmentStatus.Published, allowLate: true, publishedAt: now.AddDays(-1));

        var assignments = new[] { algebraWorksheet, quadraticQuiz, labReport, geometryIntro };

        // --- Submissions (mix of unreviewed, reviewed, and pre-deadline-for-a-now-closed assignment) ---
        var submissions = new[]
        {
            CreateSubmission(algebraWorksheet.Id, student1.Id,
                "My worked solutions to the algebra worksheet, questions 1 through 10.",
                submittedAt: now.AddHours(-1), status: SubmissionStatus.Submitted, marks: null, feedback: null),

            CreateSubmission(algebraWorksheet.Id, student2.Id,
                "Attempted all questions, struggled a bit with question 7.",
                submittedAt: now.AddHours(-2), status: SubmissionStatus.Reviewed, marks: 85,
                feedback: "Good work overall - review factoring technique for Q7."),

            CreateSubmission(labReport.Id, student1.Id,
                "Lab report: hypothesis, method, results, and conclusion for the Newton's Laws experiment.",
                submittedAt: labReport.Deadline.AddDays(-1), status: SubmissionStatus.Reviewed, marks: 90,
                feedback: "Excellent, well-structured lab report."),

            CreateSubmission(geometryIntro.Id, student3.Id,
                "Submitting my answers to the geometry introduction worksheet.",
                submittedAt: now.AddMinutes(-30), status: SubmissionStatus.Submitted, marks: null, feedback: null)
        };

        await _dbContext.Users.AddRangeAsync(users, cancellationToken);
        await _dbContext.SchoolClasses.AddRangeAsync(classes, cancellationToken);
        await _dbContext.Subjects.AddRangeAsync(subjects, cancellationToken);
        await _dbContext.TeacherAssignments.AddRangeAsync(teacherAssignments, cancellationToken);
        await _dbContext.StudentClassEnrollments.AddRangeAsync(studentEnrollments, cancellationToken);
        await _dbContext.Assignments.AddRangeAsync(assignments, cancellationToken);
        await _dbContext.Submissions.AddRangeAsync(submissions, cancellationToken);

        await _dbContext.SaveChangesAsync(cancellationToken);

        _logger.LogInformation(
            "Seeded demo data: {Users} users, {Classes} classes, {Subjects} subjects, {TeacherAssignments} teacher-assignments, " +
            "{Enrollments} enrollments, {Assignments} assignments, {Submissions} submissions",
            users.Length, classes.Length, subjects.Length, teacherAssignments.Length, studentEnrollments.Length, assignments.Length, submissions.Length);
    }

    private User CreateUser(string name, string email, UserRole role) => new()
    {
        Id = Guid.NewGuid(),
        Name = name,
        Email = email,
        PasswordHash = _passwordHasher.HashPassword(DemoPassword),
        Role = role,
        IsActive = true
    };

    private static SchoolClass CreateClass(string name, string description) => new()
    {
        Id = Guid.NewGuid(),
        Name = name,
        Description = description
    };

    private static Subject CreateSubject(string name, string description) => new()
    {
        Id = Guid.NewGuid(),
        Name = name,
        Description = description
    };

    private static TeacherAssignment CreateTeacherAssignment(Guid teacherId, Guid schoolClassId, Guid subjectId) => new()
    {
        Id = Guid.NewGuid(),
        TeacherId = teacherId,
        SchoolClassId = schoolClassId,
        SubjectId = subjectId
    };

    private static StudentClassEnrollment CreateEnrollment(Guid studentId, Guid schoolClassId) => new()
    {
        Id = Guid.NewGuid(),
        StudentId = studentId,
        SchoolClassId = schoolClassId
    };

    private static Domain.Entities.Assignment CreateAssignment(
        string title, string description, DateTime deadline, int maxMarks,
        Guid schoolClassId, Guid subjectId, Guid teacherId,
        AssignmentStatus status, bool allowLate, DateTime? publishedAt) => new()
    {
        Id = Guid.NewGuid(),
        Title = title,
        Description = description,
        Deadline = deadline,
        MaximumMarks = maxMarks,
        SchoolClassId = schoolClassId,
        SubjectId = subjectId,
        TeacherId = teacherId,
        Status = status,
        AllowLateSubmissions = allowLate,
        PublishedAt = publishedAt
    };

    private static Submission CreateSubmission(
        Guid assignmentId, Guid studentId, string content, DateTime submittedAt,
        SubmissionStatus status, int? marks, string? feedback) => new()
    {
        Id = Guid.NewGuid(),
        AssignmentId = assignmentId,
        StudentId = studentId,
        Content = content,
        SubmittedAt = submittedAt,
        Status = status,
        Marks = marks,
        Feedback = feedback
    };
}
