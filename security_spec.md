# Athary AI Firestore Security Specification

## 1. Data Invariants
1. Every document lives under `/users/{userId}/...` where `{userId}` MUST equal `request.auth.uid`.
2. Unauthenticated requests (`request.auth == null`) are denied across all collections.
3. All writes require verified identity (`request.auth.token.email_verified == true`).
4. All document IDs (`userId`, `prefId`, `bookId`, `chatId`) MUST pass `isValidId(id)` (`^[a-zA-Z0-9_\-]+$`, length 1–128).
5. Immutable fields (`ownerId`, `bookId`, `chatId`, `createdAt`) cannot be modified after creation.
6. Temporal integrity: `createdAt == request.time` on create; `updatedAt == request.time` on create and update.
7. Every string field has an explicit `.size()` cap matching `firebase-blueprint.json`.
8. `messages` array in `ChatSessionDoc` is strictly bounded (`size() <= 40`) with element type guard.
9. Unknown/ghost fields are rejected on create via `hasAll` + `hasOnly`, and on update via `affectedKeys().hasOnly(...)`.
10. Cross-user reads and `list` queries are strictly denied (`request.auth.uid == userId && resource.data.ownerId == request.auth.uid`).

## 2. The "Dirty Dozen" Attack Payloads (All Must Fail with PERMISSION_DENIED)
1. **Unauthenticated read** of `/users/alice/chats/c1`.
2. **Cross-user read** of `/users/alice/savedBooks/bk-1` as `bob`.
3. **Cross-user list** on `/users/alice/readingProgress` as `bob`.
4. **Unverified email write** creating `/users/bob/preferences/main` with `email_verified: false`.
5. **Identity spoofing**: creating `/users/bob/savedBooks/bk-1` with `ownerId: "alice"`.
6. **Ghost field injection**: creating `/users/bob/preferences/main` with `isAdmin: true`.
7. **ID poisoning**: creating `/users/bob/savedBooks/` with a 200-char ID or invalid characters (`../bad`).
8. **Type poisoning**: updating `/users/bob/readingProgress/bk-1` setting `pageNum: "page five"` or `pageNum: -10`.
9. **Oversized string**: creating `/users/bob/chats/c1` with `title` > 120 chars.
10. **Array bomb**: creating `/users/bob/chats/c1` with `messages` array length > 40.
11. **Timestamp spoofing**: creating `/users/bob/savedBooks/bk-1` with a client timestamp instead of `serverTimestamp()`.
12. **Immutable hijack**: updating `/users/bob/chats/c1` attempting to mutate `ownerId`, `chatId`, or `createdAt`.
