# LOvESFF Security Specification (Payload-First TDD)

## 1. Data Invariants
1. Only the verified shop owner (`request.auth.token.email == 'salesiamfeed2026@gmail.com' && request.auth.token.email_verified == true`, or a trusted doc in `/admins/{uid}`) may `list`, `create`, `update`, or `delete` `/cards/{slug}` or write to `/cards/{slug}/blocks/{blockId}`.
2. Customers opening a share link (`?c=<slug>&mode=guest`) may `get` only the exact `/cards/{slug}` document they hold the slug for and `list`/`get` its `/cards/{slug}/blocks` subcollection. Public collection enumeration (`list` on `/cards`) is forbidden.
3. No `TimelineBlock` may exist without an existing parent `/cards/{slug}` document matching `cardSlug == slug`.
4. `ownerId`, `slug`, `cardSlug`, and `createdAt` are immutable after creation; `createdAt` and `updatedAt` must equal `request.time`.
5. Every string, array, and document ID is strictly typed and size-bounded to avoid resource exhaustion / Denial-of-Wallet.
6. No shadow fields or ghost keys are allowed on `create` or `update`.

## 2. The "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated card creation**: `POST /cards/fake-slug` with `auth = null`.
2. **Non-admin card creation**: `POST /cards/fake-slug` signed in as `attacker@gmail.com`.
3. **Spoofed admin email (unverified)**: `POST /cards/fake-slug` with `email = salesiamfeed2026@gmail.com`, `email_verified = false`.
4. **Public scraping / list cards**: `LIST /cards` with `auth = null` or non-admin user.
5. **Owner ID spoofing**: Admin creates card with `ownerId: "someone_else_uid"`.
6. **Shadow / ghost field on create**: Admin creates card including extra field `isVerified: true`.
7. **Shadow / ghost field on update**: Admin updates card injecting `secretAdmin: true`.
8. **Invalid ID poisoning**: Admin creates `/cards/bad$slug!with spaces` or 200-char ID.
9. **Client timestamp forgery**: Admin creates card with `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time`.
10. **Immutable field mutation**: Admin updates card changing `slug` or `ownerId` or `createdAt`.
11. **Orphaned block creation**: Admin creates `/cards/nonexistent-card/blocks/b1`.
12. **Type/size poisoning**: Admin updates card with `letterBody` as integer `12345` or 6000-char string, or `stackPhotos` with > 5 elements.
