# Database reference | Draft logical model
MongoDB Atlas / Mongoose. Collection names snake_case, fields camelCase. ObjectId identifiers serialized as strings; UTC instants, explicit local date and IANA timezone for schedules. Amounts integer paise, bytes integer. All documents have createdAt/updatedAt where applicable. Tenant collections require immutable weddingId; global collections do not. Indexes below are proposed, verify against query plans and migrations. Unique constraints include tenant scope unless globally unique by definition.

| Collection | Scope | Key fields and relationships | Proposed indexes |
|---|---|---|---|
| users | Global | emailNormalized, passwordHash, platformRole, status, emailVerifiedAt, activeSessionId | unique emailNormalized; partial unique manager role |
| auth_sessions | Global | userId, status, expiresAt, revokedAt, authTime | userId/status; TTL expiresAt after retention |
| auth_tokens | Global | sessionId/userId, tokenHash, purpose, expiresAt, consumedAt, familyId | unique tokenHash; TTL expiry with replay retention |
| wedding_memberships | Tenant | userId, role, status, assignment | unique weddingId/userId (one role proposed) |
| direct_access_grants | Tenant | guestId, tokenHash, permissions, expiresAt, revokedAt | unique tokenHash; weddingId/guestId |
| direct_guest_sessions | Tenant | grantId, sessionHash, expiresAt | unique sessionHash; TTL expiry |
| weddings | Global root | couple details, name, tradition, timezone, dates, status, completedAt, linkedCelebrationId | status/date; _id is tenant identity |
| ceremonies | Tenant | name, startsAt, endsAt, venue, templateRef | weddingId/startsAt/_id |
| wedding_templates | Global | tradition, version, snapshot, status | templateKey/version unique |
| checklist_templates | Global | tradition, version, task definitions | templateKey/version unique |
| tasks | Tenant | ceremonyId, title, priority, dueAt, status, sourceVersion | weddingId/status/dueAt |
| guests | Tenant | optional userId, name, contact, familySide, rsvpStatus | weddingId/name; partial unique weddingId/userId if one guest per user |
| invitations | Tenant | guestId, template snapshot, status, tokenHash, expiresAt | weddingId/guestId; tokenHash unique when present |
| ceremony_guests | Tenant | ceremonyId, guestId, status | unique weddingId/ceremonyId/guestId; weddingId/guestId |
| check_ins | Tenant | guestId, ceremonyId optional, checkedInAt, actorId | unique weddingId/guestId or ceremony scope after O-04 |
| invitation_templates | Global | locale, version, template data | templateKey/locale/version |
| albums | Tenant | name, kind, ownerUserId optional, status | weddingId/kind/createdAt/_id |
| media | Tenant | albumId, uploaderId, status, visibility, object keys, bytes, contentType, deletedAt | weddingId/albumId/status/createdAt/_id |
| album_access | Tenant | albumId, userId or role, permission | weddingId/albumId/userId or role |
| personal_album_items | Tenant | albumId, mediaId, ownerUserId | unique weddingId/albumId/mediaId |
| media_reports | Tenant | mediaId, reporterId, reason, status | weddingId/status/createdAt |
| media_uploads | Tenant | mediaId, pendingKey, expectedBytes, reservedBytes, expiresAt, multipartId, status | weddingId/status/expiresAt; unique pendingKey |
| budgets | Tenant | ceremonyId, familySide, amountPaise | weddingId/ceremonyId/familySide |
| expenses | Tenant | budgetId, vendorId, amountPaise, status | weddingId/status/createdAt |
| payments | Tenant | expenseId, amountPaise, paidAt | weddingId/expenseId |
| vendor_records | Tenant | name, contacts, placeId optional, notes, bookingStatus | weddingId/name |
| documents | Tenant | vendorId optional, objectKey, bytes, status | weddingId/vendorId |
| subscription_plans | Global | version, quotaBytes, retentionDays, status | planKey/version |
| wedding_subscriptions | Tenant | plan snapshot, startsAt, expiresAt, recoveryUntil, status | weddingId/status; status/expiresAt |
| storage_usage | Tenant + separate platform singleton | usedBytes, reservedBytes, quotaBytes, category totals | unique weddingId; platform singleton separately keyed |
| recovery_tickets | Tenant | subscriptionId, status, reviewDueAt, hold, reason | weddingId/status; status/reviewDueAt |
| notifications | Tenant or explicit global | userId, templateKey, params, resourceId, readAt, expiresAt | userId/weddingId/readAt/createdAt; TTL expiresAt |
| notification_deliveries | Tenant or explicit global | recipient reference, status, providerMessageId, idempotencyKey, timestamps | unique idempotencyKey; providerMessageId |
| jobs | Tenant or explicit global | type, payload IDs, status, priority, runAt, attempts, lockToken, lockedUntil | status/runAt/priority; unique scoped idempotencyKey |
| audit_logs | Tenant or explicit global | actorId, action, resourceId, outcome, sanitized changes, requestId | weddingId/createdAt; actorId/createdAt |
| platform_settings | Global | settings key, value, revision | unique key |
| idempotency_records | Tenant or explicit global | actor, operation, key, requestHash, result reference, expiresAt | unique actor/scope/operation/key; TTL after safe replay window |
| schema_migrations | Global | migrationId, checksum, appliedAt | unique migrationId |

Additional collections beyond the earlier conceptual inventory are proposed to support confirmed policies; final names/indexes require LLD approval. Finance fields are placeholders, not approved contracts.

```mermaid
erDiagram
 USERS ||--o{ WEDDING_MEMBERSHIPS : joins
 WEDDINGS ||--o{ WEDDING_MEMBERSHIPS : contains
 WEDDINGS ||--o{ CEREMONIES : schedules
 WEDDINGS ||--o{ GUESTS : invites
 GUESTS ||--o{ CEREMONY_GUESTS : assigned
 CEREMONIES ||--o{ CEREMONY_GUESTS : includes
 GUESTS ||--o{ INVITATIONS : receives
 GUESTS ||--o{ DIRECT_ACCESS_GRANTS : receives
 WEDDINGS ||--o{ ALBUMS : owns
 ALBUMS ||--o{ MEDIA : contains
 ALBUMS ||--o{ PERSONAL_ALBUM_ITEMS : references
 MEDIA ||--o{ PERSONAL_ALBUM_ITEMS : referenced
 WEDDINGS ||--o{ WEDDING_SUBSCRIPTIONS : entitled
 WEDDING_SUBSCRIPTIONS ||--o{ RECOVERY_TICKETS : holds
```

## Invariants and transactions
- Session rotation and active-session replacement atomically update relevant records; retain consumed token hashes long enough to detect reuse. Check expiry explicitly; TTL is asynchronous.
- Quota reservation atomically checks and increments wedding and platform counters in a transaction; account for pending, final derivatives and temporary duplication. Release exactly once on cleanup or convert reservation to actual usage on completion. Never assume declared size is actual.
- Invitation acceptance and membership linking transactional; unique constraints enforce identity and check-in uniqueness. Verify linked resources all share weddingId.
- Durable job/outbox creation with business mutation where a lost event is unacceptable. Do not hold database transactions over network calls. Job state recovery reconciles external side effects.
- Soft deletion selectively; never TTL-delete wedding media metadata before object cleanup. Audit and notification retention separately controlled. Global account survives tenant deletion unless independently eligible for removal.
- Use explicit migration scripts with version/checksum and backup; expand/contract; no startup schema migrations. Test with local replica set and isolated Atlas databases. Indexes support stable cursor `(createdAt,_id)` and allowlisted filters; use explain, projections and bounded batches.
