import { useEffect, useRef, useState } from 'react';
import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from 'motion/react';
import { Play, Star, Gamepad2, ThumbsUp, ThumbsDown, MessageSquare, FolderPlus, Check, Plus } from 'lucide-react';

export default function GameCard({
  game,
  index = 0,
  isFavorite,
  playlists = [],
  stats,
  compact = false,
  showDescription = true,
  visualQuality = 'balanced',
  spotlightGlow = true,
  reducedMotion = false,
  onPlay,
  onToggleFavorite,
  onToggleGameInPlaylist,
  onCreatePlaylist,
}) {
  const [imgError, setImgError] = useState(false);
  const [playlistOpen, setPlaylistOpen] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const cardRef = useRef(null);
  const playlistRef = useRef(null);

  useEffect(() => {
    if (!playlistOpen) return undefined;
    const onOutside = (e) => {
      if (playlistRef.current && !playlistRef.current.contains(e.target)) {
        setPlaylistOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, [playlistOpen]);

  const isLowQuality = visualQuality === 'low';
  const isInstant = isLowQuality || reducedMotion;
  const enable3D = !isLowQuality && spotlightGlow && !reducedMotion;
  const maxTilt = visualQuality === 'ultra' ? 5.5 : visualQuality === 'high' ? 4.5 : 3.5;

  const pointerX = useMotionValue(0.5);
  const pointerY = useMotionValue(0.5);
  const smoothX = useSpring(pointerX, { stiffness: 260, damping: 24 });
  const smoothY = useSpring(pointerY, { stiffness: 260, damping: 24 });

  const rotateX = useTransform(smoothY, [0, 1], [maxTilt, -maxTilt]);
  const rotateY = useTransform(smoothX, [0, 1], [-maxTilt, maxTilt]);
  const glowLeft = useTransform(smoothX, (v) => `${(v * 100).toFixed(1)}%`);
  const glowTop = useTransform(smoothY, (v) => `${(v * 100).toFixed(1)}%`);
  const glowBackground = useMotionTemplate`radial-gradient(280px circle at ${glowLeft} ${glowTop}, var(--accent-glow), transparent 68%)`;

  useEffect(() => {
    setImgError(false);
  }, [game.thumbnail]);

  const handlePointerMove = (e) => {
    if (!enable3D || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointerX.set(Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)));
    pointerY.set(Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height)));
  };

  const handlePointerLeave = () => {
    pointerX.set(0.5);
    pointerY.set(0.5);
  };

  const isContainOrPortrait = game.imageFit === 'contain' || game.imageFit === 'portrait';

  return (
    <motion.div
      initial={isInstant ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={
        isInstant
          ? { duration: 0 }
          : {
              duration: 0.24,
              delay: Math.min(index, 11) * 0.022,
              ease: [0.16, 1, 0.3, 1],
            }
      }
      className="card-3d-wrap h-full"
    >
      <motion.article
        ref={cardRef}
        onPointerMove={enable3D ? handlePointerMove : undefined}
        onPointerLeave={enable3D ? handlePointerLeave : undefined}
        style={enable3D ? { rotateX, rotateY, transformStyle: 'preserve-3d' } : undefined}
        whileHover={isInstant ? undefined : { y: -4 }}
        transition={isInstant ? { duration: 0 } : { duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className="card-cinema relative group h-full flex flex-col bg-white dark:bg-slate-900/95 border border-slate-200/90 dark:border-white/10 hover:border-slate-300 dark:hover:border-cyan-400/35 rounded-2xl overflow-hidden transition-colors duration-200"
      >
        {/* Cursor-tracking ambient rim sheen */}
        {enable3D && (
          <motion.div
            aria-hidden="true"
            style={{ background: glowBackground }}
            className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-250 z-30"
          />
        )}

        <button
          type="button"
          onClick={() => onPlay(game)}
          aria-label={`Play ${game.title}`}
          className="card-media-box relative aspect-video w-full overflow-hidden bg-slate-100 dark:bg-slate-950 cursor-pointer block focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-cyan-500"
        >
          {!imgError && game.thumbnail ? (
            isContainOrPortrait ? (
              <>
                {!isLowQuality && (
                  <img
                    src={game.thumbnail}
                    alt=""
                    aria-hidden="true"
                    referrerPolicy="no-referrer"
                    className="cinema-blur-backdrop absolute inset-0 w-full h-full object-cover opacity-50 scale-115 transition-transform duration-300 ease-out group-hover:scale-120"
                  />
                )}
                <div className="absolute inset-0 bg-slate-950/35" aria-hidden="true" />
                <div className={`${game.imageFit === 'portrait' ? 'card-portrait-frame' : 'card-square-frame'} p-2`}>
                  <div className="w-full h-full rounded-xl overflow-hidden bg-slate-950/55 ring-1 ring-white/15 shadow-md flex items-center justify-center">
                    <img
                      src={game.thumbnail}
                      alt={game.title}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      onError={() => setImgError(true)}
                      className={`w-full h-full ${game.imageFit === 'portrait' ? 'object-cover' : 'object-contain'} transition-transform duration-300 ease-out group-hover:scale-[1.05]`}
                    />
                  </div>
                </div>
              </>
            ) : (
              <img
                src={game.thumbnail}
                alt={game.title}
                loading="lazy"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-cover object-center transition-transform duration-300 ease-out group-hover:scale-[1.05]"
              />
            )
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-200 to-slate-300 dark:from-slate-800 dark:to-slate-950 text-slate-600 dark:text-slate-300 p-4">
              <Gamepad2 className="w-9 h-9 mb-2 opacity-75" aria-hidden="true" />
              <span className="font-display text-sm font-semibold">{game.title}</span>
            </div>
          )}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-slate-950/75 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-20 pointer-events-none flex items-end justify-end p-2.5"
          >
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-emerald-500 text-slate-950 shadow-md translate-y-1.5 group-hover:translate-y-0 transition-transform duration-200 ease-out">
              <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
            </span>
          </div>
        </button>

        <div className={`relative z-10 flex flex-col flex-1 ${compact ? 'p-3 sm:p-4 gap-2 sm:gap-2.5' : 'p-4 sm:p-5 gap-2.5 sm:gap-3'}`}>
          <div>
            <h3 className={`font-display ${compact ? 'text-sm sm:text-base line-clamp-1' : 'text-base sm:text-[17px]'} font-semibold text-slate-900 dark:text-slate-50 leading-snug tracking-tight`}>
              {game.titleStyle === 'glitch-red' ? (
                <span className="glitch-title-red" aria-label={game.title}>
                  {game.displayTitle || game.title}
                </span>
              ) : (
                game.title
              )}
            </h3>
            <div className="mt-1 flex flex-wrap items-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs font-medium text-slate-500 dark:text-slate-400">
              <span className="accent-fg font-semibold">{game.category}</span>
              <span aria-hidden="true">·</span>
              <span>{game.players}</span>
              <span className={compact ? 'hidden sm:inline' : ''} aria-hidden="true">·</span>
              <span className={compact ? 'hidden sm:inline' : ''}>{game.difficulty}</span>
            </div>
          </div>

          {showDescription && (
            <p className={`${compact ? 'hidden sm:line-clamp-2' : 'line-clamp-2'} text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed flex-1`}>
              {game.description}
            </p>
          )}

          {stats && (stats.likesCount > 0 || stats.dislikesCount > 0 || stats.commentsCount > 0 || stats.playsCount > 0) && (
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 text-[11px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
              {stats.playsCount > 0 && (
                <span className="inline-flex items-center gap-1 accent-fg">
                  <Play className="w-3 h-3 fill-current" aria-hidden="true" />
                  <span>{stats.playsCount}</span>
                </span>
              )}
              <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                <ThumbsUp className="w-3 h-3" aria-hidden="true" />
                <span>{stats.likesCount}</span>
              </span>
              <span className="inline-flex items-center gap-1 text-rose-500 dark:text-rose-400">
                <ThumbsDown className="w-3 h-3" aria-hidden="true" />
                <span>{stats.dislikesCount}</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <MessageSquare className="w-3 h-3" aria-hidden="true" />
                <span>{stats.commentsCount}</span>
              </span>
            </div>
          )}

          {/* Action row */}
          <div className={`${showDescription ? 'mt-auto pt-2.5 sm:pt-3' : 'mt-auto pt-2.5 sm:pt-3'} flex items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800/80`}>
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => onPlay(game)}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 sm:gap-2 ${
                compact ? 'px-2.5 sm:px-4 text-xs sm:text-sm' : 'px-4 text-sm'
              } py-2 min-h-[40px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold transition-colors duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400`}
            >
              <Play className="w-3.5 h-3.5 fill-current shrink-0" aria-hidden="true" />
              <span>{compact ? 'Play' : 'Play Here'}</span>
            </motion.button>

            {onToggleGameInPlaylist && (
              <div className="relative" ref={playlistRef}>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.88 }}
                  onClick={() => setPlaylistOpen((open) => !open)}
                  aria-label={`Add ${game.title} to a playlist`}
                  aria-expanded={playlistOpen}
                  className={`inline-flex items-center justify-center w-10 h-10 min-w-[40px] min-h-[40px] rounded-xl border transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500 ${
                    playlists.some((pl) => pl.gameIds.includes(game.id))
                      ? 'accent-soft-box'
                      : 'bg-slate-50 dark:bg-slate-950/70 border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <FolderPlus className="w-4 h-4" aria-hidden="true" />
                </motion.button>

                {playlistOpen && (
                  <div className="absolute right-0 bottom-full mb-2 w-56 p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl z-40">
                    <div className="text-[11px] font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                      Save to Playlist
                    </div>
                    {playlists.length > 0 ? (
                      <ul className="space-y-1 max-h-36 overflow-y-auto mb-2">
                        {playlists.map((pl) => {
                          const active = pl.gameIds.includes(game.id);
                          return (
                            <li key={pl.id}>
                              <button
                                type="button"
                                onClick={() => onToggleGameInPlaylist(pl.id, game.id)}
                                className={`w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg text-xs cursor-pointer ${
                                  active
                                    ? 'accent-soft-box font-semibold'
                                    : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200'
                                }`}
                              >
                                <span className="truncate">{pl.name}</span>
                                {active && <Check className="w-3.5 h-3.5 shrink-0" />}
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    ) : (
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-2">
                        No playlists yet.
                      </p>
                    )}
                    {onCreatePlaylist && (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          const trimmed = newPlaylistName.trim();
                          if (!trimmed) return;
                          onCreatePlaylist(trimmed, game.id);
                          setNewPlaylistName('');
                        }}
                        className="flex items-center gap-1"
                      >
                        <input
                          type="text"
                          value={newPlaylistName}
                          onChange={(e) => setNewPlaylistName(e.target.value)}
                          maxLength={40}
                          placeholder="New folder..."
                          className="flex-1 min-w-0 px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-[11px] text-slate-900 dark:text-slate-100 focus:outline-none"
                        />
                        <button
                          type="submit"
                          aria-label="Create playlist"
                          className="inline-flex items-center justify-center w-7 h-7 rounded-lg accent-solid-btn shrink-0 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </form>
                    )}
                  </div>
                )}
              </div>
            )}

            <motion.button
              type="button"
              whileTap={{ scale: 0.85 }}
              onClick={() => onToggleFavorite(game.id)}
              aria-label={isFavorite ? `Remove ${game.title} from favorites` : `Add ${game.title} to favorites`}
              aria-pressed={isFavorite}
              className={`inline-flex items-center justify-center w-10 h-10 min-w-[40px] min-h-[40px] rounded-xl border transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500 ${
                isFavorite
                  ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-300 dark:border-amber-700 text-amber-600 dark:text-amber-400'
                  : 'bg-slate-50 dark:bg-slate-950/70 border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Star className={`w-4 h-4 transition-transform duration-150 ${isFavorite ? 'fill-current scale-105' : ''}`} aria-hidden="true" />
            </motion.button>
          </div>
        </div>
      </motion.article>
    </motion.div>
  );
}
