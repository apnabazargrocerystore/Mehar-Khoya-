# Security Specification — Mehar Special Khoya & Sapna Mehndi

## 1. Data Invariants
1. Only a verified admin (`alphasteelfixing@gmail.com` with `email_verified == true` or listed in `/admins/{uid}`) may create, update, or delete `/products/{productId}` and `/settings/store`.
2. Private customer profiles (`/users/{userId}`) and orders (`/orders/{orderId}`) contain PII (phone, WhatsApp, address, email) and are strictly readable only by the owning UID or a verified admin.
3. Users can never self-assign `role: 'admin'` during registration or profile updates.
4. Orders must be created atomically alongside their PII-free `/orderTracking/{orderId}` mirror document (`existsAfter` check).
5. `/orderTracking/{orderId}` permits exact-ID `get` only (`allow list: if false;`) and stores zero PII.
6. Reviews (`/reviews/{reviewId}`) must reference an existing product document (`exists(/databases/$(database)/documents/products/$(incoming().productId))`), match `request.auth.uid`, and stay within strict rating (`1..5`) and length bounds.
7. Terminal order states (`Delivered`, `Cancelled`) cannot be mutated by non-admin users.
8. All timestamps (`createdAt`, `updatedAt`) must equal `request.time`.

## 2. The "Dirty Dozen" Payloads (All Must Fail with `PERMISSION_DENIED`)
1. Unauthenticated write to `/products/hacked`.
2. Verified customer writing `role: "admin"` to `/users/{uid}`.
3. Verified customer updating another user's `/users/{otherUid}` profile.
4. Spoofed admin token with `email: "alphasteelfixing@gmail.com"` and `email_verified: false` attempting `/settings/store` update.
5. Customer creating `/orders/ORD-1` without atomic `/orderTracking/ORD-1`.
6. Customer creating `/orders/ORD-1` with `userId` set to another user's UID.
7. Customer calling `list` on `/orders` without scoping to `resource.data.userId == request.auth.uid`.
8. Customer calling `list` on `/orderTracking`.
9. Customer updating their own `/orders/ORD-1` status to `"Delivered"` or modifying `totalAmount`.
10. Shadow update injecting `isVerified: true` into `/users/{uid}` or `/reviews/{reviewId}`.
11. Poisoned 2KB string ID on `/products/{longId}`.
12. Review referencing a non-existent `productId` or rating `99`.
