# Sree Pavithra Silks — Security Specification

## 1. Data Invariants
1. Only an authenticated user with verified email `logu3912@gmail.com` or an existing record in `/admins/{uid}` is an authorized Founder (`isFounder()`).
2. A regular user can never create, modify, or delete records in `/admins/{adminId}` or `/houseSettings/{settingId}`.
3. Personally identifiable information (`email`, `phone`, `shippingAddress`) lives exclusively in `/users/{userId}/private/info` and is readable only by its owner or an authorized Founder.
4. A customer can only read, list, update, or delete their own `/designs/{designId}` records (or Founder).
5. A customer can only create an `/orders/{orderId}` with `stage == 'confirmed'` and `status == 'active'`; they cannot skip stages, alter pricing, or mutate orders once `delivered` or `cancelled`.
6. Consultation messages in `/threads/{threadId}/messages/{messageId}` enforce parent-thread ownership via `get()` (Master Gate).
7. Every document ID passes `isValidId()` (`^[a-zA-Z0-9_\\-]+$`, max 128 chars), every string enforces `.size()`, and every `create`/`update` enforces `request.time` timestamps and `hasOnly()` keyallowlists.

## 2. The "Dirty Dozen" Attack Payloads (All Must Fail with `PERMISSION_DENIED`)
1. Unauthenticated write to `/houseSettings/public` changing `announcement`.
2. Authenticated non-founder (`customer@example.com`) creating `/admins/{ownUid}` with `role: "founder"`.
3. Email spoofing attack: user with `email: "logu3912@gmail.com"` and `email_verified: false` reading `/admins`.
4. Non-founder updating `/weavers/{id}` to flip `verified: true`.
5. User A reading User B's `/users/{userB}/private/info`.
6. Blanket list query on `/designs` without `where('ownerId', '==', uid)` by non-founder.
7. Creating `/designs/{id}` with spoofed `ownerId: "victimUid"`.
8. Shadow update on `/designs/{id}` injecting undeclared field `isFeatured: true`.
9. Value poisoning: updating `/designs/{id}` with `name: "a".repeat(2000)`.
10. State shortcutting: customer creating `/orders/{id}` directly with `stage: "delivered"` and `status: "delivered"`.
11. Mutating a terminal `/orders/{id}` (`status: "delivered"`) as non-founder.
12. Cross-thread message injection: User A posting to `/threads/{threadOfUserB}/messages/{msgId}`.
