/**
 * Firestore Security Rules TDD Specification ("Dirty Dozen" Payloads)
 * Designed for @firebase/rules-unit-testing against firestore.rules.
 */
import assert from 'node:assert/strict';

export const DIRTY_DOZEN_CASES = [
  { name: 'Unauthenticated get on /users/userA', op: 'get', path: 'users/userA', auth: null },
  { name: 'Cross-user PII get on /users/userB as userA', op: 'get', path: 'users/userB', auth: { uid: 'userA', email_verified: true } },
  { name: 'Collection list on /users as userA', op: 'list', path: 'users', auth: { uid: 'userA', email_verified: true } },
  { name: 'Unverified email vote or comment', op: 'create', path: 'games/gta-3/votes/userA', auth: { uid: 'userA', email_verified: false } },
  { name: 'Ghost field injection on /games/gta-3', op: 'update', path: 'games/gta-3', payload: { hacked: true } },
  { name: 'Inflating likesCount by +100', op: 'update', path: 'games/gta-3', payload: { likesCount: 100 } },
  { name: 'Cross-user vote spoofing on /games/gta-3/votes/userB as userA', op: 'create', path: 'games/gta-3/votes/userB', auth: { uid: 'userA', email_verified: true } },
  { name: 'Comment authorUid spoofing', op: 'create', path: 'games/gta-3/comments/c1', payload: { authorUid: 'userB' } },
  { name: 'Deleting another player comment', op: 'delete', path: 'games/gta-3/comments/c_by_B', auth: { uid: 'userA', email_verified: true } },
  { name: 'Oversized comment text > 500 chars', op: 'create', path: 'games/gta-3/comments/c2', payload: { textLength: 501 } },
  { name: 'Invalid vote enum', op: 'create', path: 'games/gta-3/votes/userA', payload: { vote: 'superlike' } },
  { name: 'Client write to /test/connection', op: 'write', path: 'test/connection', auth: { uid: 'userA', email_verified: true } },
];

assert.equal(DIRTY_DOZEN_CASES.length, 12);
