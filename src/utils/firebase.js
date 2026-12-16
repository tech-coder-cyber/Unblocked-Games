import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const OperationType = {
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write',
};

export const AVATAR_PRESETS = [
  { id: 'arcade', label: 'Arcade Cyan', bg: 'from-cyan-500 to-blue-600' },
  { id: 'cyber', label: 'Neon Sky', bg: 'from-sky-400 to-indigo-600' },
  { id: 'emerald', label: 'Emerald Grid', bg: 'from-emerald-400 to-teal-600' },
  { id: 'violet', label: 'Electric Violet', bg: 'from-violet-500 to-fuchsia-600' },
  { id: 'amber', label: 'Solar Gold', bg: 'from-amber-400 to-orange-600' },
  { id: 'crimson', label: 'Crimson Pulse', bg: 'from-rose-500 to-red-700' },
];

const VALID_AVATARS = new Set(AVATAR_PRESETS.map((a) => a.id));
const VALID_THEMES = new Set(['dark', 'light']);
const VALID_ACCENTS = new Set(['cyan', 'emerald', 'violet', 'amber']);

export function handleFirestoreError(error, operationType, path) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid || null,
      email: auth.currentUser?.email || null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId || null,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

testConnection();

export function subscribeToAuth(callback) {
  return onAuthStateChanged(auth, callback);
}

export async function signInWithGoogle() {
  const credential = await signInWithPopup(auth, googleProvider);
  return credential.user;
}

export async function signOutAccount() {
  await signOut(auth);
}

export function sanitizeUsername(raw) {
  const cleaned = String(raw || '')
    .replace(/[^a-zA-Z0-9_\- ]+/g, '')
    .trim()
    .slice(0, 24);
  if (cleaned.length >= 3) return cleaned;
  return 'ArcadePlayer';
}

export function isValidUsernameInput(raw) {
  const trimmed = String(raw || '').trim();
  return trimmed.length >= 3 && trimmed.length <= 24 && /^[a-zA-Z0-9_\- ]+$/.test(trimmed);
}

function sanitizeGameIdList(list, maxItems) {
  if (!Array.isArray(list)) return [];
  const seen = new Set();
  const out = [];
  for (const item of list) {
    if (typeof item !== 'string') continue;
    const trimmed = item.trim().slice(0, 64);
    if (!trimmed || seen.has(trimmed)) continue;
    seen.add(trimmed);
    out.push(trimmed);
    if (out.length >= maxItems) break;
  }
  return out;
}

export async function fetchUserAccount(uid) {
  if (!uid) return null;
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    return snap.exists() ? snap.data() : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function createUserAccount(uid, input = {}) {
  if (!uid) throw new Error('User must be signed in to create an account.');
  const path = `users/${uid}`;
  const currentUser = auth.currentUser;

  const payload = {
    uid,
    username: sanitizeUsername(input.username || currentUser?.displayName || 'ArcadePlayer'),
    avatarId: VALID_AVATARS.has(input.avatarId) ? input.avatarId : 'arcade',
    email: String(input.email || currentUser?.email || '').slice(0, 254),
    theme: VALID_THEMES.has(input.theme) ? input.theme : 'dark',
    accent: VALID_ACCENTS.has(input.accent) ? input.accent : 'cyan',
    favorites: sanitizeGameIdList(input.favorites, 100),
    recentGameIds: sanitizeGameIdList(input.recentGameIds, 12),
    termsVersion: String(input.termsVersion || '2026-12-16').slice(0, 32),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'users', uid), payload);
    const created = await getDoc(doc(db, 'users', uid));
    return created.exists() ? created.data() : payload;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateUserAccount(uid, patch = {}) {
  if (!uid) return null;
  const path = `users/${uid}`;
  const safeUpdate = {
    updatedAt: serverTimestamp(),
  };

  if (patch.username !== undefined) {
    safeUpdate.username = sanitizeUsername(patch.username);
  }
  if (patch.avatarId !== undefined && VALID_AVATARS.has(patch.avatarId)) {
    safeUpdate.avatarId = patch.avatarId;
  }
  if (patch.theme !== undefined && VALID_THEMES.has(patch.theme)) {
    safeUpdate.theme = patch.theme;
  }
  if (patch.accent !== undefined && VALID_ACCENTS.has(patch.accent)) {
    safeUpdate.accent = patch.accent;
  }
  if (patch.favorites !== undefined) {
    safeUpdate.favorites = sanitizeGameIdList(patch.favorites, 100);
  }
  if (patch.recentGameIds !== undefined) {
    safeUpdate.recentGameIds = sanitizeGameIdList(patch.recentGameIds, 12);
  }
  if (patch.termsVersion !== undefined) {
    safeUpdate.termsVersion = String(patch.termsVersion || '2026-12-16').slice(0, 32);
  }

  try {
    await updateDoc(doc(db, 'users', uid), safeUpdate);
    const updated = await getDoc(doc(db, 'users', uid));
    return updated.exists() ? updated.data() : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteUserAccount(uid) {
  if (!uid) return;
  const path = `users/${uid}`;
  try {
    await deleteDoc(doc(db, 'users', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

function normalizeStatsDoc(gameId, data) {
  return {
    gameId,
    likesCount: typeof data?.likesCount === 'number' ? data.likesCount : 0,
    dislikesCount: typeof data?.dislikesCount === 'number' ? data.dislikesCount : 0,
    commentsCount: typeof data?.commentsCount === 'number' ? data.commentsCount : 0,
  };
}

export async function fetchAllGameStats() {
  const path = 'games';
  try {
    const q = query(collection(db, 'games'), limit(500));
    const snap = await getDocs(q);
    const map = {};
    snap.forEach((docSnap) => {
      const data = docSnap.data();
      if (data?.gameId) {
        map[data.gameId] = normalizeStatsDoc(data.gameId, data);
      }
    });
    return map;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export function subscribeToGameStats(gameId, onData, onError) {
  if (!gameId) return () => {};
  const path = `games/${gameId}`;
  return onSnapshot(
    doc(db, 'games', gameId),
    (snap) => {
      onData(snap.exists() ? normalizeStatsDoc(gameId, snap.data()) : normalizeStatsDoc(gameId, null));
    },
    (error) => {
      if (onError) onError(error);
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch {
        // Logged via handleFirestoreError
      }
    }
  );
}

export function subscribeToGameComments(gameId, onData, onError) {
  if (!gameId) return () => {};
  const path = `games/${gameId}/comments`;
  const q = query(
    collection(db, 'games', gameId, 'comments'),
    orderBy('createdAt', 'desc'),
    limit(60)
  );
  return onSnapshot(
    q,
    (snap) => {
      const list = [];
      snap.forEach((docSnap) => {
        list.push({ id: docSnap.id, ...docSnap.data() });
      });
      onData(list);
    },
    (error) => {
      if (onError) onError(error);
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch {
        // Logged via handleFirestoreError
      }
    }
  );
}

export async function fetchUserGameVote(gameId, uid) {
  if (!gameId || !uid) return null;
  const path = `games/${gameId}/votes/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'games', gameId, 'votes', uid));
    if (!snap.exists()) return null;
    const vote = snap.data()?.vote;
    return vote === 'like' || vote === 'dislike' ? vote : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function toggleGameVote(gameId, uid, targetVote) {
  if (!gameId || !uid) {
    throw new Error('Sign in with your Recess Arcade account to vote.');
  }
  if (targetVote !== 'like' && targetVote !== 'dislike') {
    throw new Error('Invalid vote option.');
  }
  const path = `games/${gameId}/votes/${uid}`;
  const gameRef = doc(db, 'games', gameId);
  const voteRef = doc(db, 'games', gameId, 'votes', uid);

  try {
    return await runTransaction(db, async (tx) => {
      const [gameSnap, voteSnap] = await Promise.all([tx.get(gameRef), tx.get(voteRef)]);

      if (!gameSnap.exists()) {
        const nextStats = {
          gameId,
          likesCount: targetVote === 'like' ? 1 : 0,
          dislikesCount: targetVote === 'dislike' ? 1 : 0,
          commentsCount: 0,
        };
        tx.set(gameRef, { ...nextStats, updatedAt: serverTimestamp() });
        tx.set(voteRef, {
          gameId,
          userId: uid,
          vote: targetVote,
          updatedAt: serverTimestamp(),
        });
        return { ...nextStats, userVote: targetVote };
      }

      const curr = normalizeStatsDoc(gameId, gameSnap.data());
      const prevVote = voteSnap.exists() ? voteSnap.data()?.vote : null;

      if (prevVote === targetVote) {
        const nextStats = {
          gameId,
          likesCount: Math.max(0, curr.likesCount - (prevVote === 'like' ? 1 : 0)),
          dislikesCount: Math.max(0, curr.dislikesCount - (prevVote === 'dislike' ? 1 : 0)),
          commentsCount: curr.commentsCount,
        };
        tx.update(gameRef, {
          likesCount: nextStats.likesCount,
          dislikesCount: nextStats.dislikesCount,
          updatedAt: serverTimestamp(),
        });
        tx.delete(voteRef);
        return { ...nextStats, userVote: null };
      }

      if (prevVote === 'like' || prevVote === 'dislike') {
        const nextStats = {
          gameId,
          likesCount: Math.max(0, curr.likesCount + (targetVote === 'like' ? 1 : -1)),
          dislikesCount: Math.max(0, curr.dislikesCount + (targetVote === 'dislike' ? 1 : -1)),
          commentsCount: curr.commentsCount,
        };
        tx.update(gameRef, {
          likesCount: nextStats.likesCount,
          dislikesCount: nextStats.dislikesCount,
          updatedAt: serverTimestamp(),
        });
        tx.update(voteRef, {
          vote: targetVote,
          updatedAt: serverTimestamp(),
        });
        return { ...nextStats, userVote: targetVote };
      }

      const nextStats = {
        gameId,
        likesCount: curr.likesCount + (targetVote === 'like' ? 1 : 0),
        dislikesCount: curr.dislikesCount + (targetVote === 'dislike' ? 1 : 0),
        commentsCount: curr.commentsCount,
      };
      tx.update(gameRef, {
        likesCount: nextStats.likesCount,
        dislikesCount: nextStats.dislikesCount,
        updatedAt: serverTimestamp(),
      });
      tx.set(voteRef, {
        gameId,
        userId: uid,
        vote: targetVote,
        updatedAt: serverTimestamp(),
      });
      return { ...nextStats, userVote: targetVote };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function addGameComment(gameId, { uid, authorName, authorAvatar, text }) {
  if (!gameId || !uid) {
    throw new Error('Sign in with your Recess Arcade account to comment.');
  }
  const cleanedText = String(text || '').trim().slice(0, 500);
  if (!cleanedText) {
    throw new Error('Comment cannot be empty.');
  }

  const gameRef = doc(db, 'games', gameId);
  const commentRef = doc(collection(db, 'games', gameId, 'comments'));
  const path = `games/${gameId}/comments/${commentRef.id}`;

  const safeName = sanitizeUsername(authorName);
  const safeAvatar = VALID_AVATARS.has(authorAvatar) ? authorAvatar : 'arcade';

  try {
    return await runTransaction(db, async (tx) => {
      const gameSnap = await tx.get(gameRef);
      let nextStats;

      if (!gameSnap.exists()) {
        nextStats = {
          gameId,
          likesCount: 0,
          dislikesCount: 0,
          commentsCount: 1,
        };
        tx.set(gameRef, { ...nextStats, updatedAt: serverTimestamp() });
      } else {
        const curr = normalizeStatsDoc(gameId, gameSnap.data());
        nextStats = {
          ...curr,
          commentsCount: curr.commentsCount + 1,
        };
        tx.update(gameRef, {
          commentsCount: nextStats.commentsCount,
          updatedAt: serverTimestamp(),
        });
      }

      tx.set(commentRef, {
        id: commentRef.id,
        gameId,
        authorUid: uid,
        authorName: safeName,
        authorAvatar: safeAvatar,
        text: cleanedText,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      return nextStats;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateGameComment(gameId, commentId, { text, authorName, authorAvatar }) {
  if (!gameId || !commentId) return;
  const cleanedText = String(text || '').trim().slice(0, 500);
  if (!cleanedText) {
    throw new Error('Comment cannot be empty.');
  }
  const path = `games/${gameId}/comments/${commentId}`;
  try {
    await updateDoc(doc(db, 'games', gameId, 'comments', commentId), {
      text: cleanedText,
      authorName: sanitizeUsername(authorName),
      authorAvatar: VALID_AVATARS.has(authorAvatar) ? authorAvatar : 'arcade',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteGameComment(gameId, commentId) {
  if (!gameId || !commentId) return null;
  const path = `games/${gameId}/comments/${commentId}`;
  const gameRef = doc(db, 'games', gameId);
  const commentRef = doc(db, 'games', gameId, 'comments', commentId);

  try {
    return await runTransaction(db, async (tx) => {
      const gameSnap = await tx.get(gameRef);
      tx.delete(commentRef);
      if (!gameSnap.exists()) {
        return normalizeStatsDoc(gameId, null);
      }
      const curr = normalizeStatsDoc(gameId, gameSnap.data());
      const nextStats = {
        ...curr,
        commentsCount: Math.max(0, curr.commentsCount - 1),
      };
      tx.update(gameRef, {
        commentsCount: nextStats.commentsCount,
        updatedAt: serverTimestamp(),
      });
      return nextStats;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
