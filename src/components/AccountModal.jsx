import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Cloud,
  Crown,
  Gamepad2,
  KeyRound,
  LogIn,
  LogOut,
  Mail,
  RefreshCw,
  ShieldCheck,
  Trash2,
  UserPlus,
  X,
  Flame,
  Trophy,
  Award,
} from 'lucide-react';
import {
  AVATAR_PRESETS,
  OWNER_DISPLAY_NAME,
  sanitizeUsername,
  validateUsernameInput,
} from '../utils/firebase.js';
import { getEarnedBadges, getLevelFromXp, DEFAULT_PROGRESS } from '../utils/storage.js';

export default function AccountModal({
  isOpen,
  authReady,
  authUser,
  userProfile,
  isSiteOwner = false,
  accountBusy,
  accountError,
  favoritesCount = 0,
  recentCount = 0,
  playlistsCount = 0,
  playerProgress = DEFAULT_PROGRESS,
  cloudSyncState = 'idle',
  onSignInUsername,
  onRegisterUsername,
  onForgotPassword,
  onChangePassword,
  onSignInGoogle,
  onCreateAccount,
  onUpdateProfile,
  onSyncNow,
  onSignOut,
  onDeleteAccount,
  onOpenAdminPanel,
  onClose,
}) {
  const [authTab, setAuthTab] = useState('login'); // 'login' | 'signup' | 'forgot'
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [optionalEmailInput, setOptionalEmailInput] = useState('');
  const [ownerPasscodeInput, setOwnerPasscodeInput] = useState('');
  const [forgotInput, setForgotInput] = useState('');
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [confirmNewPasswordInput, setConfirmNewPasswordInput] = useState('');
  const [avatarId, setAvatarId] = useState('arcade');

  const [formError, setFormError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const usernameCheck = validateUsernameInput(usernameInput);
  const needsOwnerPasscode =
    usernameCheck.isOwnerHandle && (!userProfile || userProfile.role !== 'owner');

  useEffect(() => {
    if (!isOpen) {
      setFormError('');
      setStatusMessage('');
      setConfirmDelete(false);
      setPasswordInput('');
      setOwnerPasscodeInput('');
      setForgotInput('');
      setShowChangePassword(false);
      setNewPasswordInput('');
      setConfirmNewPasswordInput('');
      if (authTab === 'forgot') setAuthTab('login');
      return undefined;
    }

    if (userProfile) {
      setUsernameInput(userProfile.username || '');
      setOptionalEmailInput(userProfile.email || '');
      setAvatarId(userProfile.avatarId || 'arcade');
    } else if (authUser) {
      setUsernameInput(
        sanitizeUsername(authUser.displayName || authUser.email?.split('@')[0] || 'ArcadePlayer')
      );
      setOptionalEmailInput(
        authUser.email && !authUser.email.endsWith('@users.recessarcade.app')
          ? authUser.email
          : ''
      );
      setAvatarId('arcade');
    } else {
      setUsernameInput('');
      setOptionalEmailInput('');
      setAvatarId('arcade');
    }

    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, authUser, userProfile, onClose]);

  const activeAvatar =
    AVATAR_PRESETS.find((a) => a.id === avatarId) || AVATAR_PRESETS[0];

  const handleSignedOutSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setStatusMessage('');

    const check = validateUsernameInput(usernameInput);
    if (!check.valid) {
      setFormError(check.error);
      return;
    }
    if (!passwordInput || passwordInput.length < 6) {
      setFormError('Password must be at least 6 characters.');
      return;
    }
    if (check.isOwnerHandle && !ownerPasscodeInput.trim()) {
      setFormError('Owner Passcode is required for the Recess Arcade owner account.');
      return;
    }

    if (authTab === 'signup') {
      const ok = await onRegisterUsername?.({
        username: check.canonical,
        password: passwordInput,
        optionalEmail: optionalEmailInput.trim(),
        avatarId,
        ownerPasscode: ownerPasscodeInput,
      });
      if (ok) {
        setStatusMessage(`Account "${check.canonical}" created and signed in!`);
        setPasswordInput('');
        setOwnerPasscodeInput('');
      }
    } else {
      const ok = await onSignInUsername?.({
        username: check.canonical,
        password: passwordInput,
        ownerPasscode: ownerPasscodeInput,
      });
      if (ok) {
        setStatusMessage(`Welcome back, ${check.canonical}!`);
        setPasswordInput('');
        setOwnerPasscodeInput('');
      }
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setStatusMessage('');
    const target = forgotInput.trim();
    if (!target) {
      setFormError('Enter your username or email address.');
      return;
    }
    const res = await onForgotPassword?.(target);
    if (res?.message) {
      if (res.sent) {
        setStatusMessage(res.message);
      } else {
        setFormError(res.message);
      }
    }
  };

  const handleChangePasswordSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setStatusMessage('');
    if (!newPasswordInput || newPasswordInput.length < 6) {
      setFormError('New password must be at least 6 characters long.');
      return;
    }
    if (newPasswordInput !== confirmNewPasswordInput) {
      setFormError('New passwords do not match.');
      return;
    }
    const ok = await onChangePassword?.(newPasswordInput);
    if (ok) {
      setStatusMessage('Password updated successfully!');
      setNewPasswordInput('');
      setConfirmNewPasswordInput('');
      setShowChangePassword(false);
    }
  };

  const handleSubmitProfile = async (e) => {
    e.preventDefault();
    setFormError('');
    setStatusMessage('');

    const check = validateUsernameInput(usernameInput);
    if (!check.valid) {
      setFormError(check.error);
      return;
    }

    if (check.isOwnerHandle && userProfile?.role !== 'owner' && !ownerPasscodeInput.trim()) {
      setFormError('Enter the Owner Passcode to switch to the Recess Arcade owner account.');
      return;
    }

    if (!userProfile) {
      const ok = await onCreateAccount?.({
        username: check.canonical,
        email: optionalEmailInput.trim(),
        avatarId,
        ownerPasscode: ownerPasscodeInput,
      });
      if (ok) {
        setStatusMessage('Recess Arcade account created and synced to the cloud!');
        setOwnerPasscodeInput('');
      }
    } else {
      const ok = await onUpdateProfile?.({
        username: check.canonical,
        email: optionalEmailInput.trim(),
        avatarId,
        ownerPasscode: ownerPasscodeInput,
      });
      if (ok) {
        setStatusMessage('Account profile updated.');
        setOwnerPasscodeInput('');
      }
    }
  };

  const handleManualSync = async () => {
    setStatusMessage('');
    const ok = await onSyncNow?.();
    if (ok) {
      setStatusMessage('Favorites, recent plays, and appearance synced with your cloud account.');
    }
  };

  const handleConfirmDelete = async () => {
    setStatusMessage('');
    await onDeleteAccount?.();
    setConfirmDelete(false);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="account-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="account-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose?.();
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-lg max-h-[90vh] flex flex-col rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/12 accent-border-panel shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/75 dark:bg-slate-950/65 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-10 h-10 rounded-xl bg-gradient-to-br ${activeAvatar.bg} text-white flex items-center justify-center shadow-sm shrink-0`}
                >
                  {isSiteOwner ? (
                    <Crown className="w-5 h-5" aria-hidden="true" />
                  ) : (
                    <Gamepad2 className="w-5 h-5" aria-hidden="true" />
                  )}
                </div>
                <div className="min-w-0">
                  <h2
                    id="account-modal-title"
                    className="font-display text-lg font-bold text-slate-900 dark:text-slate-50"
                  >
                    Recess Arcade Account
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {authUser
                      ? userProfile
                        ? `Signed in as ${userProfile.username}`
                        : 'Finish creating your Recess Arcade profile'
                      : 'Sign in with Username & Password — no email required'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close account modal"
                className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5">
              {(accountError || formError) && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/45 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-200"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span className="break-words">{formError || accountError}</span>
                </div>
              )}

              {statusMessage && (
                <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/45 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-700 dark:text-emerald-200">
                  <Check className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{statusMessage}</span>
                </div>
              )}

              {!authReady ? (
                <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                  Checking account session...
                </div>
              ) : !authUser ? (
                <div className="space-y-5">
                  {/* Sign In vs Create Account Switcher */}
                  <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => {
                        setAuthTab('login');
                        setFormError('');
                      }}
                      className={`py-2 px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                        authTab === 'login'
                          ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAuthTab('signup');
                        setFormError('');
                      }}
                      className={`py-2 px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                        authTab === 'signup'
                          ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      Create Account
                    </button>
                  </div>

                  {authTab === 'forgot' ? (
                    <form onSubmit={handleForgotSubmit} className="space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                          Reset Password
                        </h3>
                        <button
                          type="button"
                          onClick={() => {
                            setAuthTab('login');
                            setFormError('');
                            setStatusMessage('');
                          }}
                          className="inline-flex items-center gap-1 text-xs font-semibold accent-fg hover:underline cursor-pointer"
                        >
                          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Back to Sign In</span>
                        </button>
                      </div>

                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        Enter your account email to receive a password reset link, or enter your username to check account recovery options.
                      </p>

                      <div>
                        <label
                          htmlFor="auth-forgot-input"
                          className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                        >
                          Email or Username
                        </label>
                        <input
                          id="auth-forgot-input"
                          type="text"
                          value={forgotInput}
                          onChange={(e) => setForgotInput(e.target.value)}
                          placeholder="you@example.com or ArcadeLegend_99"
                          className="w-full px-3.5 py-2.5 min-h-[42px] text-sm rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={accountBusy}
                        className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl accent-solid-btn text-sm font-bold cursor-pointer disabled:opacity-50"
                      >
                        <KeyRound className="w-4 h-4" aria-hidden="true" />
                        <span>{accountBusy ? 'Checking...' : 'Recover Account / Send Reset'}</span>
                      </button>
                    </form>
                  ) : (
                  <form onSubmit={handleSignedOutSubmit} className="space-y-3.5">
                    <div>
                      <label
                        htmlFor="auth-username-input"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                      >
                        Username
                      </label>
                      <input
                        id="auth-username-input"
                        type="text"
                        autoComplete="username"
                        value={usernameInput}
                        onChange={(e) => setUsernameInput(e.target.value)}
                        maxLength={20}
                        placeholder="ArcadeLegend_99"
                        className="w-full px-3.5 py-2.5 min-h-[42px] text-sm rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                      />
                      <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                        {usernameInput && !usernameCheck.valid ? (
                          <span className="text-rose-500 font-medium">{usernameCheck.error}</span>
                        ) : usernameCheck.isOwnerHandle ? (
                          <span className="text-amber-500 font-semibold">
                            Owner account detected — requires Owner Passcode.
                          </span>
                        ) : (
                          <span>
                            3–20 characters · Letters, numbers &amp; underscore (_) only · No spaces or special characters
                          </span>
                        )}
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <label
                          htmlFor="auth-password-input"
                          className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                        >
                          Password
                        </label>
                        {authTab === 'login' && (
                          <button
                            type="button"
                            onClick={() => {
                              setAuthTab('forgot');
                              setForgotInput(usernameInput.trim());
                              setFormError('');
                              setStatusMessage('');
                            }}
                            className="text-[11px] font-semibold accent-fg hover:underline cursor-pointer"
                          >
                            Forgot password?
                          </button>
                        )}
                      </div>
                      <input
                        id="auth-password-input"
                        type="password"
                        autoComplete={authTab === 'signup' ? 'new-password' : 'current-password'}
                        value={passwordInput}
                        onChange={(e) => setPasswordInput(e.target.value)}
                        placeholder={authTab === 'signup' ? 'At least 6 characters' : 'Enter your password'}
                        className="w-full px-3.5 py-2.5 min-h-[42px] text-sm rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                      />
                    </div>

                    {usernameCheck.isOwnerHandle && (
                      <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/35 border border-amber-300/70 dark:border-amber-700/60 space-y-1.5">
                        <label
                          htmlFor="auth-owner-passcode"
                          className="flex items-center gap-1.5 text-xs font-bold text-amber-800 dark:text-amber-300"
                        >
                          <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Owner Passcode ({OWNER_DISPLAY_NAME})</span>
                        </label>
                        <input
                          id="auth-owner-passcode"
                          type="password"
                          value={ownerPasscodeInput}
                          onChange={(e) => setOwnerPasscodeInput(e.target.value)}
                          placeholder="Enter owner passcode"
                          className="w-full px-3 py-2 min-h-[38px] text-sm rounded-lg bg-white dark:bg-slate-950 border border-amber-300 dark:border-amber-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
                        />
                      </div>
                    )}

                    {authTab === 'signup' && (
                      <>
                        <div>
                          <label
                            htmlFor="auth-optional-email"
                            className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                          >
                            <Mail className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                            <span>Email (Optional — not required)</span>
                          </label>
                          <input
                            id="auth-optional-email"
                            type="email"
                            autoComplete="email"
                            value={optionalEmailInput}
                            onChange={(e) => setOptionalEmailInput(e.target.value)}
                            placeholder="Optional recovery email"
                            className="w-full px-3.5 py-2 min-h-[40px] text-sm rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                          />
                        </div>

                        <div>
                          <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                            Pick Avatar Badge
                          </div>
                          <div className="grid grid-cols-6 gap-2">
                            {AVATAR_PRESETS.map((preset) => {
                              const selected = avatarId === preset.id;
                              return (
                                <button
                                  key={preset.id}
                                  type="button"
                                  onClick={() => setAvatarId(preset.id)}
                                  aria-label={preset.label}
                                  aria-pressed={selected}
                                  className={`p-2 rounded-xl border flex flex-col items-center gap-1 transition-all cursor-pointer ${
                                    selected
                                      ? 'accent-soft-box ring-2 ring-cyan-500/40'
                                      : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800'
                                  }`}
                                >
                                  <span
                                    className={`w-6 h-6 rounded-lg bg-gradient-to-br ${preset.bg} flex items-center justify-center text-white`}
                                  >
                                    <Gamepad2 className="w-3 h-3" aria-hidden="true" />
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </>
                    )}

                    <button
                      type="submit"
                      disabled={accountBusy}
                      className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl accent-solid-btn text-sm font-bold cursor-pointer disabled:opacity-50"
                    >
                      {authTab === 'signup' ? (
                        <>
                          <UserPlus className="w-4 h-4" aria-hidden="true" />
                          <span>{accountBusy ? 'Creating Account...' : 'Create Account'}</span>
                        </>
                      ) : (
                        <>
                          <LogIn className="w-4 h-4" aria-hidden="true" />
                          <span>{accountBusy ? 'Signing In...' : 'Sign In'}</span>
                        </>
                      )}
                    </button>
                  </form>
                  )}

                  <div className="relative flex items-center py-1">
                    <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
                    <span className="shrink mx-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                      Or
                    </span>
                    <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
                  </div>

                  <button
                    type="button"
                    disabled={accountBusy}
                    onClick={onSignInGoogle}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 cursor-pointer disabled:opacity-50"
                  >
                    <Cloud className="w-4 h-4 accent-fg" aria-hidden="true" />
                    <span>Continue with Google</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-5">
                  {/* Account Preview Banner */}
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div
                        className={`w-12 h-12 rounded-xl bg-gradient-to-br ${activeAvatar.bg} text-white flex items-center justify-center shadow-md shrink-0`}
                      >
                        {isSiteOwner ? (
                          <Crown className="w-6 h-6" aria-hidden="true" />
                        ) : (
                          <Gamepad2 className="w-6 h-6" aria-hidden="true" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-display text-base font-bold text-slate-900 dark:text-white truncate">
                            {usernameInput.trim() || 'ArcadePlayer'}
                          </span>
                          {isSiteOwner && (
                            <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-600 dark:text-amber-300 text-[10px] font-bold uppercase tracking-wider shrink-0">
                              Owner
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                          {optionalEmailInput.trim()
                            ? optionalEmailInput.trim()
                            : 'Username & Password Account'}
                        </div>
                      </div>
                    </div>

                    {userProfile && (
                      <div className="text-right shrink-0">
                        <div className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                          {cloudSyncState === 'saving'
                            ? 'Saving...'
                            : cloudSyncState === 'error'
                              ? 'Sync Retry Pending'
                              : 'Auto Cloud Save On'}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                          {favoritesCount} fav · {recentCount} recent
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Streaks, Level, XP & Earned Badges */}
                  {(() => {
                    const levelInfo = getLevelFromXp(playerProgress?.xp || 0);
                    const badges = getEarnedBadges(playerProgress, favoritesCount, playlistsCount);
                    const earnedCount = badges.filter((b) => b.earned).length;
                    return (
                      <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3.5">
                        <div className="grid grid-cols-3 gap-2.5">
                          <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                            <div className="flex items-center gap-1 text-[10px] font-semibold text-amber-600 dark:text-amber-400">
                              <Flame className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Streak</span>
                            </div>
                            <div className="font-display text-lg font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                              {playerProgress?.streakDays || 0}d
                            </div>
                          </div>
                          <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                            <div className="flex items-center gap-1 text-[10px] font-semibold accent-fg">
                              <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Level</span>
                            </div>
                            <div className="font-display text-lg font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                              Lv {levelInfo.level}
                            </div>
                          </div>
                          <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                            <div className="flex items-center gap-1 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                              <Gamepad2 className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Plays</span>
                            </div>
                            <div className="font-display text-lg font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                              {playerProgress?.gamesPlayedCount || 0}
                            </div>
                          </div>
                        </div>

                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
                            <span>XP Progress</span>
                            <span>
                              {levelInfo.currentXp}/{levelInfo.xpPerLevel} XP ({levelInfo.totalXp} total)
                            </span>
                          </div>
                          <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                            <div
                              style={{ width: `${levelInfo.progressPct}%` }}
                              className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-emerald-400 transition-[width] duration-300"
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-700 dark:text-slate-200">
                            <Award className="w-3.5 h-3.5 accent-fg" aria-hidden="true" />
                            <span>Badges ({earnedCount}/{badges.length})</span>
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                            {badges.map((badge) => (
                              <div
                                key={badge.id}
                                title={badge.description}
                                className={`px-2 py-1.5 rounded-lg border text-[10px] font-semibold truncate ${
                                  badge.earned
                                    ? 'accent-soft-box'
                                    : 'bg-white/60 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500'
                                }`}
                              >
                                {badge.title}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                  {isSiteOwner && onOpenAdminPanel && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose?.();
                        onOpenAdminPanel();
                      }}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs sm:text-sm font-bold cursor-pointer shadow-sm"
                    >
                      <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                      <span>Open Owner Admin Panel</span>
                    </button>
                  )}

                  {/* Create / Edit Profile Form */}
                  <form onSubmit={handleSubmitProfile} className="space-y-4">
                    <div>
                      <label
                        htmlFor="recess-username-input"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                      >
                        Recess Arcade Username (3–20 chars, no spaces/symbols)
                      </label>
                      <input
                        id="recess-username-input"
                        type="text"
                        value={usernameInput}
                        onChange={(e) => setUsernameInput(e.target.value)}
                        maxLength={20}
                        placeholder="ArcadeLegend"
                        className="w-full px-3.5 py-2.5 min-h-[42px] text-sm rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                      />
                      {usernameInput && !usernameCheck.valid && (
                        <p className="mt-1 text-[11px] text-rose-500 font-medium">
                          {usernameCheck.error}
                        </p>
                      )}
                    </div>

                    {needsOwnerPasscode && (
                      <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/35 border border-amber-300/70 dark:border-amber-700/60 space-y-1.5">
                        <label
                          htmlFor="profile-owner-passcode"
                          className="flex items-center gap-1.5 text-xs font-bold text-amber-800 dark:text-amber-300"
                        >
                          <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Owner Passcode to Claim {OWNER_DISPLAY_NAME}</span>
                        </label>
                        <input
                          id="profile-owner-passcode"
                          type="password"
                          value={ownerPasscodeInput}
                          onChange={(e) => setOwnerPasscodeInput(e.target.value)}
                          placeholder="Enter owner passcode"
                          className="w-full px-3 py-2 min-h-[38px] text-sm rounded-lg bg-white dark:bg-slate-950 border border-amber-300 dark:border-amber-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
                        />
                      </div>
                    )}

                    <div>
                      <label
                        htmlFor="recess-email-input"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                      >
                        Recovery Email (Optional)
                      </label>
                      <input
                        id="recess-email-input"
                        type="email"
                        value={optionalEmailInput}
                        onChange={(e) => setOptionalEmailInput(e.target.value)}
                        placeholder="Optional email address"
                        className="w-full px-3.5 py-2 min-h-[40px] text-sm rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                      />
                    </div>

                    <div>
                      <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                        Console Avatar Badge
                      </div>
                      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                        {AVATAR_PRESETS.map((preset) => {
                          const selected = avatarId === preset.id;
                          return (
                            <button
                              key={preset.id}
                              type="button"
                              onClick={() => setAvatarId(preset.id)}
                              aria-label={preset.label}
                              aria-pressed={selected}
                              className={`p-2 rounded-xl border flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                                selected
                                  ? 'accent-soft-box ring-2 ring-cyan-500/40'
                                  : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                              }`}
                            >
                              <span
                                className={`w-7 h-7 rounded-lg bg-gradient-to-br ${preset.bg} flex items-center justify-center text-white`}
                              >
                                <Gamepad2 className="w-3.5 h-3.5" aria-hidden="true" />
                              </span>
                              <span className="text-[10px] font-semibold truncate w-full text-center">
                                {preset.label.split(' ')[0]}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={accountBusy}
                      className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl accent-solid-btn text-sm font-bold cursor-pointer disabled:opacity-50"
                    >
                      {userProfile ? (
                        <>
                          <Check className="w-4 h-4" aria-hidden="true" />
                          <span>{accountBusy ? 'Saving...' : 'Save Account Profile'}</span>
                        </>
                      ) : (
                        <>
                          <UserPlus className="w-4 h-4" aria-hidden="true" />
                          <span>{accountBusy ? 'Creating Account...' : 'Create Recess Arcade Account'}</span>
                        </>
                      )}
                    </button>
                  </form>

                  <hr className="border-slate-200 dark:border-slate-800" />

                  {/* Signed-in Password Change option */}
                  {userProfile && (
                    <div className="space-y-3">
                      {!showChangePassword ? (
                        <button
                          type="button"
                          onClick={() => {
                            setShowChangePassword(true);
                            setFormError('');
                            setStatusMessage('');
                          }}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-cyan-600 dark:hover:text-cyan-400 cursor-pointer"
                        >
                          <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Change Password</span>
                        </button>
                      ) : (
                        <form
                          onSubmit={handleChangePasswordSubmit}
                          className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2.5"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                              Set New Password
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setShowChangePassword(false);
                                setNewPasswordInput('');
                                setConfirmNewPasswordInput('');
                              }}
                              className="text-[11px] text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                          <input
                            type="password"
                            autoComplete="new-password"
                            value={newPasswordInput}
                            onChange={(e) => setNewPasswordInput(e.target.value)}
                            placeholder="New password (6+ chars)"
                            className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                          />
                          <input
                            type="password"
                            autoComplete="new-password"
                            value={confirmNewPasswordInput}
                            onChange={(e) => setConfirmNewPasswordInput(e.target.value)}
                            placeholder="Confirm new password"
                            className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                          />
                          <button
                            type="submit"
                            disabled={accountBusy}
                            className="px-3.5 py-2 rounded-lg accent-solid-btn text-xs font-bold cursor-pointer disabled:opacity-50"
                          >
                            {accountBusy ? 'Updating...' : 'Update Password'}
                          </button>
                        </form>
                      )}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2.5">
                    {userProfile && (
                      <button
                        type="button"
                        disabled={accountBusy}
                        onClick={handleManualSync}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100 cursor-pointer disabled:opacity-50"
                      >
                        <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Sync Cloud Save</span>
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={accountBusy}
                      onClick={onSignOut}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer ml-auto"
                    >
                      <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Sign Out</span>
                    </button>
                  </div>

                  {userProfile && (
                    <div className="pt-1">
                      {!confirmDelete ? (
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(true)}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-500 hover:underline cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Delete Cloud Account Data</span>
                        </button>
                      ) : (
                        <div className="p-3.5 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 space-y-2.5">
                          <p className="text-xs text-rose-800 dark:text-rose-200">
                            This deletes your cloud Recess Arcade account profile and synced data from Firestore.
                          </p>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={accountBusy}
                              onClick={handleConfirmDelete}
                              className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
                            >
                              Confirm Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDelete(false)}
                              className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
