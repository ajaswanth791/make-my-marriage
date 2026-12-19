# Make My Marriage

A pnpm Workspace with a Next.js web app and a NestJS API. Phase 1 contains the
development shell and infrastructure. Approved requirements and design live in
[docs](docs), and verification is recorded in [development progress](DEVELOPMENT_PROGRESS.md).

## Run locally

Use Node.js 24, Corepack and a running Docker daemon with Compose v2. From the
repository root, enable the pnpm shim if needed and install the locked dependencies.

```bash
corepack enable pnpm
pnpm install --frozen-lockfile
pnpm infra:up
pnpm dev
```

If Docker Desktop is selected and stopped while the system Docker daemon is
available, run infrastructure commands as `DOCKER_CONTEXT=default pnpm infra:up`
and `DOCKER_CONTEXT=default pnpm infra:down`. The Compose MongoDB and Mailpit
ports are loopback-only. The replica set initializer waits for a primary.
`pnpm infra:down` stops containers while retaining the MongoDB volume.

| Service             | Local address                                     |
| ------------------- | ------------------------------------------------- |
| Web shell           | http://127.0.0.1:3000                             |
| API liveness        | http://127.0.0.1:3001/api/v1/health/live          |
| API readiness       | http://127.0.0.1:3001/api/v1/health/ready         |
| Web proxy readiness | http://127.0.0.1:3000/api/v1/health/ready         |
| Development Swagger | http://127.0.0.1:3001/api/docs                    |
| Mailpit             | http://127.0.0.1:8025 with SMTP on 127.0.0.1:1025 |

Defaults suit the local Compose setup. Override the API via `apps/api/.env` and
the web app via `apps/web/.env.local`, using their respective `.env.example`
files. Set server-only `API_ORIGIN` to the API project's HTTP(S) origin in every
Vercel environment. The API requires a managed environment's `MONGODB_URI`
in production mode. Keep separate databases for local, test, preview and production.
E2E uses `MONGODB_TEST_URI` when supplied, or the local `make_my_marriage_test`
database. Do not point it at preview or production.

## Checks

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm format:check
pnpm contracts:check
pnpm exec playwright install chromium
pnpm test:e2e
```

Run `pnpm format` to apply formatting and `pnpm contracts:generate` after
changing API DTOs or routes. `pnpm test` exercises mock-backed HTTP behavior
and the web shell. The Playwright smoke test uses the actual MongoDB replica set
and Next.js rewrite. It starts its own host servers on ports 3100 and 3101.

## Workspace

- `apps/web` holds the App Router shell, role layout boundaries, design tokens,
  localization, theme and Query providers, and typed fetch client.
- `apps/api` holds the NestJS entry point, environment validation, Mongoose
  connectivity, HTTP conventions and health module.
- `packages/api-contracts` contains the Nest-generated OpenAPI snapshot and
  generated TypeScript declarations. `packages/config` shares ESLint configuration.
  `packages/shared` and `packages/email-templates` establish future package boundaries.
- `design`, `scripts` and `tests` hold Stitch notes, migration and seed guidance,
  the replica initializer, and integration and performance test entry points.
- `.github` configures validation, dependency checks and secret scanning.
  `.vscode` configures workspace tooling and recommended extensions.

For future hosting, configure independent Vercel projects rooted at `apps/web`
and `apps/api` and supply environment-specific Atlas connection details on the
API side. Keep Swagger local, and follow [system design](docs/SYSTEM_DESIGN.md)
before enabling external infrastructure. No cloud resources are required locally.
