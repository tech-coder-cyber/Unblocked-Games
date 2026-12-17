import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  Check,
  Edit3,
  Gamepad2,
  LogIn,
  MessageSquare,
  Send,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  X,
} from 'lucide-react';
import {
  AVATAR_PRESETS,
  OWNER_DISPLAY_NAME,
  addGameComment,
  deleteGameComment,
  fetchUserGameVote,
  sanitizeUsername,
  subscribeToGameComments,
  subscribeToGameStats,
  toggleGameVote,
  updateGameComment,
} from '../utils/firebase.js';

function formatRelativeTime(ts) {
  if (!ts) return 'Just now';
  const date = typeof ts.toDate === 'function' ? ts.toDate() : new Date(ts);
  const ms = date.getTime();
  if (!Number.isFinite(ms)) return 'Just now';

  const diffSec = Math.max(0, Math.floor((Date.now() - ms) / 1000));
  if (diffSec < 45) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  if (diffSec < 604800) return `${Math.floor(diffSec / 86400)}d ago`;
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

function getAvatarPreset(avatarId) {
  return AVATAR_PRESETS.find((a) => a.id === avatarId) || AVATAR_PRESETS[0];
}

export default function GameCommunitySection({
  game,
  authUser,
  userProfile,
  isSiteOwner = false,
  initialStats,
  reducedMotion = false,
  onOpenAccount,
  onStatsChange,
}) {
  const [stats, setStats] = useState(() => ({
    gameId: game.id,
    likesCount: initialStats?.likesCount || 0,
    dislikesCount: initialStats?.dislikesCount || 0,
    commentsCount: initialStats?.commentsCount || 0,
  }));
  const [userVote, setUserVote] = useState(null);
  const [voteBusy, setVoteBusy] = useState(false);

  const [comments, setComments] = useState([]);
  const [commentsLoading, setCommentsLoading] = useState(true);
  const [commentInput, setCommentInput] = useState('');
  const [commentBusy, setCommentBusy] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [editingText, setEditingText] = useState('');
  const [editBusy, setEditBusy] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [actionError, setActionError] = useState('');
  const [needsAuthPrompt, setNeedsAuthPrompt] = useState(false);

  const rawName =
    userProfile?.username || authUser?.displayName || authUser?.email?.split('@')[0] || 'ArcadePlayer';
  const activeAuthorName =
    rawName === OWNER_DISPLAY_NAME ? OWNER_DISPLAY_NAME : sanitizeUsername(rawName);
  const activeAuthorAvatar = userProfile?.avatarId || 'arcade';
  const activeAvatarPreset = getAvatarPreset(activeAuthorAvatar);

  // Sync local stats fallback if game switches before snapshot returns
  useEffect(() => {
    setStats({
      gameId: game.id,
      likesCount: initialStats?.likesCount || 0,
      dislikesCount: initialStats?.dislikesCount || 0,
      commentsCount: initialStats?.commentsCount || 0,
    });
    setActionError('');
    setNeedsAuthPrompt(false);
    setEditingId(null);
    setEditingText('');
    setComments([]);
    setCommentsLoading(true);
  }, [game.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Real-time public subscription to global likes, dislikes, and comment count
  useEffect(() => {
    const unsubStats = subscribeToGameStats(
      game.id,
      (nextStats) => {
        setStats(nextStats);
        onStatsChange?.(game.id, nextStats);
      },
      () => {
        // Error already logged by handleFirestoreError
      }
    );

    const unsubComments = subscribeToGameComments(
      game.id,
      (list) => {
        setComments(list);
        setCommentsLoading(false);
      },
      () => {
        setCommentsLoading(false);
      }
    );

    return () => {
      unsubStats?.();
      unsubComments?.();
    };
  }, [game.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Fetch this signed-in user's own vote for this game
  useEffect(() => {
    let active = true;
    if (!authUser?.uid) {
      setUserVote(null);
      return undefined;
    }
    fetchUserGameVote(game.id, authUser.uid)
      .then((vote) => {
        if (active) setUserVote(vote);
      })
      .catch(() => {
        if (active) setUserVote(null);
      });
    return () => {
      active = false;
    };
  }, [game.id, authUser?.uid]);

  const totalVotes = stats.likesCount + stats.dislikesCount;
  const likePercent = totalVotes > 0 ? Math.round((stats.likesCount / totalVotes) * 100) : 0;

  const handleVote = async (targetVote) => {
    setActionError('');
    if (!authUser?.uid) {
      setNeedsAuthPrompt(true);
      return;
    }
    if (voteBusy) return;
    setVoteBusy(true);
    try {
      const result = await toggleGameVote(game.id, authUser.uid, targetVote);
      if (result) {
        setUserVote(result.userVote);
        const nextStats = {
          gameId: game.id,
          likesCount: result.likesCount,
          dislikesCount: result.dislikesCount,
          commentsCount: result.commentsCount,
        };
        setStats(nextStats);
        onStatsChange?.(game.id, nextStats);
      }
    } catch {
      setActionError('Could not save your vote. Make sure you are signed in with a verified account.');
    } finally {
      setVoteBusy(false);
    }
  };

  const handlePostComment = async (e) => {
    e.preventDefault();
    setActionError('');
    if (!authUser?.uid) {
      setNeedsAuthPrompt(true);
      return;
    }
    const trimmed = commentInput.trim();
    if (!trimmed) {
      setActionError('Write a comment before posting.');
      return;
    }
    if (commentBusy) return;
    setCommentBusy(true);
    try {
      const nextStats = await addGameComment(game.id, {
        uid: authUser.uid,
        authorName: activeAuthorName,
        authorAvatar: activeAuthorAvatar,
        text: trimmed,
      });
      setCommentInput('');
      if (nextStats) {
        setStats(nextStats);
        onStatsChange?.(game.id, nextStats);
      }
    } catch {
      setActionError('Could not post your comment. Please try again.');
    } finally {
      setCommentBusy(false);
    }
  };

  const handleStartEdit = (comment) => {
    setEditingId(comment.id);
    setEditingText(comment.text || '');
    setActionError('');
  };

  const handleSaveEdit = async (commentId) => {
    const trimmed = editingText.trim();
    if (!trimmed) {
      setActionError('Comment cannot be empty.');
      return;
    }
    if (editBusy) return;
    setEditBusy(true);
    setActionError('');
    try {
      await updateGameComment(game.id, commentId, {
        text: trimmed,
        authorName: activeAuthorName,
        authorAvatar: activeAuthorAvatar,
      });
      setEditingId(null);
      setEditingText('');
    } catch {
      setActionError('Could not update your comment.');
    } finally {
      setEditBusy(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (deletingId) return;
    setDeletingId(commentId);
    setActionError('');
    try {
      const nextStats = await deleteGameComment(game.id, commentId);
      if (nextStats) {
        setStats(nextStats);
        onStatsChange?.(game.id, nextStats);
      }
    } catch {
      setActionError('Could not delete comment.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
      className="pb-8 space-y-6"
    >
      {/* Global Rating & Vote Panel */}
      <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 accent-border-panel card-cinema">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-slate-50">
                Community Rating
              </h2>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 tabular-nums">
                {totalVotes > 0 ? `${likePercent}% positive` : 'No votes yet'}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Global likes and dislikes shared across all Recess Arcade players.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              disabled={voteBusy}
              onClick={() => handleVote('like')}
              aria-pressed={userVote === 'like'}
              className={`inline-flex items-center gap-2 px-4 py-2 min-h-[42px] rounded-xl border text-sm font-bold transition-colors cursor-pointer disabled:opacity-60 tabular-nums ${
                userVote === 'like'
                  ? 'bg-emerald-500 border-emerald-400 text-slate-950 shadow-sm'
                  : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 hover:border-emerald-500/50 hover:text-emerald-600 dark:hover:text-emerald-400'
              }`}
            >
              <ThumbsUp
                className={`w-4 h-4 ${userVote === 'like' ? 'fill-current' : ''}`}
                aria-hidden="true"
              />
              <span>Like</span>
              <span
                className={`px-1.5 py-0.5 rounded-md text-xs ${
                  userVote === 'like'
                    ? 'bg-slate-950/15 text-slate-950'
                    : 'bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                {stats.likesCount.toLocaleString()}
              </span>
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              disabled={voteBusy}
              onClick={() => handleVote('dislike')}
              aria-pressed={userVote === 'dislike'}
              className={`inline-flex items-center gap-2 px-4 py-2 min-h-[42px] rounded-xl border text-sm font-bold transition-colors cursor-pointer disabled:opacity-60 tabular-nums ${
                userVote === 'dislike'
                  ? 'bg-rose-500 border-rose-400 text-white shadow-sm'
                  : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 hover:border-rose-500/50 hover:text-rose-600 dark:hover:text-rose-400'
              }`}
            >
              <ThumbsDown
                className={`w-4 h-4 ${userVote === 'dislike' ? 'fill-current' : ''}`}
                aria-hidden="true"
              />
              <span>Dislike</span>
              <span
                className={`px-1.5 py-0.5 rounded-md text-xs ${
                  userVote === 'dislike'
                    ? 'bg-black/20 text-white'
                    : 'bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                {stats.dislikesCount.toLocaleString()}
              </span>
            </motion.button>
          </div>
        </div>

        {/* Global like-to-dislike meter */}
        <div className="mt-4">
          <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden flex">
            {totalVotes > 0 && (
              <>
                <div
                  className="h-full bg-emerald-500 transition-[width] duration-300"
                  style={{ width: `${likePercent}%` }}
                />
                <div
                  className="h-full bg-rose-500/85 transition-[width] duration-300"
                  style={{ width: `${100 - likePercent}%` }}
                />
              </>
            )}
          </div>
        </div>

        {needsAuthPrompt && !authUser && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30">
            <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-200">
              Sign in with a Recess Arcade Account to save your like, dislike, or comment globally.
            </div>
            <button
              type="button"
              onClick={onOpenAccount}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg accent-solid-btn text-xs font-bold cursor-pointer shrink-0"
            >
              <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sign In / Create Account</span>
            </button>
          </div>
        )}
      </div>

      {/* Global Public Comments Section */}
      <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 card-cinema">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-2.5">
            <MessageSquare className="w-5 h-5 accent-fg" aria-hidden="true" />
            <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-slate-50">
              Player Comments
            </h2>
            <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 tabular-nums">
              {Math.max(stats.commentsCount, comments.length).toLocaleString()}
            </span>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Visible to everyone on Recess Arcade
          </span>
        </div>

        {actionError && (
          <div
            role="alert"
            className="mb-4 flex items-center gap-2 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs sm:text-sm text-rose-700 dark:text-rose-300"
          >
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{actionError}</span>
          </div>
        )}

        {/* Composer */}
        {authUser ? (
          <form onSubmit={handlePostComment} className="mb-6">
            <div className="flex items-start gap-3">
              <div
                className={`w-9 h-9 rounded-xl bg-gradient-to-br ${activeAvatarPreset.bg} flex items-center justify-center text-white shrink-0 shadow-xs mt-0.5`}
                title={activeAuthorName}
              >
                <Gamepad2 className="w-4 h-4" aria-hidden="true" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Commenting as <span className="accent-fg">{activeAuthorName}</span>
                  </span>
                  <span className="text-[11px] text-slate-400 tabular-nums">
                    {commentInput.length}/500
                  </span>
                </div>
                <textarea
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value.slice(0, 500))}
                  placeholder={`Share tips, high scores, or thoughts about ${game.title}...`}
                  rows={3}
                  maxLength={500}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-cyan-500 resize-y"
                />
                <div className="mt-2.5 flex items-center justify-end gap-2">
                  <button
                    type="submit"
                    disabled={commentBusy || !commentInput.trim()}
                    className="inline-flex items-center gap-2 px-4 py-2 min-h-[38px] rounded-xl accent-solid-btn text-xs sm:text-sm font-bold cursor-pointer disabled:opacity-50"
                  >
                    <Send className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{commentBusy ? 'Posting...' : 'Post Comment'}</span>
                  </button>
                </div>
              </div>
            </div>
          </form>
        ) : (
          <div className="mb-6 p-4 rounded-xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Join the conversation
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Sign in with your Recess Arcade account to post comments visible to every player.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenAccount}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[38px] rounded-xl accent-solid-btn text-xs sm:text-sm font-bold cursor-pointer shrink-0"
            >
              <LogIn className="w-4 h-4" aria-hidden="true" />
              <span>Sign In to Comment</span>
            </button>
          </div>
        )}

        {/* Comments Feed */}
        {commentsLoading ? (
          <div className="py-8 text-center text-xs text-slate-500 dark:text-slate-400">
            Loading player comments...
          </div>
        ) : comments.length === 0 ? (
          <div className="py-8 px-4 text-center rounded-xl border border-dashed border-slate-200 dark:border-slate-800">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              No comments yet
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Be the first player to leave a comment on {game.title}.
            </p>
          </div>
        ) : (
          <ul className="space-y-3">
            {comments.map((comment) => {
              const isOwn = Boolean(authUser?.uid && comment.authorUid === authUser.uid);
              const preset = getAvatarPreset(comment.authorAvatar);
              const isEditing = editingId === comment.id;
              const wasEdited =
                comment.updatedAt?.seconds &&
                comment.createdAt?.seconds &&
                comment.updatedAt.seconds > comment.createdAt.seconds + 2;

              return (
                <li
                  key={comment.id}
                  className="p-4 rounded-xl bg-slate-50/80 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800/80"
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`w-8 h-8 rounded-lg bg-gradient-to-br ${preset.bg} flex items-center justify-center text-white shrink-0 mt-0.5`}
                    >
                      <Gamepad2 className="w-4 h-4" aria-hidden="true" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2 min-w-0">
                          <span className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                            {comment.authorName || 'ArcadePlayer'}
                          </span>
                          {comment.authorName === OWNER_DISPLAY_NAME && (
                            <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-700 dark:text-amber-300">
                              Owner
                            </span>
                          )}
                          {isOwn && (
                            <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-700 dark:text-cyan-300">
                              You
                            </span>
                          )}
                          <span className="text-xs text-slate-500 dark:text-slate-400">
                            {formatRelativeTime(comment.createdAt)}
                            {wasEdited ? ' · edited' : ''}
                          </span>
                        </div>

                        {(isOwn || isSiteOwner) && !isEditing && (
                          <div className="flex items-center gap-1">
                            {isOwn && (
                              <button
                                type="button"
                                onClick={() => handleStartEdit(comment)}
                                aria-label="Edit comment"
                                title="Edit comment"
                                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 cursor-pointer"
                              >
                                <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={deletingId === comment.id}
                              onClick={() => handleDeleteComment(comment.id)}
                              aria-label={isOwn ? 'Delete comment' : 'Remove comment (Owner Moderation)'}
                              title={isOwn ? 'Delete comment' : 'Remove comment (Owner Moderation)'}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 cursor-pointer disabled:opacity-50"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        )}
                      </div>

                      {isEditing ? (
                        <div className="mt-2 space-y-2">
                          <textarea
                            value={editingText}
                            onChange={(e) => setEditingText(e.target.value.slice(0, 500))}
                            rows={2}
                            maxLength={500}
                            className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-cyan-500"
                          />
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingId(null);
                                setEditingText('');
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Cancel</span>
                            </button>
                            <button
                              type="button"
                              disabled={editBusy || !editingText.trim()}
                              onClick={() => handleSaveEdit(comment.id)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg accent-solid-btn text-xs font-bold cursor-pointer disabled:opacity-50"
                            >
                              <Check className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{editBusy ? 'Saving...' : 'Save'}</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p className="mt-1.5 text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap break-words leading-relaxed">
                          {comment.text}
                        </p>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </motion.div>
  );
}
