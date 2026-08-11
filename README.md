# Assignment & Submission Management System

A school/college Assignment & Submission Management System, built in phases as an Assistant Software Engineer recruitment project.

**This repository is at the end of Phase 4 (final QA, testing, and submission preparation): the full-stack Admin/Teacher/Student system from Phases 1-3 now has an automated backend test suite, a completed requirement-traceability checklist, and a security/build review pass.** See [Current implementation status](#current-implementation-status) and [Requirement coverage](#requirement-coverage).

## Technology stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS |
| Backend | ASP.NET Core Web API (.NET 10), C# |
| Database | PostgreSQL, accessed via Entity Framework Core |
| Authentication | JWT bearer tokens |
| Authorization | Role-based (`Admin`, `Teacher`, `Student`), enforced server-side |
| API style | RESTful, documented with Swagger/OpenAPI |
| Logging | Serilog (console sink) |

## Repository structure

```
/
├── frontend/
│   ├── .env.example                             # Documents NEXT_PUBLIC_API_URL
│   ├── .npmrc                                   # Windows-only fix, see "Known issues" below
│   └── src/
│       ├── app/                                 # Next.js App Router pages (login, admin/, teacher/, student/)
│       ├── components/                          # UI primitives, layout shell, role guard, per-role feature components
│       └── lib/                                 # API client, TypeScript DTO types, auth context/storage, hooks
├── backend/
│   ├── AssignmentManagement.slnx                # Solution file
│   └── src/
│       ├── AssignmentManagement.Api/            # Controllers, Program.cs, Swagger, middleware
│       ├── AssignmentManagement.Application/     # DTOs, service interfaces/implementations, exceptions
│       ├── AssignmentManagement.Domain/         # Entities, enums - no external dependencies
│       └── AssignmentManagement.Infrastructure/ # EF Core DbContext, migrations, repositories, JWT/password services
│   └── tests/
│       ├── AssignmentManagement.Application.Tests/ # Service-layer unit tests (xUnit + Moq) - business rules, ownership, validation
│       └── AssignmentManagement.Api.Tests/         # End-to-end role-authorization tests (WebApplicationFactory + EF Core InMemory)
├── .env.example                                 # Documents every required backend environment variable
├── .gitignore
└── README.md
```

Clean architecture dependency direction (backend): `Api` → `Application` + `Infrastructure` → `Application` → `Domain`. `Domain` has no dependencies on any other project. Business rules (ownership checks, deadline enforcement, marks validation, etc.) live in `Application` services, not in controllers - controllers stay thin and only handle HTTP concerns plus role-attribute checks.

On the frontend, `src/lib/api/*` is the only place that calls `fetch` - every page and component goes through it, so there is exactly one place that knows about the backend's base URL, auth header, and error shape.

## Prerequisites

- [.NET 10 SDK](https://dotnet.microsoft.com/download)
- [Node.js](https://nodejs.org/) 20+ and npm
- [PostgreSQL](https://www.postgresql.org/download/) (14+), running locally or reachable over the network
- The `dotnet-ef` global tool: `dotnet tool install --global dotnet-ef`

## Environment variables

The backend never reads secrets from committed files. Copy [`.env.example`](.env.example) as a reference and export these variables in your shell before running the app (ASP.NET Core does not auto-load `.env` files):

| Variable | Purpose | Example |
|---|---|---|
| `ASPNETCORE_ENVIRONMENT` | ASP.NET Core environment name | `Development` |
| `POSTGRES_HOST` | PostgreSQL host | `localhost` |
| `POSTGRES_PORT` | PostgreSQL port | `5432` |
| `POSTGRES_DB` | Database name | `assignment_management` |
| `POSTGRES_USER` | Database user | `postgres` |
| `POSTGRES_PASSWORD` | Database password | *(your local password)* |
| `JWT_SECRET` | Symmetric signing key for JWTs (32+ random chars) | *(generate your own)* |
| `JWT_ISSUER` | JWT `iss` claim | `AssignmentManagementApi` |
| `JWT_AUDIENCE` | JWT `aud` claim | `AssignmentManagementClient` |
| `JWT_EXPIRATION` | Access token lifetime, in minutes | `60` |

PowerShell example:

```powershell
$env:POSTGRES_HOST = "localhost"
$env:POSTGRES_PORT = "5432"
$env:POSTGRES_DB = "assignment_management"
$env:POSTGRES_USER = "postgres"
$env:POSTGRES_PASSWORD = "your-local-password"
$env:JWT_SECRET = "a-long-random-development-only-secret-value"
$env:JWT_ISSUER = "AssignmentManagementApi"
$env:JWT_AUDIENCE = "AssignmentManagementClient"
$env:JWT_EXPIRATION = "60"
```

bash / zsh example:

```bash
export POSTGRES_HOST=localhost
export POSTGRES_PORT=5432
export POSTGRES_DB=assignment_management
export POSTGRES_USER=postgres
export POSTGRES_PASSWORD=your-local-password
export JWT_SECRET=a-long-random-development-only-secret-value
export JWT_ISSUER=AssignmentManagementApi
export JWT_AUDIENCE=AssignmentManagementClient
export JWT_EXPIRATION=60
```

The app fails fast at startup with a clear error if `JWT_SECRET` or the database connection is missing, rather than starting in a broken state.

## PostgreSQL setup

Create an empty database (adjust the name to match the environment variables above):

```sql
CREATE DATABASE assignment_management;
```

The application does not create the database itself - only the tables inside it, via EF Core migrations (next step).

## Database migrations

Run from the repository root, with the environment variables above already exported:

```bash
dotnet ef database update --project backend/src/AssignmentManagement.Infrastructure --startup-project backend/src/AssignmentManagement.Api
```

This creates every table defined in [`backend/src/AssignmentManagement.Infrastructure/Persistence/Migrations`](backend/src/AssignmentManagement.Infrastructure/Persistence/Migrations). A new developer never needs to create tables by hand. There are two migrations so far:

1. `InitialCreate` (Phase 1) - `Users`, `SchoolClasses`, `Subjects`, `TeacherAssignments`, `StudentClassEnrollments`
2. `AddAssignmentsAndSubmissions` (Phase 2) - `Assignments`, `Submissions`

To add a further migration after changing an entity:

```bash
dotnet ef migrations add <MigrationName> --project backend/src/AssignmentManagement.Infrastructure --startup-project backend/src/AssignmentManagement.Api --output-dir Persistence/Migrations
```

## How to run the backend

```bash
dotnet run --project backend/src/AssignmentManagement.Api
```

- API base URL: `https://localhost:7117` (or `http://localhost:5032`)
- Swagger UI (Development only): `https://localhost:7117/swagger`

## Frontend setup

### Environment variables

```bash
cd frontend
cp .env.example .env.local
```

| Variable | Purpose | Example |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | Base URL of the backend API (no trailing slash) | `http://localhost:5032` |

It's `NEXT_PUBLIC_*` (not a secret) because the browser calls the API directly - there is no Next.js backend/proxy in this project. There's nothing else to configure: no API keys, no third-party service credentials.

### How to run the frontend

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). You'll land on `/login`; an unauthenticated visit to any other route redirects there too (enforced in `src/proxy.ts`, Next.js 16's replacement for `middleware.ts`).

### How the frontend connects to the backend

The frontend is a plain SPA that calls the ASP.NET Core API directly from the browser (`src/lib/api/client.ts`) - there's no server-side proxy or Next.js API route in between. Two things make that work, both already wired up:

- **CORS**: the backend's `Cors:AllowedOrigins` setting (`Program.cs`) must include the frontend's origin. It defaults to `http://localhost:3000`; override it with the `CORS_ALLOWED_ORIGINS` environment variable (comma-separated) if you serve the frontend from somewhere else.
- **Auth**: on login, the JWT and basic profile are stored in two client-readable cookies (not `httpOnly` - there's no backend of the frontend's own that could set an `httpOnly` cookie on the API's behalf). Every subsequent request attaches `Authorization: Bearer <token>`. This is a deliberate, documented simplification appropriate for a two-tier SPA + API architecture, not an oversight - see `src/lib/auth-storage.ts` and `src/lib/cookies.ts`.

Run the backend and frontend in two terminals (or two `dotnet run` / `npm run dev` background jobs) - both need to be up for the app to work.

## How to test the API through Swagger

1. Open the Swagger UI and expand `POST /api/auth/login`.
2. Try it out with one of the [demo accounts](#demo-accounts) below and execute.
3. Copy the `accessToken` from the response.
4. Click the **Authorize** button (top right) and paste the token into the `Bearer` scheme dialog - Swagger prefixes it with `Bearer` automatically.
5. All subsequent "Try it out" calls now include your token, so you can exercise Admin/Teacher/Student endpoints as that user. Log in as a different role and re-authorize to switch identities.

### Demo accounts

Use these to log into the frontend at [http://localhost:3000/login](http://localhost:3000/login) (or Swagger, below). When `ASPNETCORE_ENVIRONMENT=Development`, the app seeds a full demo dataset on first run (only if the `Users` table is empty - it never overwrites existing data). **These are local/demo credentials only - never reuse them anywhere else.** All accounts share the same password.

| Role | Email | Password |
|---|---|---|
| Admin | `admin@demo.local` | `Passw0rd!` |
| Teacher | `teacher1@demo.local` (Sarah Johnson) | `Passw0rd!` |
| Teacher | `teacher2@demo.local` (David Lee) | `Passw0rd!` |
| Student | `student1@demo.local` (Emma Wilson) | `Passw0rd!` |
| Student | `student2@demo.local` (Liam Brown) | `Passw0rd!` |
| Student | `student3@demo.local` (Olivia Davis) | `Passw0rd!` |

Seeded alongside the users (see [`ApplicationDbContextSeeder`](backend/src/AssignmentManagement.Infrastructure/Persistence/ApplicationDbContextSeeder.cs)):

- **Classes:** Grade 10 - Section A, Grade 10 - Section B
- **Subjects:** Mathematics, Science
- **Teacher assignments:** Sarah Johnson → Math in Section A & Section B; David Lee → Science in Section A
- **Student enrollments:** Emma Wilson & Liam Brown → Section A; Olivia Davis → Section B
- **Assignments:** "Algebra Basics Worksheet" (Published, open, late allowed), "Quadratic Equations Quiz" (**Draft**, so Emma/Liam cannot see it yet), "Newton's Laws Lab Report" (Published, deadline already passed, late not allowed), "Geometry Intro" (Published, Section B)
- **Submissions:** a mix of unreviewed (`Submitted`) and reviewed (`Reviewed`, with marks and feedback) submissions across the above, so grading endpoints have real data to exercise immediately

## How to run the automated tests

```bash
dotnet test backend/AssignmentManagement.slnx
```

This runs both backend test projects (43 tests total, no database or running server required - the API test project spins up its own in-memory instance per run):

- **`AssignmentManagement.Application.Tests`** (32 tests, xUnit + Moq) - unit tests for the service layer, where the business rules actually live: `AuthServiceTests` (login success/failure/inactive-account), `AssignmentServiceTests` (creation eligibility, Draft/Published visibility, ownership enforcement, required-field and range validation), `SubmissionServiceTests` (submission eligibility, deadline/late-submission enforcement, update-before-deadline, cross-student visibility, marks range/maximum validation, review authorization). Repositories and `ICurrentUserService` are mocked, so these run in milliseconds with no I/O.
- **`AssignmentManagement.Api.Tests`** (11 tests, `Microsoft.AspNetCore.Mvc.Testing` + EF Core InMemory) - end-to-end role-authorization tests that boot the real ASP.NET Core pipeline (real `[Authorize(Roles = ...)]` attributes, real JWT issuance and validation, the real `GlobalExceptionHandler`) against an isolated in-memory database, then make actual HTTP requests to confirm Admin/Teacher/Student access is enforced exactly as documented in the [authorization matrix](#authorization-matrix) below - including that a non-owning teacher gets `404` (not `403`) on another teacher's assignment, matching the "never leak existence" rule.

No frontend test runner is included - see [Known issues](#known-issues--follow-ups-for-a-later-phase).

## Main UI features

- **Login** (`/login`) - email/password form with client-side validation, backend-error display (invalid credentials, inactive account), and role-based redirect on success.
- **Route protection** - `src/proxy.ts` redirects unauthenticated visitors to `/login`. Authenticated users who hit a section their role doesn't cover (e.g. a Student opening `/admin/users`) see an explicit **Forbidden** page (`src/components/Forbidden.tsx`), not a silent redirect and not just a hidden nav link - `src/components/RoleGuard.tsx` enforces this per role section, and the backend independently enforces the same rule regardless of what the UI does.
- **Shared dashboard shell** - sidebar (role-specific nav items) + header (name, email, role badge, logout) + a slide-over drawer on mobile, used by all three roles (`src/components/layout/`).
- **Admin**: full CRUD for Users (create/edit/activate-deactivate/role-change), Classes, and Subjects; management UI for Teacher Assignments and Student Enrollments; read-only views of every Assignment and every Submission system-wide (a flat list, plus a per-assignment breakdown reachable from either page).
- **Teacher**: assignment list with live submission counts; create/edit forms (Class and Subject lock after creation, matching the backend rule); explicit Publish action; a review modal for marks/feedback/status with client-side max-marks validation backed by the same rule server-side.
- **Student**: eligible-published-only assignment list; a detail page combining assignment info with a submission panel that submits, or edits-before-deadline, or explains (and disables the form) when editing is no longer allowed - never silently hides the reason.
- **Consistent states everywhere**: every data-driven page handles loading, error (with retry), and empty ("No assignments found.", etc.) states - no blank screens while a request is in flight. Destructive actions (delete a class/assignment, deactivate a user, remove an enrollment) go through a confirmation dialog.
- **Responsive**: sidebar collapses to a hamburger-triggered drawer below the `lg` breakpoint; tables scroll horizontally rather than overflowing or breaking on narrow viewports; forms stack to one column on small screens.

## API endpoints

All endpoints require a valid JWT unless marked *none*. Role restrictions are enforced server-side (`[Authorize(Roles = ...)]` plus ownership checks in the service layer) - the frontend is never the security boundary.

### Auth

| Method | Route | Auth | Description |
|---|---|---|---|
| `POST` | `/api/auth/login` | none | Authenticates by email/password, returns a JWT + user info |
| `GET` | `/api/auth/me` | any authenticated user | Returns the current user's profile |

### Users *(Admin only)*

| Method | Route | Description |
|---|---|---|
| `GET` | `/api/users?role={role}` | List users, optionally filtered by role |
| `GET` | `/api/users/{id}` | Get one user |
| `POST` | `/api/users` | Create a user (any role) |
| `PUT` | `/api/users/{id}` | Update name/email/role |
| `PATCH` | `/api/users/{id}/status` | Activate/deactivate |

### Classes & Subjects *(read: any authenticated user; write: Admin)*

| Method | Route | Description |
|---|---|---|
| `GET` | `/api/classes`, `/api/subjects` | List all |
| `GET` | `/api/classes/{id}`, `/api/subjects/{id}` | Get one |
| `POST` | `/api/classes`, `/api/subjects` | Create *(Admin)* |
| `PUT` | `/api/classes/{id}`, `/api/subjects/{id}` | Update *(Admin)* |
| `DELETE` | `/api/classes/{id}`, `/api/subjects/{id}` | Delete *(Admin; blocked with `409` if any assignment references it)* |

### Teacher assignments & student enrollments

| Method | Route | Auth | Description |
|---|---|---|---|
| `GET` | `/api/teacher-assignments` | Admin, Teacher | Admin sees all; a Teacher sees only their own |
| `POST` | `/api/teacher-assignments` | Admin | Link a teacher to a subject within a class |
| `DELETE` | `/api/teacher-assignments/{id}` | Admin | Remove the link |
| `GET` | `/api/student-enrollments` | Admin, Student | Admin sees all; a Student sees only their own |
| `POST` | `/api/student-enrollments` | Admin | Enroll a student into a class |
| `DELETE` | `/api/student-enrollments/{id}` | Admin | Remove the enrollment |

### Assignments

| Method | Route | Auth | Description |
|---|---|---|---|
| `GET` | `/api/assignments` | any | Admin: all. Teacher: own. Student: Published assignments for their class(es) only |
| `GET` | `/api/assignments/{id}` | any | Same visibility rule as above, per-resource; returns `404` (not `403`) if not visible, so a caller can't infer a hidden assignment exists |
| `POST` | `/api/assignments` | Teacher | Creates as **Draft**. Caller must have a matching `/api/teacher-assignments` entry for the given class+subject, or `403` |
| `PUT` | `/api/assignments/{id}` | Teacher, own | Update title/description/deadline/marks/late-policy |
| `DELETE` | `/api/assignments/{id}` | Teacher, own | Blocked with `409` once any student has submitted |
| `PATCH` | `/api/assignments/{id}/publish` | Teacher, own | Draft → Published (one-way); `409` if already published |

### Submissions

| Method | Route | Auth | Description |
|---|---|---|---|
| `GET` | `/api/submissions` | Admin | Every submission in the system, across every assignment and class |
| `GET` | `/api/assignments/{assignmentId}/submissions` | Admin, Teacher (own assignment) | Every submission received for that assignment |
| `GET` | `/api/assignments/{assignmentId}/submissions/mine` | Student | The caller's own submission for that assignment (`404` if none yet) |
| `POST` | `/api/assignments/{assignmentId}/submissions` | Student | Submit an answer. Enforces eligibility, Published status, and the deadline/late-submission rule server-side |
| `PUT` | `/api/assignments/{assignmentId}/submissions/mine` | Student | Update own submission content - only before the deadline |
| `GET` | `/api/submissions/mine` | Student | Every submission the caller has made, across all assignments |
| `GET` | `/api/submissions/{id}` | Admin, owning Teacher, owning Student | Single submission |
| `PATCH` | `/api/submissions/{id}/review` | Teacher, owning assignment | Set marks / feedback / status. Marks cannot exceed the assignment's maximum |

### Role-authorization smoke-test endpoints *(from Phase 1, unchanged)*

| Method | Route | Auth |
|---|---|---|
| `GET` | `/api/role-test/admin-only` | Admin |
| `GET` | `/api/role-test/teacher-only` | Teacher |
| `GET` | `/api/role-test/student-only` | Student |

## Authorization matrix

| Capability | Admin | Teacher | Student |
|---|---|---|---|
| User management | ✅ | ❌ | ❌ |
| Class/subject management (write) | ✅ | ❌ (read-only) | ❌ (read-only) |
| Teacher-assignment management | ✅ | 👁️ view own | ❌ |
| Student-enrollment management | ✅ | ❌ | 👁️ view own |
| View all assignments | ✅ | ❌ (own only) | ❌ (eligible Published only) |
| View all submissions | ✅ | ❌ (own assignments only) | ❌ (own submissions only) |
| Create/update/delete own assignment | ❌ | ✅ | ❌ |
| Publish own assignment | ❌ | ✅ | ❌ |
| Mark / give feedback / change status | ❌ | ✅ (own assignments only) | ❌ |
| Create/update own submission | ❌ | ❌ | ✅ (before deadline) |
| View own marks/feedback | n/a | n/a | ✅ |

## Business rules implemented

- A newly created assignment always starts as **Draft**; publishing is a separate, one-way action (`PATCH .../publish`).
- Draft assignments are invisible to students and to teachers who don't own them; attempts to access them return `404`, not `403`, so existence is never leaked to an unauthorized caller.
- A teacher may only create an assignment for a (class, subject) pair they are actually assigned to teach (checked against `TeacherAssignments`); otherwise `403`.
- A student may only see/submit to a Published assignment for a class they are enrolled in (checked against `StudentClassEnrollments`); otherwise `404`.
- One submission per (assignment, student) - enforced by a unique index. A second `POST` returns `409`; students use `PUT .../mine` to revise their answer instead.
- **Deadline enforcement (server-side):**
  - Submitting after the deadline is rejected with `403` unless the assignment has `AllowLateSubmissions = true`, in which case the submission is accepted and recorded with status `Late`.
  - Updating an existing submission (`PUT .../mine`) is only allowed **before** the deadline, regardless of `AllowLateSubmissions` - once the deadline passes, a submission (on-time or late) becomes immutable to the student.
- Marks must be between `0` and the assignment's `MaximumMarks`; a review request with marks outside that range returns `400`.
- Lowering an assignment's `MaximumMarks` below a mark that has already been given to a submission is rejected with `409`.
- Deleting an assignment that already has submissions is rejected with `409` (protects student work). Deleting a class/subject that already has assignments is likewise rejected with `409`.
- A teacher can only view, edit, delete, publish, or review submissions for **their own** assignments - never another teacher's, even if the resource id is known.
- A student can only view their **own** submissions - never another student's, even via a raw `/api/submissions/{id}` lookup.
- Reviewing a submission (`PATCH .../review`) accepts any subset of `marks` / `feedback` / `status`; if `status` isn't explicitly given but `marks` or `feedback` is, the status is automatically set to `Reviewed`.

## Submission status model

`SubmissionStatus` is `Submitted | Late | Reviewed` (as suggested by the brief, kept rather than replaced). **Assumption, documented here per the brief's request:** `Submitted`/`Late` describe the state *at the time of submission* (on-time vs. after the deadline with late submissions allowed); once a teacher records marks and/or feedback, the status moves to `Reviewed`, which supersedes the on-time/late distinction in the `Status` field itself. The original `SubmittedAt` timestamp is still stored and can be compared against the assignment's `Deadline` at any time if the on-time/late fact is needed after review - no information is actually lost, it's just not duplicated into a fourth status value like `ReviewedLate`.

## Database changes (Phase 2)

Two new tables, added via the `AddAssignmentsAndSubmissions` migration:

- **`Assignments`**: `Title`, `Description`, `Deadline`, `MaximumMarks`, `Status` (`Draft`/`Published`, stored as string), `AllowLateSubmissions`, `SchoolClassId`/`SubjectId`/`TeacherId` (FKs), `PublishedAt` (nullable), `CreatedAt`/`UpdatedAt`. Indexed on `SchoolClassId`, `SubjectId`, `TeacherId`, and `Status`.
- **`Submissions`**: `AssignmentId`/`StudentId` (FKs, unique together), `Content`, `SubmittedAt`, `Status` (string), `Marks` (nullable `int`), `Feedback` (nullable), `CreatedAt`/`UpdatedAt`.

**Cascade behavior, deliberately not uniform:** `Assignment → SchoolClass/Subject/Teacher` and `Submission → Assignment/Student` all use `Restrict`, not `Cascade` - real academic work (an assignment or a submission) must never disappear silently because someone deleted a class, subject, or user. The pre-existing `TeacherAssignment`/`StudentClassEnrollment` link tables still cascade from `SchoolClass`/`Subject`/`User` as in Phase 1, since they're just relationship records, not academic work product - and in practice a class/subject can't be deleted while assignments reference it anyway (blocked at the application layer with `409`), so that cascade path is rarely even exercised.

## Assumptions made

*(Phase 1 assumptions - still true)*
- All entity primary keys are `Guid` rather than `int` identity columns.
- The "Class/Course" entity from the brief is named `SchoolClass` in code (not `Class`) purely to avoid confusion with the C# `class` keyword in prose and tooling output; it maps 1:1 to the brief's "Class/Course" concept.
- Demo data seeding is gated behind `SeedDemoData` (`true` in `appsettings.Development.json`, `false` by default) and only runs when the `Users` table is empty, so it never overwrites real data.
- The database itself (e.g. `CREATE DATABASE assignment_management;`) must be created manually once; EF Core migrations only create tables inside it.

*(New in Phase 2)*
- **Deadline validation applies only at creation**, not on every update: a new assignment's `Deadline` must be in the future, but an existing assignment can later be edited to any deadline (including one in the past), e.g. so a teacher can close submissions early. Re-validating "must be in the future" on every edit would block legitimate edits made after the deadline has quietly passed.
- **Class/Subject/Teacher are immutable after creation** on an `UpdateAssignmentRequestDto` - only title, description, deadline, max marks, and the late-submission flag can be changed. Re-pointing an assignment at a different class/subject/teacher after students may have already seen or submitted to it seemed likely to cause more confusion than value; create a new assignment instead.
- **`AllowLateSubmissions` is a per-assignment flag** set by the teacher at creation (defaulting to `false`), since the brief ties "late allowed or not" to individual assignments ("Student cannot submit after deadline if late submissions are not allowed" implies it's sometimes allowed).
- **A student's submission becomes immutable once the deadline passes**, whether or not it was submitted on time or late - "update before the deadline if allowed" is read as: updates are permitted only before the deadline, full stop.
- **Visibility violations return `404`, not `403`,** consistently across assignments and submissions (draft assignment, another teacher's assignment, another student's submission, an assignment for a class the student isn't in). This prevents a caller from being able to distinguish "doesn't exist" from "exists but isn't yours" by comparing status codes.
- **Reviewing a submission is Teacher-only** (not Admin), matching the brief's authorization matrix, which lists marking/feedback/status changes only under Teacher.
- **User deletion was intentionally not implemented** - the brief's Admin user-management list is create/view/update/activate-deactivate/role-change; there is no "delete user" requirement, which conveniently also avoids ever needing to cascade-delete a user's submissions or assignments.
- A basic `?role=` filter on `GET /api/users` was added (a single equality filter, not general search/sort/pagination) since an Admin realistically needs to see "just the teachers" or "just the students" - not considered part of the excluded "advanced filtering" feature set.

*(New in Phase 4)*
- **Tests target the `Application` service layer and the HTTP authorization pipeline, not controllers or repositories in isolation.** Business rules live in `Application` services (see [Business rules implemented](#business-rules-implemented)), so that's where the meaningful assertions are; repositories are thin EF Core wrappers with no logic of their own, and controllers are thin pass-throughs with the interesting behavior being the `[Authorize(Roles = ...)]` attribute itself - which the `AssignmentManagement.Api.Tests` project verifies end-to-end instead of re-testing controller methods individually.
- **No frontend automated test runner was added.** The brief's testing requirement calls out "business rules, authorization, and submission workflows," which are backend concerns enforced server-side regardless of what the UI does; frontend correctness for this phase was instead verified by driving the running app (both dev servers, a real PostgreSQL database, and a headless browser) through login, dashboard, assignment create/publish, submission submit/update, and review flows for all three roles, confirming no console/runtime errors and that every documented behavior (draft/publish, deadline handling, Forbidden page, marks/feedback display) renders correctly - see [Implemented in Phase 4](#current-implementation-status).

## Logging

Serilog logs key operations (login attempts, user/class/subject/assignment/submission create-update-delete, publish, review) at `Information`, and failed logins / rejected requests at `Warning`. Passwords, password hashes, and the JWT signing secret are never logged - verified by inspecting the log output during manual testing of this phase.

## Current implementation status

**Implemented in Phase 1:**
- Clean architecture solution: `Api` / `Application` / `Domain` / `Infrastructure`
- JWT authentication (login, token generation/validation) and role-based authorization foundation
- Password hashing via ASP.NET Core Identity's `PasswordHasher`
- Global exception handling producing consistent `ProblemDetails` error responses
- Structured logging via Serilog, Swagger/OpenAPI with JWT bearer support

**Implemented in Phase 2:**
- Full Admin API: user management (create/view/update/activate-deactivate/role-change), class & subject CRUD, teacher-assignment and student-enrollment management, global visibility into all assignments/submissions
- Full Teacher API: assignment CRUD (own only), publish, view/grade/feedback on submissions for own assignments
- Full Student API: view eligible published assignments, submit/update own submissions before the deadline, view own status/marks/feedback
- `Assignment` and `Submission` entities with full business-rule enforcement (see [Business rules implemented](#business-rules-implemented))
- Second EF Core migration (`AddAssignmentsAndSubmissions`)
- Expanded demo seed data: 1 Admin, 2 Teachers, 3 Students, 2 classes, 2 subjects, teacher/student assignments, 4 assignments (Draft + Published), 4 submissions (unreviewed + reviewed)

**Implemented in Phase 3:**
- Complete Next.js/React/TypeScript frontend covering every Admin/Teacher/Student capability the backend exposes (see [Main UI features](#main-ui-features))
- Centralized, typed API client (`src/lib/api/`) - no component calls `fetch` directly
- Cookie-based session storage, auth context, route protection (`proxy.ts`), and a Forbidden state for authenticated-but-wrong-role access
- Two backend fixes required for real (browser-based) frontend integration, found only by driving the app end-to-end in an actual browser rather than trusting `curl`-based API testing alone:
  - Request bodies containing enum fields (e.g. `role: "Teacher"`) were rejected - `System.Text.Json` needs an explicit `JsonStringEnumConverter` (`Program.cs`) to accept/emit enum string names instead of raw integers.
  - No CORS policy existed, so every browser request from `localhost:3000` was silently blocked - `curl` doesn't enforce CORS, so this was invisible until tested from a real browser. Fixed with an explicit `Cors:AllowedOrigins`-driven policy.
- A hydration-mismatch bug and a lost-success-message bug in `AuthProvider`/`useApiData`, both found via the same real-browser testing pass and fixed at the root (see inline comments in `src/lib/auth-context.tsx` and `src/lib/useApiData.ts`)

**Explicitly NOT implemented (per the brief's Phase 3 restriction):**
- Notifications, email, real-time updates, advanced analytics/filtering, chat, file uploads, unrequested third-party services

**Implemented in Phase 4 (final QA and submission preparation):**
- 43 automated backend tests across two projects (see [How to run the automated tests](#how-to-run-the-automated-tests)): 32 Application-layer unit tests (xUnit + Moq) covering authentication, assignment business rules, and submission workflows; 11 end-to-end authorization tests (`WebApplicationFactory` + EF Core InMemory) covering the Admin/Teacher/Student RBAC matrix and cross-teacher ownership enforcement over real HTTP requests
- Full-repository audit against the project brief (this README's [Requirement coverage](#requirement-coverage) section) plus a security review (hashed passwords, no committed secrets, server-side authorization confirmed on every restricted route)
- Verified from a clean clone: fresh PostgreSQL database → EF Core migrations → demo data seed → backend + frontend start → login with all three demo roles, exercised live (not just read from code) via `dotnet test`, `dotnet build`, `npm run build`/`lint`/`tsc --noEmit`, and a headless-browser pass through every major UI flow
- This README rewritten as the single source of truth for setup, environment configuration, demo credentials, business rules, assumptions, and requirement traceability

## Known issues / follow-ups for a later phase

- No frontend automated test runner (component/e2e) - see the Phase 4 assumption above for why this phase covered frontend correctness via manual + scripted browser testing instead.
- No refresh-token flow - only a single access token with a fixed expiration; the frontend surfaces a 401 as "session expired" and clears local state, but doesn't silently renew.
- No endpoint to delete a `TeacherAssignment`/`StudentClassEnrollment` in bulk (only one at a time by id) - acceptable at current scale, not revisited since the brief didn't ask for bulk operations.
- **Windows-only note:** if this repository's path contains an `&` (as the default clone location does), `npm run <script>` fails via Windows' default `cmd.exe` script shell, which mis-parses the `&`. `frontend/.npmrc` already works around this by setting `script-shell` to `powershell.exe`; no action needed unless you delete or override that file. Not an issue on macOS/Linux or paths without special shell characters.

## Requirement coverage

Checked only where genuinely implemented and verified working (build passing, tests passing, or exercised live in a browser/Swagger during Phase 4 QA - see [Current implementation status](#current-implementation-status)).

**Admin**
- [x] Manage users (create / view / update / activate-deactivate / role change) - see [`UsersController`](backend/src/AssignmentManagement.Api/Controllers/UsersController.cs), `/admin/users`
- [x] Manage classes/courses (CRUD) - `/admin/classes`
- [x] Manage subjects (CRUD) - `/admin/subjects`
- [x] Assign teachers (to a class + subject) - `/admin/teacher-assignments`
- [x] Manage student enrollments (to a class) - `/admin/student-enrollments`
- [x] View all assignments system-wide - `/admin/assignments`
- [x] View all submissions system-wide - `/admin/submissions`, plus a per-assignment breakdown

**Teacher**
- [x] Create assignment (only for a class+subject they're assigned to teach; starts as Draft)
- [x] Update assignment (title/description/deadline/marks/late-policy; own only)
- [x] Delete assignment (own only; blocked once a student has submitted)
- [x] Assign class/course (set at creation)
- [x] Assign subject (set at creation)
- [x] Set deadline
- [x] Set maximum marks
- [x] Draft/publish workflow (one-way Draft → Published action)
- [x] View submissions (for own assignments only)
- [x] Marks (record and update, capped at the assignment's maximum, cannot be negative)
- [x] Feedback (free-text, shown to the student)
- [x] Submission status (`Submitted` / `Late` / `Reviewed`, auto-set to `Reviewed` on grading)

**Student**
- [x] View assignments (Published only, only for classes they're enrolled in)
- [x] View details (description, teacher, class, subject, max marks)
- [x] View deadline
- [x] Submit (enforces eligibility + Published status + deadline/late-submission rule server-side)
- [x] Update submission before deadline if allowed (immutable once the deadline passes, whether on-time or late)
- [x] View status
- [x] View marks
- [x] View feedback

**Technical**
- [x] Next.js (App Router, v16)
- [x] React (v19)
- [x] TypeScript (strict; `tsc --noEmit` passes with zero errors)
- [x] ASP.NET Core Web API (.NET 10)
- [x] C#
- [x] PostgreSQL (via EF Core / Npgsql)
- [x] JWT authentication
- [x] Role-based authorization (`[Authorize(Roles = ...)]` server-side, verified end-to-end by `AssignmentManagement.Api.Tests`)
- [x] Validation (DataAnnotations on request DTOs + business-rule validation in the service layer)
- [x] Error handling (`GlobalExceptionHandler` → consistent `ProblemDetails` responses; frontend surfaces API errors with retry, never a blank screen)
- [x] Logging (Serilog, structured, console sink; sensitive values never logged)
- [x] Swagger/OpenAPI (with JWT bearer "Authorize" support)
- [x] Unit tests (43 tests - see [How to run the automated tests](#how-to-run-the-automated-tests))

**Not implemented, and why**
- [ ] Frontend automated tests - no component/e2e test runner was added; see [Known issues](#known-issues--follow-ups-for-a-later-phase)
- [ ] Bulk delete for teacher-assignments/enrollments - only single-record delete exists; not requested by the brief
- [ ] Refresh tokens - a single fixed-expiration access token is used; see [Known issues](#known-issues--follow-ups-for-a-later-phase)
- [ ] Notifications/email/real-time updates/file uploads - explicitly out of scope per the brief (see [Current implementation status](#current-implementation-status))
