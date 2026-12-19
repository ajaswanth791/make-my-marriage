# API design reference | Draft contracts
Base `/api/v1`. JSON camelCase; plural kebab-case resources; ObjectId strings; integer paise. GET safe reads; QUERY optional advanced search after end-to-end verification, fallback POST `/search` read-only. POST create/action, PATCH partial update, DELETE controlled deletion. All wedding routes use `/weddings/:weddingId` prefix unless indicated. Cookie auth, CSRF on state-changing browser operations, exact Origin validation. Direct guest and service callbacks separately authenticated.

## Contract conventions
Success `{ "data": {...} }`; offset list `{ "data": [], "meta": { "page":1,"limit":20,"total":0,"totalPages":0,"hasNext":false } }`; cursor meta `{ "nextCursor":null,"hasNext":false }`. 204 no body. Errors `application/problem+json` RFC 9457 with type, title, status, detail, code, requestId, optional field errors; no private existence leakage. 400 malformed, 401 invalid session, 403 forbidden, 404 hidden/missing, 409 conflict, 422 business validation, 429 rate limit, 503 temporary dependency failure. X-Request-ID returned; Retry-After where appropriate. 201 resource creation, 202 accepted async, 200 successful read/update. Idempotency-Key scoped actor/tenant/operation; same payload reuses result, changed payload conflicts. Use conditional revisions on conflicting updates where needed.

| Method | Path (relative to base) | Actor / behavior |
|---|---|---|
| POST | /auth/login, /auth/refresh, /auth/logout | session lifecycle; login/refresh CSRF protections |
| POST | /auth/register, /auth/verify-email, /auth/forgot-password, /auth/reset-password | eligible account only, no admin registration |
| POST | /auth/change-password | recent verification as required |
| GET/PATCH | /users/me | own profile |
| GET/POST | /weddings | list authorized; create manager only |
| GET/PATCH/DELETE | /weddings/:weddingId | scoped read; manager update/delete |
| POST | /weddings/:weddingId/complete, /archive, /reopen | manager; reopen rules pending |
| GET | /weddings/:weddingId/dashboard, /members | scoped projection; manager detail |
| GET/POST | /weddings/:weddingId/ceremonies, /tasks | permitted reads; manager writes |
| PATCH/DELETE | /weddings/:weddingId/ceremonies/:id, /tasks/:id | manager lifecycle-aware |
| POST | /weddings/:weddingId/checklists/apply-template | manager; snapshot copy |
| GET/POST | /weddings/:weddingId/guests | manager; guest self endpoint separately |
| GET/PATCH/DELETE | /weddings/:weddingId/guests/:id | manager or narrowly scoped self read/update |
| POST | /weddings/:weddingId/guests/import | manager, bounded batch |
| GET/POST | /weddings/:weddingId/invitations | manager |
| POST | /weddings/:weddingId/invitations/:id/revoke | manager |
| POST | /invitations/accept | identity verified and grant valid |
| PATCH | /weddings/:weddingId/guests/me/rsvp | registered guest own response |
| GET/POST | /weddings/:weddingId/check-ins | manager; atomic duplicate prevention |
| GET/POST | /weddings/:weddingId/access-grants | manager |
| PATCH/POST | /weddings/:weddingId/access-grants/:id, /:id/revoke | manager expiry/revocation |
| POST | /guest-access/exchange | token to restricted cookie |
| GET | /guest-access/invitation, /ceremonies, /livestream | limited grant; stream deferred |
| GET/POST | /weddings/:weddingId/albums | permitted list; manager official creation |
| GET | /weddings/:weddingId/albums/:albumId/media | cursor, authorized media only |
| POST | /weddings/:weddingId/media/uploads/initiate, /batch | manager or assigned photographer |
| POST | /weddings/:weddingId/media/uploads/:id/parts, /complete, /abort | authorized upload; multipart proposal |
| GET | /weddings/:weddingId/media/:id | authorized metadata |
| POST | /weddings/:weddingId/media/:id/download-url | variant-specific permissions |
| POST | /weddings/:weddingId/media/:id/hide, /report | manager hide; authorized report |
| DELETE | /weddings/:weddingId/media/:id | manager, 7-day recovery |
| POST | /weddings/:weddingId/albums/:id/exports | manager; large exports deferred |
| GET/POST | /weddings/:weddingId/personal-albums | own private references |
| POST/DELETE | /weddings/:weddingId/personal-albums/:id/items/:mediaId | owner; current media permission |
| GET/POST | /weddings/:weddingId/vendors | manager; manual entry |
| PATCH/DELETE | /weddings/:weddingId/vendors/:id | manager |
| GET | /notifications, /notifications/unread-count | recipient and current access |
| PATCH/POST | /notifications/:id/read, /notifications/mark-all-read | recipient only |
| POST | /webhooks/resend | verified signature, raw body |
| GET | /internal/cron/daily-maintenance | CRON_SECRET; service-only |
| POST | /internal/jobs/dispatch, /internal/jobs/execute | authenticated service / signed QStash |
| GET | /health/live, /health/ready | minimal public status |

Paths grouped for compactness, not executable OpenAPI. Detailed DTOs and remaining operations authored during module LLD. Finance and paid plans deferred. Swagger protected or local only. OpenAPI generated by NestJS becomes authoritative after implementation; generated frontend types checked in CI.

## Representative request designs
Login: email/password; success sets cookies, data contains permitted profile, never tokens. Upload initiation: albumId, fileName, contentType, sizeBytes, checksum if supported; response uploadId, short-lived URL, required headers, expiry; completion receives uploadId and multipart manifest if relevant, returns 202 while validation pending. Download-url receives variant (ORIGINAL/PREVIEW/THUMBNAIL), returns short-lived URL only after authorization. Guest access exchange receives opaque token, sets restricted cookie, no private guest data. Avoid token-bearing URLs in logs and referrers.

## Limits (proposed defaults)
20 admin page / max 100; 30 gallery page / max 100; batch 20 / max 50. Login 5 failures/account and 15/IP per 15 min; reset 3/account/hour; registration 5/IP/hour; guest exchange 10/IP/min; normal authenticated 120/user/min; vendor search 10/manager/min. MongoDB-backed atomic rate limits, Redis later. Tune for shared wedding Wi-Fi. Query/filter allowlists and bounded nesting, no raw Mongo operators.
