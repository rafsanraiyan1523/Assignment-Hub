using AssignmentManagement.Infrastructure.Persistence;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;

namespace AssignmentManagement.Api.Tests;

/// <summary>
/// Boots the real ASP.NET Core pipeline (real [Authorize(Roles=...)] attributes, real JWT
/// validation) against an isolated in-memory database per factory instance, so authorization tests
/// exercise the actual HTTP request pipeline rather than just the service layer.
/// </summary>
public class CustomWebApplicationFactory : WebApplicationFactory<Program>
{
    private readonly string _databaseName = $"api-tests-{Guid.NewGuid()}";

    public CustomWebApplicationFactory()
    {
        // Program.cs reads these directly via Environment.GetEnvironmentVariable before the host
        // is built, so they must be real process environment variables, not just IConfiguration
        // overrides layered on afterwards.
        Environment.SetEnvironmentVariable("JWT_SECRET", "test-only-secret-key-at-least-32-characters-long");
        Environment.SetEnvironmentVariable("JWT_ISSUER", "AssignmentManagementApi.Tests");
        Environment.SetEnvironmentVariable("JWT_AUDIENCE", "AssignmentManagementApi.Tests");
        Environment.SetEnvironmentVariable("JWT_EXPIRATION", "60");
    }

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment("Testing");

        builder.ConfigureServices(services =>
        {
            // The app's own AddInfrastructure() already called AddDbContext<ApplicationDbContext>
            // with UseNpgsql(...). AddDbContext composes rather than replaces configuration (via
            // IDbContextOptionsConfiguration<T>), so removing only DbContextOptions<T> leaves the
            // Npgsql provider registered alongside InMemory and EF Core refuses to start with two
            // providers on one context. Both registrations must be removed before re-adding.
            services.RemoveAll<DbContextOptions<ApplicationDbContext>>();
            services.RemoveAll(typeof(IDbContextOptionsConfiguration<ApplicationDbContext>));

            services.AddDbContext<ApplicationDbContext>(options =>
                options.UseInMemoryDatabase(_databaseName));
        });
    }
}
