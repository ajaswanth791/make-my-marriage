# Make My Marriage

A pnpm workspace with a Next.js web app and a NestJS API. The web app includes
the responsive [public home page](design/README.md#public-home-page). Approved
requirements and architecture live in [docs](docs). Milestones and verification
are recorded in [development progress](DEVELOPMENT_PROGRESS.md).
For the current state, recent changes, and next steps, start with
[project status](docs/PROJECT_STATUS.md).

## Run locally

To review just the public home page, use Node.js 24 and run the web app from
the repository root after installing the locked dependencies.

```bash
pnpm --filter @mmm/web dev --port 3002
```

Open [http://127.0.0.1:3002](http://127.0.0.1:3002). The home page uses local
assets and sample data and can run without the API, MongoDB or Mailpit.

### Set up local manager sign-in

Start the full scaffold below. In a second terminal, apply the auth migration
and create one manager in the configured local MongoDB database. Use an email
you choose and a password of 12–128 characters. The Bash prompt hides the
password and sends it through standard input.

```bash
pnpm --filter @mmm/api auth:migrate
IFS= read -r -s -p 'Manager password: ' mmm_manager_password
printf '\n'
printf '%s\n' "$mmm_manager_password" | pnpm --filter @mmm/api auth:create-manager manager@example.test
unset mmm_manager_password
```

Open [the sign-in page](http://127.0.0.1:3000/login). Account provisioning rejects
a second manager. Password recovery is planned as the next authentication slice.
Use the loopback URL shown here or configure the exact preview origin using
`AUTH_WEB_ORIGINS`. Production requires an HTTPS origin and a private
`AUTH_SIGNING_KEY` of 32 bytes encoded as hex.

### Run the full scaffold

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
| Web app             | http://127.0.0.1:3000                             |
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
Browser tests use `MONGODB_TEST_URI` when supplied, or a separate local database
created for each run. Manager sign-in fixtures run only against the generated
local database. Do not point tests at preview or production.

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
