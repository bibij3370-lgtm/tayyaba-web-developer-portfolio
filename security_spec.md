# Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. **Default-Deny Catch-All**: Every undefined collection or subcollection under `/databases/{database}/documents` must return `PERMISSION_DENIED`.
2. **Draft Confidentiality**: Unauthenticated visitors and non-admin signed-in users may only `get` or `list` `/projects/{projectId}` documents whose `status == 'Published'`. Querying all projects or any `Draft` project must be denied by rule evaluation (`resource.data.status == 'Published'`).
3. **Admin Identity Verification**: Admin privileges require `request.auth != null && request.auth.token.email_verified == true` AND either an explicit `/admins/{uid}` trust document or a verified bootstrapped admin email (`bibij3370@gmail.com` / `tk304105@gmail.com`).
4. **Immutable Ownership & Timestamps**: On project creation, `ownerUid == request.auth.uid`, `createdAt == request.time`, and `updatedAt == request.time`. On update, `ownerUid` and `createdAt` remain immutable and `updatedAt == request.time`.
5. **Analytics Privacy & Integrity**: `/visitor_analytics/{visitId}` is create-only for valid public paths (blocking `/admin*` paths, arbitrary extra fields, invalid `deviceType`, oversized strings, or forged `visitedAt` timestamps). Reading, listing, updating, or deleting analytics is strictly admin-only.

## 2. Adversarial "Dirty Dozen" Test Payloads (Expected: `PERMISSION_DENIED`)
1. Unauthenticated `get` on a `Draft` project in `/projects/{projectId}`.
2. Unauthenticated `list` on `/projects` without `where('status', '==', 'Published')`.
3. Unauthenticated `create` on `/projects/{projectId}` attempting to publish a rogue project.
4. Signed-in user with `email_verified: false` claiming admin email `bibij3370@gmail.com` trying to read `/visitor_analytics`.
5. Signed-in non-admin user trying to self-register in `/admins/{uid}` (`role: 'admin'`).
6. Admin `create` on `/projects/{projectId}` with a ghost shadow field (`isSuperAdmin: true`).
7. Admin `create` on `/projects/{projectId}` spoofing `ownerUid` to another UID.
8. Admin `update` on `/projects/{projectId}` attempting to mutate `createdAt` or `ownerUid`.
9. Admin `create` on `/projects/{projectId}` with `technologies` array exceeding 12 entries or non-string first element.
10. Unauthenticated `create` on `/visitor_analytics/{visitId}` with `pagePath: '/admin/projects'`.
11. Unauthenticated `create` on `/visitor_analytics/{visitId}` with forged client `visitedAt` instead of `request.time`.
12. Unauthenticated `list` or `get` on `/visitor_analytics/{visitId}` attempting to scrape visitor records.
