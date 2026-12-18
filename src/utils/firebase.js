import { initializeApp } from 'firebase/app';
import {
  createUserWithEmailAndPassword,
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updatePassword,
  updateProfile,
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
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export const FIREBASE_PROJECT_ID = firebaseConfig.projectId;
export const FIREBASE_AUTH_PROVIDERS_URL = `https://console.firebase.google.com/project/${firebaseConfig.projectId}/authentication/providers`;
export const FIREBASE_AUTH_SETTINGS_URL = `https://console.firebase.google.com/project/${firebaseConfig.projectId}/authentication/settings`;

// Owner passcode SHA-256 hash (default passcode: "recess-owner-2026")
const DEFAULT_OWNER_PASSCODE_HASH =
  '97631d5260e6285769083a26f7bc5b293849c698cb8f5a608694ef979c113792';
const CONFIGURED_OWNER_PASSCODE_HASH =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_OWNER_PASSCODE_HASH) ||
  DEFAULT_OWNER_PASSCODE_HASH;

export const OWNER_DISPLAY_NAME = 'Recess Arcade';
export const OWNER_HANDLE_KEY = 'recess_arcade';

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
const VALID_QUALITIES = new Set(['low', 'balanced', 'high', 'ultra']);
const VALID_REPORT_REASONS = new Set(['wont-load', 'black-screen', 'broken-controls', 'mirror-down', 'other']);
const VALID_REPORT_STATUSES = new Set(['open', 'resolved']);
const VALID_REQUEST_STATUSES = new Set(['pending', 'approved', 'dismissed']);
const VALID_ANNOUNCEMENT_TONES = new Set(['info', 'success', 'warning', 'alert']);

// Invisible Unicode, zero-width spaces, BiDi controls, soft hyphens, Hangul fillers, etc.
const INVISIBLE_OR_NON_ASCII_REGEX =
  /[\u0000-\u001F\u007F-\u009F\u00A0\u00AD\u034F\u061C\u115F\u1160\u17B4\u17B5\u180E\u2000-\u200F\u2028-\u202F\u205F-\u206F\u2800\u3000\u3164\uFE00-\uFE0F\uFEFF\uFFA0]|[^\x20-\x7E]/;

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
  try {
    const credential = await signInWithPopup(auth, googleProvider);
    return credential.user;
  } catch (err) {
    throw new Error(formatAuthError(err));
  }
}

export async function signOutAccount() {
  await signOut(auth);
}

export function validateUsernameInput(raw) {
  const str = String(raw ?? '');

  if (!str) {
    return { valid: false, error: 'Enter a username (3-20 letters, numbers, or underscores).' };
  }

  if (INVISIBLE_OR_NON_ASCII_REGEX.test(str)) {
    return {
      valid: false,
      error: 'Invisible Unicode characters, control characters, and non-ASCII symbols are not allowed.',
    };
  }

  if (str.toLowerCase() === 'recess arcade') {
    if (str !== OWNER_DISPLAY_NAME && str.toLowerCase() !== 'recess arcade') {
      return { valid: false, error: 'Invalid owner username spacing.' };
    }
    return {
      valid: true,
      canonical: OWNER_DISPLAY_NAME,
      handleKey: OWNER_HANDLE_KEY,
      isOwnerHandle: true,
      error: '',
    };
  }

  if (str.includes(' ')) {
    return {
      valid: false,
      error: 'Spaces are not allowed in usernames (only the owner account Recess Arcade allows a space).',
    };
  }

  if (/[^a-zA-Z0-9_]/.test(str)) {
    return {
      valid: false,
      error: 'Special characters are not allowed. Use only letters (A-Z), numbers (0-9), and underscores (_).',
    };
  }

  if (str.length < 3 || str.length > 20) {
    return {
      valid: false,
      error: 'Username must be 3 to 20 characters long.',
    };
  }

  return {
    valid: true,
    canonical: str,
    handleKey: str.toLowerCase(),
    isOwnerHandle: false,
    error: '',
  };
}

export function isValidUsernameInput(raw) {
  return validateUsernameInput(raw).valid;
}

export function sanitizeUsername(raw) {
  const checked = validateUsernameInput(raw);
  if (checked.valid) return checked.canonical;
  const cleaned = String(raw || '')
    .replace(/[^a-zA-Z0-9_]+/g, '')
    .slice(0, 20);
  if (cleaned.length >= 3) return cleaned;
  return 'ArcadePlayer';
}

export async function sha256Hex(text) {
  const encoder = new TextEncoder();
  const data = encoder.encode(String(text || ''));
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function verifyOwnerPasscode(passcode) {
  const trimmed = String(passcode || '').trim();
  if (!trimmed) return false;
  const hash = await sha256Hex(trimmed);
  return hash === CONFIGURED_OWNER_PASSCODE_HASH;
}

function syntheticAuthEmail(handleKey) {
  return `u_${handleKey}@users.recessarcade.app`;
}

function formatAuthError(err) {
  const code = err?.code || '';
  if (code === 'auth/operation-not-allowed' || code === 'auth/configuration-not-found') {
    return `Username & password login requires enabling "Email/Password" in Firebase Console Authentication -> Sign-in method (${FIREBASE_AUTH_PROVIDERS_URL}).`;
  }
  if (code === 'auth/wrong-password' || code === 'auth/invalid-credential' || code === 'auth/user-not-found') {
    return 'Incorrect username or password. Please check your credentials and try again.';
  }
  if (code === 'auth/email-already-in-use') {
    return 'That username is already registered. Try signing in instead.';
  }
  if (code === 'auth/weak-password') {
    return 'Password must be at least 6 characters long.';
  }
  if (code === 'auth/invalid-email' || code === 'auth/missing-email') {
    return 'Enter a valid email address.';
  }
  if (code === 'auth/requires-recent-login') {
    return 'For security, sign out and sign back in once right before changing your password.';
  }
  if (code === 'auth/unauthorized-domain') {
    const host =
      typeof window !== 'undefined' && window.location?.hostname
        ? window.location.hostname
        : 'this domain';
    return `This domain (${host}) is not authorized for sign-in yet. Add "${host}" under Firebase Console -> Authentication -> Settings -> Authorized domains (${FIREBASE_AUTH_SETTINGS_URL}).`;
  }
  if (code === 'auth/popup-blocked') {
    return 'Google sign-in popup was blocked by your browser. Allow popups for this site and try again.';
  }
  if (code === 'auth/popup-closed-by-user') {
    return 'Google sign-in window was closed before completing sign-in.';
  }
  if (code === 'auth/too-many-requests') {
    return 'Too many login attempts. Please wait a moment and try again.';
  }
  return err?.message || 'Authentication failed. Please try again.';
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

function sanitizePlaylistsForCloud(list) {
  if (!Array.isArray(list)) return [];
  const out = [];
  const seen = new Set();
  for (const item of list) {
    if (!item || typeof item !== 'object') continue;
    const id = String(item.id || '').trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48);
    const name = String(item.name || '').trim().slice(0, 40);
    if (!id || !name || seen.has(id)) continue;
    seen.add(id);
    out.push({
      id,
      name,
      gameIds: sanitizeGameIdList(item.gameIds, 100),
    });
    if (out.length >= 20) break;
  }
  return out;
}

function normalizeOptionalEmail(rawEmail) {
  const trimmed = String(rawEmail || '').trim().slice(0, 254);
  if (!trimmed) return '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    throw new Error('If provided, recovery email must be a valid email address.');
  }
  return trimmed;
}

export async function registerWithUsername({
  username,
  password,
  optionalEmail = '',
  avatarId = 'arcade',
  ownerPasscode = '',
  theme = 'dark',
  accent = 'cyan',
  favorites = [],
  recentGameIds = [],
  termsVersion = '2026-12-16',
}) {
  const check = validateUsernameInput(username);
  if (!check.valid) {
    throw new Error(check.error);
  }
  if (typeof password !== 'string' || password.length < 6) {
    throw new Error('Password must be at least 6 characters long.');
  }

  const safeEmail = normalizeOptionalEmail(optionalEmail);

  if (check.isOwnerHandle) {
    const ok = await verifyOwnerPasscode(ownerPasscode);
    if (!ok) {
      throw new Error('A valid Owner Passcode is required to register the Recess Arcade owner account.');
    }
  }

  // Check if handle already reserved
  const handleRef = doc(db, 'usernames', check.handleKey);
  const existingHandle = await getDoc(handleRef);
  if (existingHandle.exists()) {
    throw new Error(`Username "${check.canonical}" is already taken.`);
  }

  if (check.isOwnerHandle) {
    const siteSnap = await getDoc(doc(db, 'siteConfig', 'public'));
    if (siteSnap.exists() && siteSnap.data()?.ownerUid) {
      throw new Error('The Recess Arcade owner account has already been claimed. Sign in instead.');
    }
  }

  let credential;
  try {
    credential = await createUserWithEmailAndPassword(
      auth,
      syntheticAuthEmail(check.handleKey),
      password
    );
  } catch (err) {
    throw new Error(formatAuthError(err));
  }

  const uid = credential.user.uid;
  try {
    await updateProfile(credential.user, { displayName: check.canonical });
  } catch {
    // Non-critical
  }

  const safeAvatar = VALID_AVATARS.has(avatarId) ? avatarId : 'arcade';
  const userRef = doc(db, 'users', uid);
  const siteConfigRef = doc(db, 'siteConfig', 'public');

  const userPayload = {
    uid,
    username: check.canonical,
    avatarId: safeAvatar,
    email: safeEmail,
    authType: 'password',
    role: check.isOwnerHandle ? 'owner' : 'player',
    theme: VALID_THEMES.has(theme) ? theme : 'dark',
    accent: VALID_ACCENTS.has(accent) ? accent : 'cyan',
    favorites: sanitizeGameIdList(favorites, 100),
    recentGameIds: sanitizeGameIdList(recentGameIds, 12),
    termsVersion: String(termsVersion || '2026-12-16').slice(0, 32),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await runTransaction(db, async (tx) => {
      const handleSnap = await tx.get(handleRef);
      if (handleSnap.exists()) {
        throw new Error(`Username "${check.canonical}" is already taken.`);
      }

      if (check.isOwnerHandle) {
        const configSnap = await tx.get(siteConfigRef);
        if (configSnap.exists()) {
          if (configSnap.data()?.ownerUid !== uid) {
            throw new Error('Owner account already claimed.');
          }
        } else {
          tx.set(siteConfigRef, {
            ownerUid: uid,
            maintenanceEnabled: false,
            maintenanceTitle: 'Recess Arcade Under Maintenance',
            maintenanceMessage: 'We are updating the arcade catalog and servers. Check back shortly.',
            announcementActive: false,
            announcementText: '',
            announcementTone: 'info',
            pinnedGameIds: [],
            updatedAt: serverTimestamp(),
          });
        }
      }

      tx.set(handleRef, {
        handleKey: check.handleKey,
        username: check.canonical,
        uid,
        createdAt: serverTimestamp(),
      });

      tx.set(userRef, userPayload);
    });

    const createdSnap = await getDoc(userRef);
    return {
      user: credential.user,
      profile: createdSnap.exists() ? createdSnap.data() : userPayload,
    };
  } catch (err) {
    // Roll back auth user if transaction rejected
    try {
      await credential.user.delete();
    } catch {
      // Ignore cleanup failure
    }
    throw new Error(err?.message || 'Could not finish account registration.');
  }
}

export async function signInWithUsername({ username, password, ownerPasscode = '' }) {
  const check = validateUsernameInput(username);
  if (!check.valid) {
    throw new Error(check.error);
  }
  if (!password) {
    throw new Error('Enter your password.');
  }

  if (check.isOwnerHandle) {
    const ok = await verifyOwnerPasscode(ownerPasscode);
    if (!ok) {
      throw new Error('Enter the Owner Passcode to sign into the Recess Arcade owner account.');
    }
  }

  let credential;
  try {
    credential = await signInWithEmailAndPassword(
      auth,
      syntheticAuthEmail(check.handleKey),
      password
    );
  } catch (err) {
    throw new Error(formatAuthError(err));
  }

  const uid = credential.user.uid;
  const profile = await fetchUserAccount(uid);

  if (check.isOwnerHandle) {
    const siteSnap = await getDoc(doc(db, 'siteConfig', 'public'));
    if (!siteSnap.exists()) {
      await setDoc(doc(db, 'siteConfig', 'public'), {
        ownerUid: uid,
        maintenanceEnabled: false,
        maintenanceTitle: 'Recess Arcade Under Maintenance',
        maintenanceMessage: 'We are updating the arcade catalog and servers. Check back shortly.',
        announcementActive: false,
        announcementText: '',
        announcementTone: 'info',
        pinnedGameIds: [],
        updatedAt: serverTimestamp(),
      });
    }
  }

  return { user: credential.user, profile };
}

export async function requestPasswordReset(identifier) {
  const raw = String(identifier || '').trim();
  if (!raw) {
    throw new Error('Enter your username or email address.');
  }

  if (raw.includes('@')) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw)) {
      throw new Error('Enter a valid email address.');
    }
    try {
      await sendPasswordResetEmail(auth, raw);
      return {
        sent: true,
        mode: 'email',
        message: `If an account is linked to ${raw}, a password reset link has been sent to that inbox (check spam too).`,
      };
    } catch (err) {
      if (err?.code === 'auth/user-not-found') {
        return {
          sent: true,
          mode: 'email',
          message: `If an account is linked to ${raw}, a password reset link has been sent to that inbox (check spam too).`,
        };
      }
      throw new Error(formatAuthError(err));
    }
  }

  const check = validateUsernameInput(raw);
  if (!check.valid) {
    throw new Error(check.error);
  }

  const snap = await getDoc(doc(db, 'usernames', check.handleKey));
  if (!snap.exists()) {
    throw new Error(`No account found with username "${check.canonical}". Check spelling or create an account.`);
  }

  if (check.isOwnerHandle) {
    return {
      sent: false,
      mode: 'owner-no-email',
      message:
        'Found the Recess Arcade owner account. Username-only accounts do not use Firebase email reset links — sign in with your password + Owner Passcode, or change your password once signed in.',
    };
  }

  return {
    sent: false,
    mode: 'username-no-email',
    message: `Account "${check.canonical}" exists! Because username-only accounts are created without an email login, email reset links cannot be sent to a username alone. Try your password again, sign in with Google if linked, or register a new handle.`,
  };
}

export async function changeAccountPassword(newPassword) {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('You must be signed in to change your password.');
  }
  if (typeof newPassword !== 'string' || newPassword.length < 6) {
    throw new Error('New password must be at least 6 characters long.');
  }
  try {
    await updatePassword(user, newPassword);
    return true;
  } catch (err) {
    throw new Error(formatAuthError(err));
  }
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

  const check = validateUsernameInput(input.username || sanitizeUsername(currentUser?.displayName || 'ArcadePlayer'));
  if (!check.valid) {
    throw new Error(check.error);
  }

  if (check.isOwnerHandle) {
    const ok = await verifyOwnerPasscode(input.ownerPasscode || '');
    if (!ok) {
      throw new Error('Valid Owner Passcode required to claim the Recess Arcade owner username.');
    }
  }

  const safeEmail = normalizeOptionalEmail(input.email ?? currentUser?.email ?? '');
  const handleRef = doc(db, 'usernames', check.handleKey);
  const userRef = doc(db, 'users', uid);
  const siteConfigRef = doc(db, 'siteConfig', 'public');

  const payload = {
    uid,
    username: check.canonical,
    avatarId: VALID_AVATARS.has(input.avatarId) ? input.avatarId : 'arcade',
    email: safeEmail,
    authType: input.authType === 'password' ? 'password' : 'google',
    role: check.isOwnerHandle ? 'owner' : 'player',
    theme: VALID_THEMES.has(input.theme) ? input.theme : 'dark',
    accent: VALID_ACCENTS.has(input.accent) ? input.accent : 'cyan',
    favorites: sanitizeGameIdList(input.favorites, 100),
    recentGameIds: sanitizeGameIdList(input.recentGameIds, 12),
    termsVersion: String(input.termsVersion || '2026-12-16').slice(0, 32),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await runTransaction(db, async (tx) => {
      const handleSnap = await tx.get(handleRef);
      if (handleSnap.exists() && handleSnap.data()?.uid !== uid) {
        throw new Error(`Username "${check.canonical}" is already taken.`);
      }

      if (check.isOwnerHandle) {
        const siteSnap = await tx.get(siteConfigRef);
        if (siteSnap.exists() && siteSnap.data()?.ownerUid !== uid) {
          throw new Error('The Recess Arcade owner account is already owned by another account.');
        }
        if (!siteSnap.exists()) {
          tx.set(siteConfigRef, {
            ownerUid: uid,
            maintenanceEnabled: false,
            maintenanceTitle: 'Recess Arcade Under Maintenance',
            maintenanceMessage: 'We are updating the arcade catalog and servers. Check back shortly.',
            announcementActive: false,
            announcementText: '',
            announcementTone: 'info',
            pinnedGameIds: [],
            updatedAt: serverTimestamp(),
          });
        }
      }

      if (!handleSnap.exists()) {
        tx.set(handleRef, {
          handleKey: check.handleKey,
          username: check.canonical,
          uid,
          createdAt: serverTimestamp(),
        });
      }

      tx.set(userRef, payload);
    });

    const created = await getDoc(userRef);
    return created.exists() ? created.data() : payload;
  } catch (error) {
    if (error?.message && !error.message.includes('Firestore Error')) {
      throw error;
    }
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateUserAccount(uid, patch = {}) {
  if (!uid) return null;
  const path = `users/${uid}`;
  const userRef = doc(db, 'users', uid);

  try {
    const existingSnap = await getDoc(userRef);
    const existingData = existingSnap.exists() ? existingSnap.data() : null;

    const safeUpdate = {
      updatedAt: serverTimestamp(),
    };

    if (patch.username !== undefined) {
      const check = validateUsernameInput(patch.username);
      if (!check.valid) {
        throw new Error(check.error);
      }

      const prevCheck = existingData?.username ? validateUsernameInput(existingData.username) : null;
      const changingHandle = !prevCheck?.valid || prevCheck.handleKey !== check.handleKey;

      if (check.isOwnerHandle && (!existingData || existingData.role !== 'owner')) {
        const ok = await verifyOwnerPasscode(patch.ownerPasscode || '');
        if (!ok) {
          throw new Error('Valid Owner Passcode required to claim Recess Arcade.');
        }
      }

      if (changingHandle) {
        const newHandleRef = doc(db, 'usernames', check.handleKey);
        const newHandleSnap = await getDoc(newHandleRef);
        if (newHandleSnap.exists() && newHandleSnap.data()?.uid !== uid) {
          throw new Error(`Username "${check.canonical}" is already taken.`);
        }

        if (check.isOwnerHandle) {
          const siteRef = doc(db, 'siteConfig', 'public');
          const siteSnap = await getDoc(siteRef);
          if (siteSnap.exists() && siteSnap.data()?.ownerUid !== uid) {
            throw new Error('The Recess Arcade owner account is already owned.');
          }
          if (!siteSnap.exists()) {
            await setDoc(siteRef, {
              ownerUid: uid,
              maintenanceEnabled: false,
              maintenanceTitle: 'Recess Arcade Under Maintenance',
              maintenanceMessage: 'We are updating the arcade catalog and servers. Check back shortly.',
              announcementActive: false,
              announcementText: '',
              announcementTone: 'info',
              pinnedGameIds: [],
              updatedAt: serverTimestamp(),
            });
          }
        }

        if (!newHandleSnap.exists()) {
          await setDoc(newHandleRef, {
            handleKey: check.handleKey,
            username: check.canonical,
            uid,
            createdAt: serverTimestamp(),
          });
        }
        if (prevCheck?.valid && prevCheck.handleKey !== check.handleKey) {
          try {
            await deleteDoc(doc(db, 'usernames', prevCheck.handleKey));
          } catch {
            // Ignore cleanup if missing
          }
        }
      }

      safeUpdate.username = check.canonical;
      safeUpdate.role = check.isOwnerHandle ? 'owner' : 'player';
    }

    if (patch.avatarId !== undefined && VALID_AVATARS.has(patch.avatarId)) {
      safeUpdate.avatarId = patch.avatarId;
    }
    if (patch.email !== undefined) {
      safeUpdate.email = normalizeOptionalEmail(patch.email);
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
    if (patch.visualQuality !== undefined && VALID_QUALITIES.has(patch.visualQuality)) {
      safeUpdate.visualQuality = patch.visualQuality;
    }
    if (patch.soundEffects !== undefined) {
      safeUpdate.soundEffects = Boolean(patch.soundEffects);
    }
    if (patch.soundVolume !== undefined) {
      const vol = Number(patch.soundVolume);
      if (Number.isFinite(vol)) {
        safeUpdate.soundVolume = Math.min(1, Math.max(0, vol));
      }
    }
    if (patch.playlists !== undefined) {
      safeUpdate.playlists = sanitizePlaylistsForCloud(patch.playlists);
    }
    if (patch.streakDays !== undefined) {
      const val = Math.floor(Number(patch.streakDays));
      if (Number.isFinite(val)) {
        safeUpdate.streakDays = Math.min(10000, Math.max(0, val));
      }
    }
    if (patch.lastPlayDate !== undefined) {
      safeUpdate.lastPlayDate = String(patch.lastPlayDate || '').trim().slice(0, 16);
    }
    if (patch.xp !== undefined) {
      const val = Math.floor(Number(patch.xp));
      if (Number.isFinite(val)) {
        safeUpdate.xp = Math.min(10000000, Math.max(0, val));
      }
    }
    if (patch.gamesPlayedCount !== undefined) {
      const val = Math.floor(Number(patch.gamesPlayedCount));
      if (Number.isFinite(val)) {
        safeUpdate.gamesPlayedCount = Math.min(1000000, Math.max(0, val));
      }
    }
    if (patch.termsVersion !== undefined) {
      safeUpdate.termsVersion = String(patch.termsVersion || '2026-12-16').slice(0, 32);
    }

    await updateDoc(userRef, safeUpdate);
    const updated = await getDoc(userRef);
    return updated.exists() ? updated.data() : null;
  } catch (error) {
    if (error?.message && !error.message.includes('Firestore Error')) {
      throw error;
    }
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteUserAccount(uid) {
  if (!uid) return;
  const path = `users/${uid}`;
  try {
    const existingSnap = await getDoc(doc(db, 'users', uid));
    const existingData = existingSnap.exists() ? existingSnap.data() : null;
    if (existingData?.username) {
      const check = validateUsernameInput(existingData.username);
      if (check.valid && !check.isOwnerHandle) {
        try {
          await deleteDoc(doc(db, 'usernames', check.handleKey));
        } catch {
          // Non-critical
        }
      }
    }
    await deleteDoc(doc(db, 'users', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// =========================================================================
// SITE CONFIG, ADMIN CATALOG MUTATIONS & NEWS POSTS
// =========================================================================

const DEFAULT_SITE_CONFIG = {
  ownerUid: '',
  maintenanceEnabled: false,
  maintenanceTitle: 'Recess Arcade Under Maintenance',
  maintenanceMessage: 'We are updating the arcade catalog and servers. Check back shortly.',
  announcementActive: false,
  announcementText: '',
  announcementTone: 'info',
  pinnedGameIds: [],
};

export function subscribeToSiteConfig(onData, onError) {
  const path = 'siteConfig/public';
  return onSnapshot(
    doc(db, 'siteConfig', 'public'),
    (snap) => {
      if (!snap.exists()) {
        onData({ ...DEFAULT_SITE_CONFIG });
        return;
      }
      const d = snap.data();
      onData({
        ownerUid: String(d.ownerUid || ''),
        maintenanceEnabled: Boolean(d.maintenanceEnabled),
        maintenanceTitle: String(d.maintenanceTitle || DEFAULT_SITE_CONFIG.maintenanceTitle),
        maintenanceMessage: String(d.maintenanceMessage || DEFAULT_SITE_CONFIG.maintenanceMessage),
        announcementActive: Boolean(d.announcementActive),
        announcementText: String(d.announcementText || ''),
        announcementTone: VALID_ANNOUNCEMENT_TONES.has(d.announcementTone) ? d.announcementTone : 'info',
        pinnedGameIds: sanitizeGameIdList(d.pinnedGameIds, 5),
      });
    },
    (error) => {
      if (onError) onError(error);
    }
  );
}

export async function adminUpdateSiteConfig(uid, patch = {}) {
  if (!uid) throw new Error('Owner authentication required.');
  const path = 'siteConfig/public';
  const ref = doc(db, 'siteConfig', 'public');
  try {
    const snap = await getDoc(ref);
    const curr = snap.exists() ? snap.data() : { ...DEFAULT_SITE_CONFIG, ownerUid: uid };
    const next = {
      ownerUid: curr.ownerUid || uid,
      maintenanceEnabled:
        patch.maintenanceEnabled !== undefined ? Boolean(patch.maintenanceEnabled) : Boolean(curr.maintenanceEnabled),
      maintenanceTitle: String(
        patch.maintenanceTitle !== undefined ? patch.maintenanceTitle : curr.maintenanceTitle || DEFAULT_SITE_CONFIG.maintenanceTitle
      ).slice(0, 120),
      maintenanceMessage: String(
        patch.maintenanceMessage !== undefined ? patch.maintenanceMessage : curr.maintenanceMessage || DEFAULT_SITE_CONFIG.maintenanceMessage
      ).slice(0, 600),
      announcementActive:
        patch.announcementActive !== undefined ? Boolean(patch.announcementActive) : Boolean(curr.announcementActive),
      announcementText: String(
        patch.announcementText !== undefined ? patch.announcementText : curr.announcementText || ''
      ).slice(0, 320),
      announcementTone: VALID_ANNOUNCEMENT_TONES.has(patch.announcementTone)
        ? patch.announcementTone
        : VALID_ANNOUNCEMENT_TONES.has(curr.announcementTone)
          ? curr.announcementTone
          : 'info',
      pinnedGameIds:
        patch.pinnedGameIds !== undefined
          ? sanitizeGameIdList(patch.pinnedGameIds, 5)
          : sanitizeGameIdList(curr.pinnedGameIds, 5),
      updatedAt: serverTimestamp(),
    };

    if (!snap.exists()) {
      await setDoc(ref, next);
    } else {
      await updateDoc(ref, next);
    }
    return next;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeToCustomGames(onData, onError) {
  const path = 'customGames';
  const q = query(collection(db, 'customGames'), limit(200));
  return onSnapshot(
    q,
    (snap) => {
      const list = [];
      snap.forEach((docSnap) => {
        const d = docSnap.data();
        if (d?.id && d?.title && d?.gameUrl) {
          list.push({
            id: d.id,
            title: d.title,
            category: d.category || 'Arcade',
            players: d.players || '1 Player',
            difficulty: d.difficulty || 'Arcade',
            featured: Boolean(d.featured),
            imageFit: d.imageFit || 'cover',
            description: d.description || '',
            tip: d.tip || '',
            note: d.note || '',
            thumbnail: d.thumbnail || '',
            externalUrl: d.gameUrl,
            iframe: {
              src: d.gameUrl,
              title: d.title,
              allow: 'fullscreen; autoplay; encrypted-media; pointer-lock; gamepad',
            },
            isCustomAdminGame: true,
          });
        }
      });
      onData(list);
    },
    (error) => {
      if (onError) onError(error);
    }
  );
}

export function subscribeToRemovedGames(onData, onError) {
  const q = query(collection(db, 'removedGames'), limit(300));
  return onSnapshot(
    q,
    (snap) => {
      const list = [];
      snap.forEach((docSnap) => {
        const d = docSnap.data();
        if (d?.gameId) {
          list.push(d);
        }
      });
      onData(list);
    },
    (error) => {
      if (onError) onError(error);
    }
  );
}

function slugifyGameId(title) {
  const base = String(title || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return base || `game-${Date.now()}`;
}

export async function adminAddCustomGame(uid, input = {}) {
  if (!uid) throw new Error('Owner sign-in required.');
  const title = String(input.title || '').trim().slice(0, 80);
  const gameUrl = String(input.gameUrl || '').trim().slice(0, 1000);
  if (!title) throw new Error('Game title is required.');
  if (!gameUrl) throw new Error('Game embed URL or path is required.');

  const slug = `${slugifyGameId(title)}-${Date.now().toString(36).slice(-4)}`;
  const path = `customGames/${slug}`;
  const payload = {
    id: slug,
    title,
    category: String(input.category || 'Arcade').trim().slice(0, 40) || 'Arcade',
    players: String(input.players || '1 Player').trim().slice(0, 32) || '1 Player',
    difficulty: String(input.difficulty || 'Arcade').trim().slice(0, 32) || 'Arcade',
    description:
      String(input.description || '').trim().slice(0, 600) ||
      `Play ${title} directly inside Recess Arcade.`,
    thumbnail: String(input.thumbnail || '').trim().slice(0, 500),
    gameUrl,
    tip: String(input.tip || '').trim().slice(0, 300),
    note: String(input.note || '').trim().slice(0, 300),
    imageFit: ['cover', 'contain', 'portrait'].includes(input.imageFit) ? input.imageFit : 'cover',
    featured: Boolean(input.featured),
    createdByUid: uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'customGames', slug), payload);
    return payload;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function adminRemoveGame(uid, game) {
  if (!uid || !game?.id) throw new Error('Owner sign-in and game required.');
  const path = `removedGames/${game.id}`;
  try {
    await setDoc(doc(db, 'removedGames', game.id), {
      gameId: game.id,
      title: String(game.title || game.id).slice(0, 80),
      category: String(game.category || 'Arcade').slice(0, 40),
      wasCustom: Boolean(game.isCustomAdminGame),
      removedByUid: uid,
      removedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function adminRestoreRemovedGame(gameId) {
  if (!gameId) return;
  const path = `removedGames/${gameId}`;
  try {
    await deleteDoc(doc(db, 'removedGames', gameId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeToNewsPosts(onData, onError) {
  const q = query(collection(db, 'newsPosts'), orderBy('createdAt', 'desc'), limit(50));
  return onSnapshot(
    q,
    (snap) => {
      const list = [];
      snap.forEach((docSnap) => {
        list.push({ id: docSnap.id, ...docSnap.data(), isCloudPost: true });
      });
      onData(list);
    },
    (error) => {
      if (onError) onError(error);
    }
  );
}

export async function adminPublishNewsPost(uid, input = {}) {
  if (!uid) throw new Error('Owner sign-in required.');
  const title = String(input.title || '').trim().slice(0, 120);
  const summary = String(input.summary || '').trim().slice(0, 400);
  if (!title || !summary) throw new Error('Title and summary are required.');

  const id = `news-${Date.now().toString(36)}`;
  const path = `newsPosts/${id}`;
  const items = Array.isArray(input.items)
    ? input.items
        .map((line) => String(line || '').trim().slice(0, 200))
        .filter(Boolean)
        .slice(0, 8)
    : [];

  const dateLabel =
    String(input.date || '').trim().slice(0, 40) ||
    new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  const payload = {
    id,
    date: dateLabel,
    area: String(input.area || 'Site Update').trim().slice(0, 48) || 'Site Update',
    title,
    summary,
    items,
    authorUid: uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'newsPosts', id), payload);
    return payload;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function adminDeleteNewsPost(postId) {
  if (!postId) return;
  const path = `newsPosts/${postId}`;
  try {
    await deleteDoc(doc(db, 'newsPosts', postId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function adminFetchRegisteredHandles() {
  const path = 'usernames';
  try {
    const q = query(collection(db, 'usernames'), limit(200));
    const snap = await getDocs(q);
    const list = [];
    snap.forEach((docSnap) => list.push(docSnap.data()));
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

// =========================================================================
// GLOBAL LIKES, DISLIKES & PUBLIC COMMENTS
// =========================================================================

function normalizeStatsDoc(gameId, data) {
  return {
    gameId,
    likesCount: typeof data?.likesCount === 'number' ? data.likesCount : 0,
    dislikesCount: typeof data?.dislikesCount === 'number' ? data.dislikesCount : 0,
    commentsCount: typeof data?.commentsCount === 'number' ? data.commentsCount : 0,
    playsCount: typeof data?.playsCount === 'number' ? data.playsCount : 0,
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

  const safeName = authorName === OWNER_DISPLAY_NAME ? OWNER_DISPLAY_NAME : sanitizeUsername(authorName);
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
  const safeName = authorName === OWNER_DISPLAY_NAME ? OWNER_DISPLAY_NAME : sanitizeUsername(authorName);
  try {
    await updateDoc(doc(db, 'games', gameId, 'comments', commentId), {
      text: cleanedText,
      authorName: safeName,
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

// =========================================================================
// PLAY COUNTS, BROKEN GAME REPORTS, GAME REQUESTS & LIVE PRESENCE
// =========================================================================

export async function incrementGamePlayCount(gameId) {
  if (!gameId || !auth.currentUser) return null;
  const safeId = String(gameId).trim().slice(0, 64);
  if (!safeId) return null;
  const path = `games/${safeId}`;
  const gameRef = doc(db, 'games', safeId);

  try {
    return await runTransaction(db, async (tx) => {
      const snap = await tx.get(gameRef);
      if (!snap.exists()) {
        const next = {
          gameId: safeId,
          likesCount: 0,
          dislikesCount: 0,
          commentsCount: 0,
          playsCount: 1,
        };
        tx.set(gameRef, { ...next, updatedAt: serverTimestamp() });
        return next;
      }
      const curr = normalizeStatsDoc(safeId, snap.data());
      const nextPlays = curr.playsCount + 1;
      tx.update(gameRef, {
        playsCount: nextPlays,
        updatedAt: serverTimestamp(),
      });
      return { ...curr, playsCount: nextPlays };
    });
  } catch (error) {
    // Non-fatal counter update; log cleanly without crashing gameplay
    console.warn('Could not update play counter:', path, error?.message || error);
    return null;
  }
}

export async function submitGameReport({ gameId, gameTitle, reason, note = '', reporterUid, reporterName = '' }) {
  if (!reporterUid) {
    throw new Error('Sign in with your Recess Arcade account to submit a report.');
  }
  const safeGameId = String(gameId || '').trim().slice(0, 64);
  const safeTitle = String(gameTitle || safeGameId).trim().slice(0, 80);
  const safeReason = VALID_REPORT_REASONS.has(reason) ? reason : 'other';
  if (!safeGameId) throw new Error('Game ID is required.');

  const reportRef = doc(collection(db, 'gameReports'));
  const path = `gameReports/${reportRef.id}`;
  const payload = {
    id: reportRef.id,
    gameId: safeGameId,
    gameTitle: safeTitle || safeGameId,
    reason: safeReason,
    note: String(note || '').trim().slice(0, 400),
    reporterUid,
    reporterName: String(reporterName || 'Player').trim().slice(0, 24),
    status: 'open',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(reportRef, payload);
    return payload;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeToGameReports(onData, onError) {
  const q = query(collection(db, 'gameReports'), orderBy('createdAt', 'desc'), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      const list = [];
      snap.forEach((docSnap) => list.push({ id: docSnap.id, ...docSnap.data() }));
      onData(list);
    },
    (error) => {
      if (onError) onError(error);
    }
  );
}

export async function adminUpdateReportStatus(reportId, status) {
  if (!reportId || !VALID_REPORT_STATUSES.has(status)) return;
  const path = `gameReports/${reportId}`;
  try {
    await updateDoc(doc(db, 'gameReports', reportId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminDeleteGameReport(reportId) {
  if (!reportId) return;
  const path = `gameReports/${reportId}`;
  try {
    await deleteDoc(doc(db, 'gameReports', reportId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function submitGameRequest({
  title,
  category = 'Arcade',
  gameUrl = '',
  thumbnail = '',
  notes = '',
  requesterUid,
  requesterName = 'Player',
}) {
  if (!requesterUid) {
    throw new Error('Sign in with your Recess Arcade account to request a game.');
  }
  const safeTitle = String(title || '').trim().slice(0, 80);
  if (!safeTitle) throw new Error('Enter the name of the game you want.');

  const reqRef = doc(collection(db, 'gameRequests'));
  const path = `gameRequests/${reqRef.id}`;
  const payload = {
    id: reqRef.id,
    title: safeTitle,
    category: String(category || 'Arcade').trim().slice(0, 40) || 'Arcade',
    gameUrl: String(gameUrl || '').trim().slice(0, 1000),
    thumbnail: String(thumbnail || '').trim().slice(0, 500),
    notes: String(notes || '').trim().slice(0, 400),
    requesterUid,
    requesterName: String(requesterName || 'Player').trim().slice(0, 24),
    status: 'pending',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(reqRef, payload);
    return payload;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeToGameRequests(onData, onError) {
  const q = query(collection(db, 'gameRequests'), orderBy('createdAt', 'desc'), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      const list = [];
      snap.forEach((docSnap) => list.push({ id: docSnap.id, ...docSnap.data() }));
      onData(list);
    },
    (error) => {
      if (onError) onError(error);
    }
  );
}

export async function adminUpdateRequestStatus(requestId, status) {
  if (!requestId || !VALID_REQUEST_STATUSES.has(status)) return;
  const path = `gameRequests/${requestId}`;
  try {
    await updateDoc(doc(db, 'gameRequests', requestId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminDeleteGameRequest(requestId) {
  if (!requestId) return;
  const path = `gameRequests/${requestId}`;
  try {
    await deleteDoc(doc(db, 'gameRequests', requestId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function upsertPresenceHeartbeat(uid, activeGameId = '') {
  if (!uid) return;
  const safeUid = String(uid).trim().slice(0, 128);
  if (!safeUid) return;
  try {
    await setDoc(doc(db, 'presence', safeUid), {
      sessionId: safeUid,
      activeGameId: String(activeGameId || '').trim().slice(0, 64),
      lastSeen: serverTimestamp(),
    });
  } catch {
    // Non-critical heartbeat
  }
}

export async function fetchOnlinePlayersCount() {
  try {
    const cutoff = Timestamp.fromMillis(Date.now() - 5 * 60 * 1000);
    const q = query(
      collection(db, 'presence'),
      where('lastSeen', '>=', cutoff),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.size;
  } catch {
    return 0;
  }
}
