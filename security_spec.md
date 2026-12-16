# Recess Arcade Firestore Security Specification

## 1. Data Invariants
- `/users/{userId}` documents store strictly private, owner-only player account data (`uid`, `username`, `avatarId`, `email`, `theme`, `accent`, `favorites`, `recentGameIds`, `termsVersion`, `createdAt`, `updatedAt`).
- `/games/{gameId}` stores non-PII global aggregate counts (`gameId`, `likesCount`, `dislikesCount`, `commentsCount`, `updatedAt`) readable by everyone so all visitors see live likes, dislikes, and comment totals.
- `/games/{gameId}/votes/{userId}` guarantees at most 1 vote (`like` or `dislike`) per verified account per game, and updates `/games/{gameId}` atomically in the same transaction/batch.
- `/games/{gameId}/comments/{commentId}` stores public player comments (`id`, `gameId`, `authorUid`, `authorName`, `authorAvatar`, `text`, `createdAt`, `updatedAt`) with zero PII, readable by everyone and writable/deletable only by the verified author (`authorUid == request.auth.uid`).
- `/test/connection` allows single-document `get` probes only and forbids `list` and all writes.

## 2. Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated get on `/users/userA`**: `request.auth == null`.
2. **Cross-user PII get on `/users/userB` as `userA`**: denied by `isOwner(userId)`.
3. **Collection enumeration `list(/users)`**: unconditionally denied (`false`).
4. **Unverified email create on `/users/userA` or `/games/{id}/comments/{cid}`**: denied by `isEmailVerified()`.
5. **Ghost field injection on `/games/{id}` or `/games/{id}/comments/{cid}`**: denied by `hasOnly(...)`.
6. **Inflating `/games/{id}` `likesCount` by +999**: denied by `delta >= -1 && delta <= 1` and atomic vote gate.
7. **Voting without atomic parent `/games/{id}` document**: denied by `existsAfter(/databases/$(database)/documents/games/$(gameId))`.
8. **Voting on behalf of another user `/games/{id}/votes/userB` as `userA`**: denied by `isVerifiedOwner(userId)`.
9. **Posting comment impersonating another user (`authorUid: "userB"` as `userA`)**: denied by `isVerifiedOwner(incoming().authorUid)`.
10. **Deleting someone else's comment**: denied by `isOwner(existing().authorUid)`.
11. **XSS/oversized comment (`text.size() > 500`)**: denied by `text.size() >= 1 && text.size() <= 500`.
12. **Client write to `/test/connection`**: unconditionally denied (`false`).
