using System.Text;
using System.Text.Json.Serialization;
using AssignmentManagement.Api.Middleware;
using AssignmentManagement.Api.Services;
using AssignmentManagement.Application.Common.Configuration;
using AssignmentManagement.Application.Common.Interfaces;
using AssignmentManagement.Infrastructure.DependencyInjection;
using AssignmentManagement.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using Serilog;

var builder = WebApplication.CreateBuilder(args);

// --- Environment-based configuration overrides ---
// Secrets and environment-specific values are supplied via environment variables (see .env.example)
// rather than committed to appsettings*.json.
MapEnvironmentVariablesToConfiguration(builder.Configuration);

// --- Logging ---
builder.Host.UseSerilog((context, services, loggerConfiguration) => loggerConfiguration
    .ReadFrom.Configuration(context.Configuration)
    .Enrich.FromLogContext()
    .WriteTo.Console());

// --- Services ---
// Enums are sent/received as their string names (e.g. "Teacher", "Published") rather than raw
// numbers, both in responses and in request bodies - the frontend never has to hardcode enum ints.
builder.Services.AddControllers()
    .AddJsonOptions(options => options.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter()));

builder.Services.AddInfrastructure(builder.Configuration);

builder.Services.AddHttpContextAccessor();
builder.Services.AddScoped<ICurrentUserService, CurrentUserService>();

var jwtSettings = builder.Configuration.GetSection(JwtSettings.SectionName).Get<JwtSettings>()
    ?? throw new InvalidOperationException("The 'Jwt' configuration section is missing.");

if (string.IsNullOrWhiteSpace(jwtSettings.Secret))
{
    throw new InvalidOperationException(
        "JWT signing secret is not configured. Set the JWT_SECRET environment variable (see .env.example).");
}

builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidIssuer = jwtSettings.Issuer,
            ValidateAudience = true,
            ValidAudience = jwtSettings.Audience,
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSettings.Secret)),
            ValidateLifetime = true,
            ClockSkew = TimeSpan.Zero
        };
    });

builder.Services.AddAuthorization();

// The Next.js frontend is a separate app (different origin) calling this API directly from the
// browser, so it needs an explicit CORS policy - without it, every fetch() from the frontend is
// silently blocked by the browser regardless of how correct the request itself is.
var corsAllowedOrigins = (builder.Configuration["Cors:AllowedOrigins"] ?? "http://localhost:3000")
    .Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);

builder.Services.AddCors(options =>
{
    options.AddPolicy("Frontend", policy =>
    {
        policy.WithOrigins(corsAllowedOrigins)
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});

builder.Services.AddProblemDetails();
builder.Services.AddExceptionHandler<GlobalExceptionHandler>();

builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "Assignment & Submission Management System API",
        Version = "v1",
        Description = "Phase 1: authentication and role-based authorization foundation."
    });

    var jwtSecurityScheme = new OpenApiSecurityScheme
    {
        Name = "Authorization",
        Description = "Enter a JWT access token obtained from POST /api/auth/login.",
        In = ParameterLocation.Header,
        Type = SecuritySchemeType.Http,
        Scheme = "Bearer",
        BearerFormat = "JWT",
        Reference = new OpenApiReference
        {
            Type = ReferenceType.SecurityScheme,
            Id = "Bearer"
        }
    };

    options.AddSecurityDefinition("Bearer", jwtSecurityScheme);
    options.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        { jwtSecurityScheme, Array.Empty<string>() }
    });
});

var app = builder.Build();

// --- Middleware pipeline ---
app.UseExceptionHandler();
app.UseSerilogRequestLogging();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

app.UseCors("Frontend");

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

if (builder.Configuration.GetValue<bool>("SeedDemoData"))
{
    using var scope = app.Services.CreateScope();
    var seeder = scope.ServiceProvider.GetRequiredService<ApplicationDbContextSeeder>();
    await seeder.SeedAsync();
}

app.Run();

static void MapEnvironmentVariablesToConfiguration(ConfigurationManager configuration)
{
    var jwtSecret = Environment.GetEnvironmentVariable("JWT_SECRET");
    var jwtIssuer = Environment.GetEnvironmentVariable("JWT_ISSUER");
    var jwtAudience = Environment.GetEnvironmentVariable("JWT_AUDIENCE");
    var jwtExpiration = Environment.GetEnvironmentVariable("JWT_EXPIRATION");

    if (!string.IsNullOrWhiteSpace(jwtSecret)) configuration["Jwt:Secret"] = jwtSecret;
    if (!string.IsNullOrWhiteSpace(jwtIssuer)) configuration["Jwt:Issuer"] = jwtIssuer;
    if (!string.IsNullOrWhiteSpace(jwtAudience)) configuration["Jwt:Audience"] = jwtAudience;
    if (!string.IsNullOrWhiteSpace(jwtExpiration)) configuration["Jwt:ExpirationMinutes"] = jwtExpiration;

    var pgHost = Environment.GetEnvironmentVariable("POSTGRES_HOST");
    var pgPort = Environment.GetEnvironmentVariable("POSTGRES_PORT");
    var pgDatabase = Environment.GetEnvironmentVariable("POSTGRES_DB");
    var pgUser = Environment.GetEnvironmentVariable("POSTGRES_USER");
    var pgPassword = Environment.GetEnvironmentVariable("POSTGRES_PASSWORD");

    if (!string.IsNullOrWhiteSpace(pgHost) && !string.IsNullOrWhiteSpace(pgDatabase) && !string.IsNullOrWhiteSpace(pgUser))
    {
        configuration["ConnectionStrings:DefaultConnection"] =
            $"Host={pgHost};Port={pgPort ?? "5432"};Database={pgDatabase};Username={pgUser};Password={pgPassword}";
    }

    var corsAllowedOrigins = Environment.GetEnvironmentVariable("CORS_ALLOWED_ORIGINS");
    if (!string.IsNullOrWhiteSpace(corsAllowedOrigins)) configuration["Cors:AllowedOrigins"] = corsAllowedOrigins;
}

/// <summary>Entry point class marker required for WebApplicationFactory-based integration testing in a later phase.</summary>
public partial class Program;
