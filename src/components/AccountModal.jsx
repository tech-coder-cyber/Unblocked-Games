import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  Check,
  Cloud,
  Gamepad2,
  LogIn,
  LogOut,
  RefreshCw,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import {
  AVATAR_PRESETS,
  isValidUsernameInput,
  sanitizeUsername,
} from '../utils/firebase.js';

export default function AccountModal({
  isOpen,
  authReady,
  authUser,
  userProfile,
  accountBusy,
  accountError,
  favoritesCount = 0,
  recentCount = 0,
  onSignInGoogle,
  onCreateAccount,
  onUpdateProfile,
  onSyncNow,
  onSignOut,
  onDeleteAccount,
  onClose,
}) {
  const [usernameInput, setUsernameInput] = useState('');
  const [avatarId, setAvatarId] = useState('arcade');
  const [formError, setFormError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setFormError('');
      setStatusMessage('');
      setConfirmDelete(false);
      return undefined;
    }
    if (userProfile) {
      setUsernameInput(userProfile.username || '');
      setAvatarId(userProfile.avatarId || 'arcade');
    } else if (authUser) {
      setUsernameInput(sanitizeUsername(authUser.displayName || authUser.email?.split('@')[0] || 'ArcadePlayer'));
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

  const handleSubmitProfile = async (e) => {
    e.preventDefault();
    setFormError('');
    setStatusMessage('');

    if (!isValidUsernameInput(usernameInput)) {
      setFormError('Username must be 3–24 characters using letters, numbers, spaces, hyphens, or underscores.');
      return;
    }

    const cleaned = usernameInput.trim();
    if (!userProfile) {
      const ok = await onCreateAccount?.({ username: cleaned, avatarId });
      if (ok) {
        setStatusMessage('Recess Arcade account created and synced to the cloud!');
      }
    } else {
      const ok = await onUpdateProfile?.({ username: cleaned, avatarId });
      if (ok) {
        setStatusMessage('Account profile updated.');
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
          transition={{ duration: 0.18 }}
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
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-lg max-h-[90vh] flex flex-col rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/12 accent-border-panel shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/75 dark:bg-slate-950/65 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-10 h-10 rounded-xl bg-gradient-to-br ${activeAvatar.bg} text-white flex items-center justify-center shadow-sm shrink-0`}
                >
                  <Gamepad2 className="w-5 h-5" aria-hidden="true" />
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
                      : 'Sign in or create an account for cloud save sync'}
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
                <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/45 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-200">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{formError || accountError}</span>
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
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
                    <div className="flex items-center gap-2 text-xs font-semibold accent-fg">
                      <Cloud className="w-4 h-4" aria-hidden="true" />
                      <span>Why create a Recess Arcade Account?</span>
                    </div>
                    <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5 list-disc list-inside leading-relaxed">
                      <li>Save your custom Recess Arcade gamertag and badge.</li>
                      <li>Sync your Favorites, Play History, Theme, and Accent across devices &amp; the Desktop App.</li>
                      <li>Private owner-only storage — zero public profiles or ad tracking.</li>
                    </ul>
                  </div>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.98 }}
                    disabled={accountBusy}
                    onClick={onSignInGoogle}
                    className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3 min-h-[48px] rounded-xl accent-solid-btn text-sm font-bold cursor-pointer disabled:opacity-50 shadow-lg"
                  >
                    <LogIn className="w-4 h-4" aria-hidden="true" />
                    <span>{accountBusy ? 'Connecting...' : 'Create Account / Sign In with Google'}</span>
                  </motion.button>
                </div>
              ) : (
                <div className="space-y-5">
                  {/* Account Preview Banner */}
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div
                        className={`w-12 h-12 rounded-xl bg-gradient-to-br ${activeAvatar.bg} text-white flex items-center justify-center shadow-md shrink-0`}
                      >
                        <Gamepad2 className="w-6 h-6" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-display text-base font-bold text-slate-900 dark:text-white truncate">
                          {usernameInput.trim() || 'ArcadePlayer'}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                          {authUser.email}
                        </div>
                      </div>
                    </div>

                    {userProfile && (
                      <div className="text-right shrink-0">
                        <div className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                          Cloud Synced
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                          {favoritesCount} fav · {recentCount} recent
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Create / Edit Profile Form */}
                  <form onSubmit={handleSubmitProfile} className="space-y-4">
                    <div>
                      <label
                        htmlFor="recess-username-input"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                      >
                        Recess Arcade Username (3–24 characters)
                      </label>
                      <input
                        id="recess-username-input"
                        type="text"
                        value={usernameInput}
                        onChange={(e) => setUsernameInput(e.target.value)}
                        maxLength={24}
                        placeholder="ArcadeLegend"
                        className="w-full px-3.5 py-2.5 min-h-[42px] text-sm rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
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
                            This deletes your cloud Recess Arcade account profile and synced data from Firestore. Local browser saves remain until cleared in Settings.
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
