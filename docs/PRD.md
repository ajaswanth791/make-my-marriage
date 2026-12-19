# Product requirements | MMM-PRD-001
Version 1.1 · 13 December 2026 · Reconciled baseline

## Vision and constraints
Centralized Indian wedding management and private digital celebration, initially Telugu traditions, extensible to other Indian celebrations. Free personal portfolio first; commercial premium plans later. Responsive web application. One central Super Admin Manager operates multiple wedding workspaces. Development availability approximately one hour/day; local cost target zero, hosted budget target ₹500–600/month, not guaranteed. Capacity target 1–3 weddings, 100–300 guests each, 30 concurrent users.

## Actors and requirements
| ID | Requirement | Acceptance outcome |
|---|---|---|
| AUTH-01 | Separate accounts for manager, bride, groom, registered guests and assigned photographers; email/password | Authenticated roles enforced server-side |
| AUTH-02 | Manager invites couple; guest joins via invitation or wedding code plus identity verification | Code alone grants no private access |
| AUTH-03 | Single active registered session; optional guest email verification and optional admin MFA | New login revokes old session; identity linking independently verified |
| AUTH-04 | Secure one-time manager provisioning, no public promotion | Exactly one manager; privileged actions require recent reauthentication or MFA |
| WED-01 | Central dashboard for multiple isolated weddings | No cross-wedding access |
| WED-02 | Custom ceremonies, dates, venues, guest lists and linked engagement | No hard-coded rituals; engagement model open |
| WED-03 | Editable Telugu checklist templates; reusable custom templates | Template changes do not alter existing copied tasks |
| WED-04 | Task deadline, priority and status | Manager maintains planning tasks |
| GST-01 | Individual guest records, no extra headcount or family invites | Guest sees own information only |
| GST-02 | Individual RSVP and QR check-in | Duplicate attendance prevented; ceremony granularity open |
| INV-01 | Personalized invitation and manual WhatsApp sharing | Link can be generated and revoked |
| INV-02 | All Indian invitation languages as goal; English/Telugu notification templates initially | Unicode supported; UI language rollout open |
| INV-03 | Restricted direct guest link, unique per selected guest, manager-configurable expiry | No-login access only invitation, permitted schedule and future live stream |
| MED-01 | Manager and assigned photographers upload official media | No couple or ordinary guest uploads |
| MED-02 | Immediate publication after automated validation, no manual approval | Pending or failed files never appear in gallery |
| MED-03 | Manager and couple full visible gallery; guests selected media; photographers assigned scope | Authorization on every media URL issuance |
| MED-04 | Manager hides/deletes; registered authorized users report unwanted media | Audit and access revocation applied |
| MED-05 | Private personal albums reference existing authorized media; share permitted optimized photos | No duplicate file storage or permission escalation |
| MED-06 | Original downloads manager, bride, groom | Other users cannot request originals |
| MED-07 | Atomic quotas, direct uploads, retries and derivatives | 1 GB default wedding, 4 GB portfolio platform cap, configurable |
| LIF-01 | Completed weddings read-only for ordinary planning | Authorized media, payments, moderation, renewal/export exceptions |
| LIF-02 | Photographer uploads 60 days after completion, configurable extension bounded by entitlement | Expiry checked at request time |
| LIF-03 | Free media retention 90 days after completion; reminders 30/14 days before expiry | Gallery restricted at expiry |
| LIF-04 | Recovery 30 days; active ticket pauses deletion, 15-day review window; individual deletion recovery 7 days | Recheck holds and renewal before purge |
| LIF-05 | Manager export and deletion | Reauthentication, audit, controlled cleanup |
| NTF-01 | Email, in-app, manual WhatsApp | Batched media notifications; no delivery claims for manual sharing |
| NTF-02 | Ceremony reminders, new media and pending payment reminders | Scheduled durable delivery; permissions checked |
| NTF-03 | Fixed policies, English/Telugu, 90-day configurable in-app retention | No open/click tracking |
| VEN-01 | Manager maintains vendor contacts, quotations, contracts, bookings | Manual entry MVP; Google Places later when billing acceptable |
| FIN-01 | Separate bride/groom family expenses, ceremony-specific budgets, manager approval, payment tracking | Detailed finance rules deferred; no payment gateway |

## Scope boundaries
Foundation: accounts, wedding workspaces, ceremonies, templates, guests, invitations, RSVP, QR, dashboard. Portfolio MVP additionally includes manual vendor records, media, personal albums, notifications, free-plan lifecycle and release quality gates. Detailed finance, paid subscriptions, Google Places, live streaming, large ZIP exports, video transcoding and additional celebration types follow separate design. No AI, vendor portal, family role delegation, group chat, food preferences, accommodation, likes/comments, guest notification preferences or online vendor payments.

## Release acceptance
Demonstrate two isolated weddings, complete invitation and attendance workflow, photographer uploads with validation, authorized gallery and personal album, expiry and recovery in simulated time, responsive mobile experience, critical negative authorization tests, CI, documented deployment and restore. No real wedding data until commercial hosting, privacy review, security and recovery gates are satisfied.
