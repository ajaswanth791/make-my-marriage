# Development progress

## Phase 1 · Project scaffold

The four approved design files in `docs/` are the project baseline. Phase 1
establishes the monorepo, web shell, health API, MongoDB and Mailpit configuration,
generated contracts, CI, local workflow and persistent project instructions.

## Decisions and open items

- The system design calls for a local storage emulator. Phase 1 uses the requested
  MongoDB and Mailpit services plus an object-storage interface. Introduce the emulator
  with the first storage integration, before developing direct uploads.
- Atlas, Tigris, Resend, QStash, Vercel and Sentry remain planned boundaries.
  Phase 1 requires no cloud account and sends no email.
- The approved documents leave the engagement model, QR check-in granularity,
  wedding reopening, membership cardinality and several provider/security release
  gates open. Resolve each before its affected module.
- Next.js uses Webpack for dev and production builds because Turbopack could not open
  its worker socket in the local execution environment.
- English and Telugu are initial scaffold dictionaries. Approve business-screen
  translations and Stitch layouts separately.

## Public shell copy

The English brand remains Make My Marriage. The Telugu language option now uses
the brand name in Telugu script, `మేక్ మై మ్యారేజ్`, with a short description in
each language. This is public scaffold copy; business-screen translations remain
subject to separate approval.

## Verification

| Check                                    | Local result                                                                                                       |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Dependency install and one root lockfile | Passed. Reinstalled in the Desktop checkout with a frozen lockfile.                                                |
| Formatting and lint                      | Passed.                                                                                                            |
| Strict TypeScript and production builds  | Passed for both applications.                                                                                      |
| OpenAPI snapshot and generated types     | Passed the regeneration drift check.                                                                               |
| Web tests                                | Passed 2 Vitest tests for language and theme.                                                                      |
| API tests                                | Passed 4 Jest/Supertest cases for liveness, readiness, dependency failure and URI versioning.                      |
| MongoDB and Mailpit                      | Passed. The local replica set elected a writable primary and Mailpit reported healthy.                             |
| Browser integration                      | Passed 1 Playwright smoke test using local Chrome and real MongoDB through the Next.js rewrite.                    |
| Default development startup              | Passed. The web shell, API liveness and readiness, proxied readiness and local Swagger JSON all returned HTTP 200. |
| Secret scan and dependency audit         | Gitleaks found no secrets. The npm audit reported no high or critical findings.                                    |
| GitHub-hosted CI and Vercel deployments  | Not checked locally. The scaffold branch was pushed; nothing was deployed.                                         |

The npm audit reported eight moderate findings across Jest's development-only
`glob` and `minimatch` dependency paths. The reported fixes include versions
outside the parent dependencies' supported ranges. Track compatible upstream
updates. ESLint 9 stays scoped to the web app for compatibility with Next.js's
lint plugins. The API uses ESLint 10.

## Next approved phase

After owner approval, refine the authentication and authorization design and build
manager provisioning, account and session persistence, cookie/CSRF protections and
tenant policies with negative access tests. No Phase 2 code has been started.
