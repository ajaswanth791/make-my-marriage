# High-level design | MMM-HLD-001
Version 1.0 · 13 December 2026 · Approved selections, untested design baseline

## 1. Scope and quality attributes
See [PRD](PRD.md). Design for portfolio capacity (1–3 weddings, 100–300 guests each, 30 concurrent users), isolated private data, low cost and incremental growth. Target ordinary warm-read p95 <400 ms, dashboard <800 ms, unexpected error rate <1%; LCP ≤2.5s, INP ≤200ms, CLS ≤0.1. These are engineering targets, not measured results. Backup targets RPO/RTO 24h proposed.

## 2. System context
```mermaid
flowchart LR
 M[Single Manager] --> MMM[Make My Marriage]
 C[Couple] --> MMM
 G[Registered and direct guests] --> MMM
 P[Assigned photographers] --> MMM
 MMM --> E[Resend email]
 MMM --> Q[QStash delivery]
 MMM -. future .-> GP[Google Places]
 MMM -. future .-> Y[YouTube live]
```

## 3. Containers and deployment
```mermaid
flowchart TD
 B[Browser] --> W[Next.js / Vercel web]
 W -->|same-origin API rewrite| A[NestJS / Vercel API]
 A --> D[(MongoDB Atlas)]
 A --> T[(Private Tigris buckets)]
 B <-->|authorized presigned transfers| T
 A --> Q[QStash]
 Q -->|signed callback| A
 CR[Vercel Cron] -->|authenticated invocation| A
 A --> R[Resend]
 R -->|signed webhook| A
 W --> S[Sentry]
 A --> S
 U[UptimeRobot] --> W
 U --> A
 CI[GitHub Actions] --> W
 CI --> A
```
One public GitHub pnpm workspace monorepo; no open-source license initially. Two Vercel projects, Mumbai preferred and nearby database region. Local/Test/Preview/Production; no production secrets/data in preview. Vercel Hobby personal noncommercial only; reevaluate before launch.

## 4. Technology stack and module boundaries
Frontend: Next.js App Router, TypeScript, Tailwind, shadcn/ui, TanStack Query, Zustand only for shared UI state, React Hook Form + Zod, native Fetch wrapper, light/dark. Single app with public/admin/wedding/photographer layouts. No privileged database access from web. Backend: NestJS Express, Mongoose, feature-based controller/service/repository/policy layers, class-validator/class-transformer, Pino, Swagger. Modules: identity, access, wedding context, weddings, ceremonies, templates, tasks, guests, invitations, check-in, dashboard, vendors, finance (deferred detail), documents, media, albums, photographers, storage, notifications, jobs, subscriptions, recovery tickets, audit, settings and reports.

```mermaid
flowchart TD
 C[Controllers] --> G[Guards and policies]
 C --> S[Feature services]
 S --> P[Repositories]
 P --> DB[(MongoDB)]
 S --> I[Infrastructure adapters]
 I --> EXT[Storage / Email / Queue]
 S --> O[Durable job / outbox records]
 S -. noncritical .-> E[Internal EventEmitter]
```
Diagram describes dependencies, not framework invocation order: guards run before controllers, DTO validation before service. No direct cross-module persistence access; service contracts or explicit events. Critical effects persist jobs atomically with business writes where needed. Noncritical in-process events are best effort.

## 5. Data and isolation
Shared Atlas database and collections with weddingId for tenant-owned records; global users, auth state, templates/plans and settings. ObjectId identifiers, snake_case collections, camelCase fields, UTC instants, Asia/Kolkata default wedding timezone; date-only values represented separately. Integer paise. Hybrid embedding/referencing, immutable template snapshots plus version. Explicit wedding context from authorized URL, not client-supplied body or fixed JWT tenant. Every tenant query, update, aggregation and bulk operation scoped, including background jobs. See [database design](DB_DESIGN.md).

## 6. Auth and security
JWT 15 min and opaque rotating refresh 7 days in host-only Secure HttpOnly SameSite=Lax cookies; refresh scoped to auth path proposed. Single active registered session with MongoDB validation. Argon2id, session-bound CSRF and exact Origin checks, static RBAC plus resource policies. One secure manager provisioning, MFA optional but recommended before real users; sensitive operations reauthenticate or MFA. Direct access grant: 256-bit opaque token stored hashed, reusable until revoked/expired; restricted 24h session capped by grant expiry. Only invitation, permitted schedule and future livestream.

## 7. APIs and client
REST `/api/v1`, plural kebab-case paths and camelCase JSON; GET ordinary reads, QUERY structured searches only after compatibility verification, POST read-only search fallback. Lightweight data/meta, RFC 9457 errors, stable codes, request ID. Offset lists / cursor gallery; critical idempotency keys. OpenAPI generated frontend types; protected deployed Swagger. TanStack Query tenant/identity-specific keys, no private shared CDN caching, clear on logout, coordinated refresh and safe retry once. See [API](API_DESIGN.md).

## 8. Media pipeline
```mermaid
sequenceDiagram
 participant B as Browser
 participant A as API
 participant D as MongoDB
 participant T as Tigris
 participant Q as QStash
 B->>A: Initiate authorized upload
 A->>D: Reserve wedding and platform quota
 A-->>B: Upload ID and presigned URL
 B->>T: PUT pending object
 B->>A: Complete upload
 A->>T: Verify object metadata
 A->>D: Persist validation job
 A->>Q: Publish job (recoverable dispatch)
 Q->>A: Signed execution request
 A->>T: Validate, generate and finalize immutable media
 A->>D: Commit actual usage and READY status
```
Private media/documents/exports buckets with distinct environment credentials. Common S3-compatible adapter; Tigris primary, alternatives not implemented. Original + WebP preview/thumbnail; Sharp bounded jobs; direct browser delivery; no additional CDN. Five concurrent uploads, atomic quotas (1 GB wedding default, 4 GB portfolio cap). Pending keys separated from final keys to prevent stale upload URLs overwriting published media. Manager/couple originals; guest optimized permitted sharing; personal albums references only.

## 9. Lifecycle and automation
Wedding planning read-only on completion, except authorized media, payments, moderation, renewal/export. Default photographer delivery closes day 60; media expiry day 90; reminders days 60/76; recovery until day 120 absent holds. Active recovery ticket pauses deletion with 15-day review window. Individual photo recovery 7 days. Standard storage; archive tiers later. Subscription checks at request time; scheduled jobs reconcile rather than grant access. QStash for asynchronous jobs/ceremony schedules, Vercel Cron daily maintenance, MongoDB persistent jobs and leases; provider retry + business state, idempotent effects. No permanent serverless worker or in-memory cron.

## 10. Notifications and integrations
Resend + React Email, in-app MongoDB notifications, manual WhatsApp. Poll 60s active tabs, immediate refetch on focus/panel; SSE later. English/Telugu notifications, 90-day retention, fixed policies, no open/click tracking. Batched album notifications; signed webhooks; reserve critical email allowance. Manual vendors initially; Google Places mock until billing acceptable. YouTube later; external link forwarding caveat. No vendor accounts.

## 11. Scalability and observability
Stateless horizontal Vercel scaling; reuse warm NestJS app and small Mongo pools (proposed max 5); compound indexes, projections, lean reads, batch queries, on-demand dashboard aggregations. Gallery 30/page, lazy thumbnails, optimized previews. Upstash Redis only for measured bottlenecks; dedicated processing worker when function limits require. Pino JSON and separate audit history 365 days configurable. Sentry web/API with PII redaction, no replay; UptimeRobot, provider metrics, request/job correlation; OpenTelemetry later.

## 12. Cost and recovery
Local Docker Compose Mongo replica set + storage emulator + Mailpit, apps on host. Free personal portfolio target; provider allowances and terms must be verified. Daily encrypted independent database backups, monthly restore tests; Backblaze B2 candidate, not selected as primary. Independent media backup before real weddings. See deployment and operations. No guaranteed zero-cost commercial operation.

## 13. Evolution and risk
Optimize monolith before selective extraction; Redis, SSE, video/ZIP worker, commercial hosting, other traditions and celebrations later. No AWS EC2, Kubernetes, Kafka or RabbitMQ initially. Provider compatibility, network isolation, malware scanning, admin MFA and recovery remain release gates.
