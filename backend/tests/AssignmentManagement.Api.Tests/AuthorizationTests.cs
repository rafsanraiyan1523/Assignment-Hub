using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using AssignmentManagement.Application.Common.Interfaces;
using AssignmentManagement.Application.DTOs.Assignments;
using AssignmentManagement.Application.DTOs.Auth;
using AssignmentManagement.Domain.Entities;
using AssignmentManagement.Domain.Enums;
using AssignmentManagement.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Xunit;

namespace AssignmentManagement.Api.Tests;

/// <summary>
/// End-to-end role-based authorization tests: real HTTP requests through the actual ASP.NET Core
/// pipeline (JWT auth, [Authorize(Roles = ...)] attributes, GlobalExceptionHandler), against an
/// isolated in-memory database. Complements the Application-layer unit tests, which cover the
/// per-resource ownership rules that live inside the services rather than in attributes.
/// </summary>
public class AuthorizationTests : IClassFixture<CustomWebApplicationFactory>
{
    private const string Password = "Passw0rd!";

    private readonly CustomWebApplicationFactory _factory;

    public AuthorizationTests(CustomWebApplicationFactory factory)
    {
        _factory = factory;
    }

    private async Task<SeedData> SeedAsync()
    {
        using var scope = _factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        var hasher = scope.ServiceProvider.GetRequiredService<IPasswordHasher>();

        var admin = new User { Id = Guid.NewGuid(), Name = "Admin", Email = $"admin-{Guid.NewGuid():N}@test.local", PasswordHash = hasher.HashPassword(Password), Role = UserRole.Admin, IsActive = true };
        var teacher1 = new User { Id = Guid.NewGuid(), Name = "Teacher One", Email = $"teacher1-{Guid.NewGuid():N}@test.local", PasswordHash = hasher.HashPassword(Password), Role = UserRole.Teacher, IsActive = true };
        var teacher2 = new User { Id = Guid.NewGuid(), Name = "Teacher Two", Email = $"teacher2-{Guid.NewGuid():N}@test.local", PasswordHash = hasher.HashPassword(Password), Role = UserRole.Teacher, IsActive = true };
        var student = new User { Id = Guid.NewGuid(), Name = "Student One", Email = $"student1-{Guid.NewGuid():N}@test.local", PasswordHash = hasher.HashPassword(Password), Role = UserRole.Student, IsActive = true };
        var inactiveStudent = new User { Id = Guid.NewGuid(), Name = "Inactive Student", Email = $"inactive-{Guid.NewGuid():N}@test.local", PasswordHash = hasher.HashPassword(Password), Role = UserRole.Student, IsActive = false };
        db.Users.AddRange(admin, teacher1, teacher2, student, inactiveStudent);

        var schoolClass = new SchoolClass { Id = Guid.NewGuid(), Name = $"Class-{Guid.NewGuid():N}" };
        var subject = new Subject { Id = Guid.NewGuid(), Name = $"Subject-{Guid.NewGuid():N}" };
        db.SchoolClasses.Add(schoolClass);
        db.Subjects.Add(subject);

        db.TeacherAssignments.Add(new TeacherAssignment { Id = Guid.NewGuid(), TeacherId = teacher1.Id, SchoolClassId = schoolClass.Id, SubjectId = subject.Id });

        var teacher1Assignment = new Domain.Entities.Assignment
        {
            Id = Guid.NewGuid(),
            Title = "Algebra Basics",
            Description = "Solve the attached worksheet.",
            Deadline = DateTime.UtcNow.AddDays(5),
            MaximumMarks = 100,
            Status = AssignmentStatus.Draft,
            SchoolClassId = schoolClass.Id,
            SubjectId = subject.Id,
            TeacherId = teacher1.Id
        };
        db.Assignments.Add(teacher1Assignment);

        await db.SaveChangesAsync();

        return new SeedData(admin, teacher1, teacher2, student, inactiveStudent, teacher1Assignment.Id);
    }

    private async Task<HttpClient> LoginAsAsync(string email)
    {
        var client = _factory.CreateClient();
        var response = await client.PostAsJsonAsync("/api/auth/login", new LoginRequestDto { Email = email, Password = Password });
        response.EnsureSuccessStatusCode();

        var body = await response.Content.ReadFromJsonAsync<LoginResponseDto>();
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", body!.AccessToken);
        return client;
    }

    [Fact]
    public async Task Admin_CanAccessAdminOnlyEndpoint()
    {
        var seed = await SeedAsync();
        var client = await LoginAsAsync(seed.Admin.Email);

        var response = await client.GetAsync("/api/role-test/admin-only");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    [Fact]
    public async Task Teacher_CannotAccessAdminOnlyEndpoint()
    {
        var seed = await SeedAsync();
        var client = await LoginAsAsync(seed.Teacher1.Email);

        var response = await client.GetAsync("/api/role-test/admin-only");

        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
    }

    [Fact]
    public async Task Student_CannotAccessAdminOnlyEndpoint()
    {
        var seed = await SeedAsync();
        var client = await LoginAsAsync(seed.Student.Email);

        var response = await client.GetAsync("/api/role-test/admin-only");

        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
    }

    [Fact]
    public async Task Student_CannotAccessTeacherOnlyEndpoint()
    {
        var seed = await SeedAsync();
        var client = await LoginAsAsync(seed.Student.Email);

        var response = await client.GetAsync("/api/role-test/teacher-only");

        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
    }

    [Fact]
    public async Task Admin_CanAccessUserManagementEndpoint()
    {
        var seed = await SeedAsync();
        var client = await LoginAsAsync(seed.Admin.Email);

        var response = await client.GetAsync("/api/users");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    [Fact]
    public async Task Teacher_CannotAccessUserManagementEndpoint()
    {
        var seed = await SeedAsync();
        var client = await LoginAsAsync(seed.Teacher1.Email);

        var response = await client.GetAsync("/api/users");

        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
    }

    [Fact]
    public async Task Student_CannotAccessUserManagementEndpoint()
    {
        var seed = await SeedAsync();
        var client = await LoginAsAsync(seed.Student.Email);

        var response = await client.GetAsync("/api/users");

        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
    }

    [Fact]
    public async Task Teacher_CannotModifyAnotherTeachersAssignment()
    {
        var seed = await SeedAsync();
        var client = await LoginAsAsync(seed.Teacher2.Email);

        var response = await client.PutAsJsonAsync($"/api/assignments/{seed.Teacher1AssignmentId}", new UpdateAssignmentRequestDto
        {
            Title = "Hijacked title",
            Description = "Hijacked description",
            Deadline = DateTime.UtcNow.AddDays(10),
            MaximumMarks = 100,
            AllowLateSubmissions = false
        });

        // A non-owning teacher gets 404, not 403: the API never reveals that a resource they don't
        // own exists at all (see AssignmentService.GetOwnedAssignmentOrThrowAsync).
        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task OwningTeacher_CanModifyTheirOwnAssignment()
    {
        var seed = await SeedAsync();
        var client = await LoginAsAsync(seed.Teacher1.Email);

        var response = await client.PutAsJsonAsync($"/api/assignments/{seed.Teacher1AssignmentId}", new UpdateAssignmentRequestDto
        {
            Title = "Algebra Basics (Revised)",
            Description = "Updated description",
            Deadline = DateTime.UtcNow.AddDays(10),
            MaximumMarks = 100,
            AllowLateSubmissions = true
        });

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    [Fact]
    public async Task InactiveUser_CannotLogIn()
    {
        var seed = await SeedAsync();
        var client = _factory.CreateClient();

        var response = await client.PostAsJsonAsync("/api/auth/login", new LoginRequestDto { Email = seed.InactiveStudent.Email, Password = Password });

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task AnonymousRequest_IsRejectedFromProtectedEndpoint()
    {
        var client = _factory.CreateClient();

        var response = await client.GetAsync("/api/role-test/admin-only");

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    private sealed record SeedData(User Admin, User Teacher1, User Teacher2, User Student, User InactiveStudent, Guid Teacher1AssignmentId);
}
