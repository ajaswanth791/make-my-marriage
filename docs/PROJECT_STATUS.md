# Make My Marriage · Project status

Last updated: 21 December 2026

Use this file to catch up after an interruption or hand the project to someone
else. Make My Marriage is a private wedding management platform initially
focused on Telugu weddings. The [PRD](PRD.md), [system design](SYSTEM_DESIGN.md),
[API design](API_DESIGN.md), and [database design](DB_DESIGN.md) define the
approved scope. [Development progress](../DEVELOPMENT_PROGRESS.md) preserves
the detailed milestone and verification notes.

## Current state

| Area | Status | Where to look |
| --- | --- | --- |
| Project scaffold | Built. Next.js web app, NestJS health API, MongoDB replica set and Mailpit in Compose, generated API types, and CI configured for `main` and `development`. | [Local setup](../README.md#run-locally) |
| Public home page | Built and reviewed locally. Responsive Stitch layout, English and Telugu copy, light and dark themes, midnight footer, and sample manager and guest views. The QR photo panel is a concept preview. | [Home page design notes](../design/README.md#public-home-page) |
| Phase 2 · Manager sign-in | Built and verified locally. Bilingual login, one-time manager setup, protected manager page, refresh, sign-out, and replacement of an older session. | [Manager setup](../README.md#set-up-local-manager-sign-in) and [milestone notes](../DEVELOPMENT_PROGRESS.md#phase-2--authentication-and-authorization-plan) |
| Password recovery and wedding permissions | Planned. Account recovery, invitation-based account setup, and wedding membership checks are pending. The full manager dashboard and wedding planning workflows follow those foundations. | [Next development](#next-development) |

The home page and sign-in changes are on `codex/public-homepage`. Unit tests,
quality checks, and all three browser tests pass against the dedicated Atlas
test database. GitHub CI and deployment for this work are pending. Share this
file together with the branch when handing off the work.

## Resume locally

- For the public home page, run `pnpm --filter @mmm/web dev --port 3002` from the
  repository root and open [the local preview](http://127.0.0.1:3002/).
- For the sign-in flow, follow the [full scaffold setup](../README.md#run-the-full-scaffold)
  and [manager provisioning steps](../README.md#set-up-local-manager-sign-in).
  The auth migration was applied in the previous local environment. Run it in
  a fresh local database before provisioning the manager. Previous verification
  used a synthetic account in an isolated test database.
- The current checkout has a private, ignored API environment file for the Atlas
  development database. Atlas readiness and manager sessions were verified with
  isolated test data. A manager account for the Atlas development database still
  needs its own auth migration and one-time provisioning.
- Before changing application code, check `git status --short --branch` and read
  the relevant design and verification notes. Local processes and databases
  should be checked again after restarting the system.

## Next development

1. **Manager password recovery.** Use Mailpit for local delivery. Verify that a
   reset link expires, works once, and ends the existing session after a successful
   password change. Keep account existence out of the public response.
2. **Account invitations and wedding membership.** Add invitation-based account
   setup and enforce wedding access on the API. Use two synthetic weddings to
   verify that one wedding's members cannot access another wedding's data.
3. **First planning workflow.** Build the manager flow to create a wedding and
   add ceremonies after the permission foundation is verified.

## Open decisions

- QR check-in is part of the approved PRD. QR photo discovery is a public preview.
  Guest photo access and any selfie matching need a separate scope and privacy decision.
- Confirm the engagement model, QR check-in granularity, wedding reopening rules,
  and membership cardinality before implementing the affected features.
- Before a public release, verify manager MFA and trusted proxy settings for
  per-IP sign-in limits. Follow the release gates in the system design.

## Change log

Newest entries first. Use the date of the change when known. Use phase names
for historical milestones with no recorded date.

| Date or milestone | Created or updated | Verification and follow-up |
| --- | --- | --- |
| 22 December 2026 | Allowed browser fixtures to use the dedicated Atlas test database without removing unrelated collections. | All 3 Playwright tests, 10 API tests, 3 web tests, quality checks, and builds passed. The existing `test` collection remained after fixture cleanup. Dependency audit found no high or critical findings. GitHub CI is pending. |
| 21 December 2026 | Added manager auth unit tests and isolated browser test configuration. | 10 API and 3 web tests, formatting, lint, types, contracts, and builds passed. Atlas ping passed; browser auth tests need a separate test database account or local replica set. |
| 21 December 2026 | Configured the local API to use a separate MongoDB Atlas development database. | Authenticated connection, API readiness, isolated database reads and writes, and the manager session flow passed. Removed the test fixtures. |
| 21 December 2026 | Created this handoff file and updated the repository instructions to require an entry for every project change. | Backfilled the scaffold, home page, and sign-in milestones from the existing progress notes. |
| Phase 2 · Manager sign-in | Added manager provisioning, auth indexes, sign-in and session endpoints, Stitch-based login, and a protected manager page. Regenerated the API contracts. | Local builds, lint, type checks, contract checks, and automated tests passed. Chrome and the MongoDB replica set verified sign-out, refresh, session replacement, and rejected requests. Recovery is next. |
| Public home page | Built the responsive Stitch home page, aligned colors and sections, added the midnight footer and bilingual product previews, and enabled CI for `development` pushes. | Verified on desktop and phone widths in Chrome. The QR photo panel uses sample copy and performs no scanning or matching. |
| Phase 1 · Scaffold | Created the web and API foundation, local Compose services, generated contracts, CI, and local run instructions. | Verified health through the web proxy and tested the MongoDB replica set and Mailpit locally. See the detailed verification history. |

When updating this file, refresh the current state and next step, then add a
dated entry with what changed, what was verified, and any blocker or decision
needed for the next person. Link to specific implementation or test notes when
they help someone resume. Keep credentials, tokens and real wedding data out
of this file.
