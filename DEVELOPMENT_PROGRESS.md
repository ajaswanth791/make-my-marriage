# Development progress

For the current state, recent changes, and next steps, see
[project status](docs/PROJECT_STATUS.md). This file keeps the detailed
milestone and verification history.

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

## Public home page · first development slice

See the [home page implementation notes](design/README.md#public-home-page)
for the current layout, visual style, translations and preview behavior.

The scaffold shell has been expanded into a responsive public home page using the
approved Stitch home page as the visual reference. It includes the hero, planning
and invitation overview, guest and photographer feature cards, Telugu tradition
section, process steps and closing section. The English and Telugu switch and
light/dark theme remain available. Public copy follows the PRD's individual RSVP,
restricted direct invitation and private gallery rules. The page uses the Stitch
image assets; no private wedding data is present. The new Telugu home page copy should be
reviewed by the owner before treating it as final business-screen translation.

CI now runs on pushes to `development` as well as `main`. This work is on the
`codex/public-homepage` branch. No deployment was performed.

Local verification for this slice: web lint, typecheck, three Vitest tests and
the production build passed. Chrome checks at 1440 px and 390 px showed no
horizontal overflow; mobile navigation, Telugu switching and tradition image
loading worked. The first build attempt failed in the restricted sandbox while
Next.js read TypeScript configuration; the build passed with process permissions.
GitHub-hosted CI was not run for this branch.

The footer now follows the Stitch desktop and mobile designs. Both use the
midnight background. Desktop includes the monogram and section links, while
mobile centers the wordmark and subtitle. Footer text follows the selected language.
Formatting, web lint, tests and production build passed. Chrome checks at 1440,
768 and 390 px verified the layout, desktop anchor links and Telugu mobile copy.

The Stitch home page comparison restored the charcoal headings, alternating
surface colors, burgundy closing section, and sample manager and guest views.
The QR photo discovery concept is presented as a public preview that uses no
guest data. The PRD still specifies QR for check-in and limits photo access to
authorized guests. Selfie matching needs a separate scope and privacy decision.
Formatting, lint, three web tests and the production build passed. Chrome
verified image loading and the QR preview at 1280, 390 and 320 px, including
Telugu on mobile and dark appearance at 320 px.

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

## Phase 2 · Authentication and authorization plan

### First milestone: manager sign-in

The home page opens the Stitch-based bilingual sign-in screen. The first
manager is provisioned by a terminal command after applying the versioned
auth index migration. The API supports sign-in, refresh, sign-out and
`GET /api/v1/users/me`. It applies Argon2id password hashing, a 15-minute
access cookie, refresh rotation within the seven-day session lifetime,
single-session replacement, exact browser Origin checks, session-bound CSRF on
refresh and sign-out, and MongoDB login counters. The manager page displays a
profile only after the API confirms the active session.

Local HTTP cookies are limited to loopback origins. Production requires HTTPS
origins and an explicit signing key. Before deployment, verify trusted proxy
configuration for per-IP login limits through the production rewrite. Local
limits use the API's observed IP, which can be shared by users behind a proxy.

Local verification passed for lint, formatting, TypeScript, API and web
builds, OpenAPI drift, and the API and web test suites. Playwright used
Chrome and a dedicated MongoDB replica set database to verify anonymous
access rejection, invalid credentials, Origin and CSRF enforcement, refresh,
sign-out and replacement of the first of two browser sessions. The desktop
and Telugu phone sign-in screens were checked against the production build.
The migration was applied locally. Manager account creation was tested with
synthetic credentials in the isolated test database.

### Atlas development connection

On 21 December 2026, the local API was configured to use a separate Atlas
development database through its ignored environment file. The authenticated
ping, API readiness endpoint, and an isolated insert, read, update, and delete
check passed. A separate Atlas auth database verified manager provisioning,
sign-in, session replacement, refresh rotation, and sign-out. The temporary
collections were removed. The development database still needs its auth migration
and a manager account before interactive sign-in.

### Authentication test review · 21 December 2026

Added Jest coverage for invalid credentials, account attempt limits, session-bound
access verification, malformed tokens, refresh rotation, and invalid refresh or
sign-out credentials. The API suite now passes 10 tests; the web suite passes 3.
Formatting, lint, TypeScript, OpenAPI drift, and both production builds passed.
The Atlas development URI passed an authenticated read-only ping.

The browser suite remains unverified in this review. The Atlas account can access
the development database but returned authorization error 8000 when creating an
index in a uniquely named test database. The Playwright browser bundle was also
absent locally; Chrome is installed and can be selected with
`PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/google-chrome`. The Playwright
configuration now accepts a dedicated `MONGODB_TEST_URI` with a generated
`make_my_marriage_e2e_` database name, and uses a separate Next.js output
directory so an existing preview can continue running. Rerun the browser suite
with a test database account or a local replica set before committing this work.

### Atlas browser verification · 22 December 2026

Atlas access resumed after the IP allowlist update. The existing `TestDatabase`
passed an index, write, read, and cleanup probe. The Atlas account still could
not create a separately named database, so the browser fixture was extended to
accept an explicitly selected dedicated test database. It refuses to run if
auth collections are already present and removes only collections it creates.
All three Playwright tests passed against `TestDatabase` with installed Chrome.
A post-run check showed that the existing `test` collection remained and the
fixture collections were gone.
The 10 API unit tests, 3 web tests, formatting, lint, type checks, OpenAPI
contract check, and production builds passed. The dependency audit found six
moderate findings and no high or critical findings. GitHub-hosted CI is pending.

### Follow-up milestones

Add account recovery using local Mailpit, then invitation-based account setup
and wedding membership policies. Test access boundaries with two synthetic
weddings before building the first planning workflow. Manager MFA and the
release gates remain tracked in the system design. The QR photo concept is
outside this phase.
