# Make My Marriage

Make My Marriage is a private, responsive wedding-management platform initially focused
on Telugu weddings. Read [PRD](docs/PRD.md), [system design](docs/SYSTEM_DESIGN.md),
[API design](docs/API_DESIGN.md), [database design](docs/DB_DESIGN.md),
[project status](docs/PROJECT_STATUS.md), and
[development progress](DEVELOPMENT_PROGRESS.md) before implementing a feature. Raise
significant conflicts or proposed architecture changes with the project owner. Keep
approved requirements intact until a change is explicitly approved.

## Stack and architecture

Use Node.js 24, pnpm workspaces and strict TypeScript. Web is a single Next.js App Router
app with Tailwind CSS, shadcn/ui, TanStack Query, native Fetch, React Hook Form and Zod.
Add Zustand only for demonstrated shared UI state. Keep role layouts in the web app
and enforce permissions on the API. Use approved Stitch designs for business screens.

The independently deployable NestJS API is an Express modular monolith using Mongoose,
class-validator, class-transformer, Pino and OpenAPI. Organize business features
by module with controllers, services, repositories, schemas, DTOs and policies where
needed. Controllers coordinate HTTP, services own use cases, and repositories own
queries and tenant scoping. Integrate modules through service contracts or explicit events.
Keep imports free of dependency cycles and never access another module's persistence directly.

Use MongoDB replica sets locally and Atlas when deployment is approved. Tigris is the
primary S3-compatible storage provider through an adapter. Reserve React Email and
Resend for notifications, QStash for future durable jobs, and Sentry for future
monitoring. The design targets separate Vercel projects for web and API. No cloud
provisioning is part of the scaffold.

## Conventions and security

- Use GitHub Flow with short-lived branches and Conventional Commits. Commit, push,
  deploy or provision only when authorized.
- Use kebab-case filenames and URL resources, camelCase JSON and document fields,
  snake_case collections, ObjectId identifiers and UTC instants. Store monetary
  amounts as integer paise and use explicit IANA time zones for schedules.
- Keep endpoints under `/api/v1`. Use lightweight `data` and optional `meta`
  envelopes, RFC 9457 errors and request IDs. Regenerate and verify OpenAPI types
  after changing contracts. Keep deployed Swagger disabled unless protected.
- Establish the authorized wedding context on the server. Scope tenant reads, writes,
  aggregates, bulk operations and jobs at the repository boundary. Validate that
  related resources belong to the same wedding. Global resources require explicit scope.
- Use distinct databases for local, test, preview and production. Keep migrations
  versioned and explicitly applied. Recheck indexes with query plans and tests.
- Follow the documented session, cookie, CSRF, Origin and access control policies.
  Enforce resource policies, reject untrusted filters, avoid existence leaks and never
  log tokens, request bodies, sensitive links or real wedding data.
- Version dependency changes through the single root lockfile. Prefer maintained
  components, review audit results and keep package dependencies scoped to their consumers.

## Planned feature boundaries

| Area       | Future modules                                                           |
| ---------- | ------------------------------------------------------------------------ |
| Identity   | Authentication, users, access control and wedding memberships            |
| Planning   | Weddings, ceremonies, templates, checklists and tasks, and dashboard     |
| Guests     | Guests, invitations, direct guest access and QR check-in                 |
| Suppliers  | Vendors, documents and photographers                                     |
| Media      | Media, albums and storage                                                |
| Operations | Notifications, jobs, subscriptions and recovery, audit logs and settings |

Use the approved documents to order work within each phase. Phase 2 is authentication
and authorization. Foundation workflows follow after approval, then media, notifications,
lifecycle and release verification. Design finance, paid subscriptions and streaming
separately. Review unresolved decisions before implementing their affected features.

## Project status and handoff

Read [project status](docs/PROJECT_STATUS.md) when starting or resuming work. Update
it in the same task whenever you change the project, including updates, fixes,
new features, and approved plan changes. Refresh the current state, next steps and
open decisions as applicable. Add a dated change log entry that records what was
created or changed, what was verified, any checks left to run, and what someone
needs to know to resume. Distinguish completed work from proposals and pending
approval. Keep credentials, tokens and real wedding data out of the file.

## Definition of done

Review the approved documents and keep changes within the approved scope. Test normal
flows and negative permission cases using Jest/Supertest, Vitest/Testing Library,
MSW or Playwright as applicable. Test tenant boundaries with at least two synthetic
weddings. Run relevant lint, formatting, type, test and build checks. Exercise real
dependencies for integration changes, check generated contracts and document any
unexecuted checks. Before finishing, update [project status](docs/PROJECT_STATUS.md)
and record detailed verification in [development progress](DEVELOPMENT_PROGRESS.md)
after each approved development task.
