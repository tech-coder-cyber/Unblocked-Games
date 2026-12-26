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
  const [detectedFit, setDetectedFit] = useState(null);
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
    const onKey = (e) => {
      if (e.key === 'Escape') setPlaylistOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onKey);
    };
  }, [playlistOpen]);

  const isLowQuality = visualQuality === 'low';
  const isInstant = isLowQuality || reducedMotion;
  const enable3D = !isLowQuality && spotlightGlow && !reducedMotion;
  const maxTilt = visualQuality === 'ultra' ? 4.5 : visualQuality === 'high' ? 3.5 : 2.5;

  const pointerX = useMotionValue(0.5);
  const pointerY = useMotionValue(0.5);
  const smoothX = useSpring(pointerX, { stiffness: 260, damping: 24 });
  const smoothY = useSpring(pointerY, { stiffness: 260, damping: 24 });

  const rotateX = useTransform(smoothY, [0, 1], [maxTilt, -maxTilt]);
  const rotateY = useTransform(smoothX, [0, 1], [-maxTilt, maxTilt]);
  const glowLeft = useTransform(smoothX, (v) => `${(v * 100).toFixed(1)}%`);
  const glowTop = useTransform(smoothY, (v) => `${(v * 100).toFixed(1)}%`);
  const glowBackground = useMotionTemplate`radial-gradient(240px circle at ${glowLeft} ${glowTop}, var(--accent-glow), transparent 68%)`;

  useEffect(() => {
    setImgError(false);
    setDetectedFit(null);
  }, [game.thumbnail]);

  const handleImageLoad = (e) => {
    const img = e.currentTarget;
    if (!img?.naturalWidth || !img?.naturalHeight) return;
    const ar = img.naturalWidth / img.naturalHeight;
    if (ar >= 1.42) setDetectedFit('cover');
    else if (ar <= 0.86) setDetectedFit('portrait');
    else setDetectedFit('contain');
  };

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

  const effectiveFit = detectedFit || game.imageFit || 'cover';
  const isContainOrPortrait = effectiveFit === 'contain' || effectiveFit === 'portrait';
  const inPlaylist = playlists.some((pl) => pl.gameIds.includes(game.id));
  const hasStats =
    stats && (stats.likesCount > 0 || stats.dislikesCount > 0 || stats.commentsCount > 0 || stats.playsCount > 0);

  return (
    <motion.div
      initial={isInstant ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={
        isInstant
          ? { duration: 0 }
          : {
              duration: 0.22,
              delay: Math.min(index, 11) * 0.018,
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
        whileHover={isInstant ? undefined : { y: -3 }}
        transition={isInstant ? { duration: 0 } : { duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
        className="card-cinema relative group h-full flex flex-col bg-white dark:bg-slate-900/80 border border-slate-200/80 dark:border-white/8 hover:border-slate-300 dark:hover:border-white/20 rounded-xl overflow-hidden transition-colors duration-150"
      >
        {/* Cursor-tracking ambient rim sheen */}
        {enable3D && (
          <motion.div
            aria-hidden="true"
            style={{ background: glowBackground }}
            className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-30"
          />
        )}

        {/* Poster Artwork Frame */}
        <div className="relative aspect-video w-full overflow-hidden bg-slate-100 dark:bg-slate-950">
          <button
            type="button"
            onClick={() => onPlay(game)}
            aria-label={`Play ${game.title}`}
            className="card-media-box w-full h-full cursor-pointer block focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-cyan-500"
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
                  <div className={`${effectiveFit === 'portrait' ? 'card-portrait-frame' : 'card-square-frame'} p-2`}>
                    <div className="w-full h-full rounded-lg overflow-hidden bg-slate-950/55 ring-1 ring-white/15 shadow-md flex items-center justify-center">
                      <img
                        src={game.thumbnail}
                        alt={game.title}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        onLoad={handleImageLoad}
                        onError={() => setImgError(true)}
                        className={`w-full h-full ${effectiveFit === 'portrait' ? 'object-cover' : 'object-contain'} transition-transform duration-300 ease-out group-hover:scale-[1.04]`}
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
                  onLoad={handleImageLoad}
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover object-center transition-transform duration-300 ease-out group-hover:scale-[1.04]"
                />
              )
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-200 to-slate-300 dark:from-slate-800 dark:to-slate-950 text-slate-600 dark:text-slate-300 p-4">
                <Gamepad2 className="w-8 h-8 mb-1.5 opacity-75" aria-hidden="true" />
                <span className="font-display text-xs font-semibold text-center">{game.title}</span>
              </div>
            )}

            {/* Hover Play Scrim */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-180 z-20 pointer-events-none flex items-end justify-between p-3"
            >
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500 text-slate-950 text-xs font-bold shadow-lg translate-y-1.5 group-hover:translate-y-0 transition-transform duration-180 ease-out">
                <Play className="w-3 h-3 fill-current" />
                <span>Play</span>
              </span>
            </div>
          </button>

          {/* Compact Corner Actions (always visible when active/focused/touch-ready) */}
          <div className="absolute top-2 right-2 z-30 flex items-center gap-1">
            {onToggleGameInPlaylist && (
              <div className="relative" ref={playlistRef}>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setPlaylistOpen((open) => !open);
                  }}
                  aria-label={`Add ${game.title} to a playlist`}
                  aria-expanded={playlistOpen}
                  className={`inline-flex items-center justify-center w-8 h-8 rounded-lg backdrop-blur-md transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-cyan-400 ${
                    inPlaylist || playlistOpen
                      ? 'bg-slate-950/85 text-cyan-300 border border-cyan-400/50 opacity-100'
                      : 'bg-slate-950/65 text-white/90 hover:bg-slate-950/90 border border-white/15 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100'
                  }`}
                >
                  <FolderPlus className="w-3.5 h-3.5" aria-hidden="true" />
                </button>

                {playlistOpen && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="absolute right-0 top-full mt-1.5 w-52 p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/12 shadow-2xl z-50"
                  >
                    <div className="text-[11px] font-bold text-slate-800 dark:text-slate-100 mb-1.5">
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
                          className="flex-1 min-w-0 px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-white/10 text-[11px] text-slate-900 dark:text-slate-100 focus:outline-none"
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

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleFavorite(game.id);
              }}
              aria-label={isFavorite ? `Remove ${game.title} from favorites` : `Add ${game.title} to favorites`}
              aria-pressed={isFavorite}
              className={`inline-flex items-center justify-center w-8 h-8 rounded-lg backdrop-blur-md transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400 ${
                isFavorite
                  ? 'bg-amber-500 text-slate-950 border border-amber-300/60 opacity-100'
                  : 'bg-slate-950/65 text-white/90 hover:bg-slate-950/90 border border-white/15 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100'
              }`}
            >
              <Star className={`w-3.5 h-3.5 ${isFavorite ? 'fill-current' : ''}`} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Clean Poster Metadata Body */}
        <button
          type="button"
          onClick={() => onPlay(game)}
          className={`relative z-10 w-full text-left flex flex-col flex-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-cyan-500 ${
            compact ? 'px-3 py-2.5 gap-1' : 'px-3.5 py-3 gap-1.5'
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <h3
              className={`font-display font-semibold text-slate-900 dark:text-slate-50 leading-snug tracking-tight group-hover:text-cyan-600 dark:group-hover:text-cyan-300 transition-colors ${
                compact ? 'text-xs sm:text-sm line-clamp-1' : 'text-sm sm:text-[15px] line-clamp-1'
              }`}
            >
              {game.titleStyle === 'glitch-red' ? (
                <span className="glitch-title-red" aria-label={game.title}>
                  {game.displayTitle || game.title}
                </span>
              ) : (
                game.title
              )}
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
            <span className="accent-fg font-semibold">{game.category}</span>
            <span aria-hidden="true">·</span>
            <span>{game.players}</span>
            {!compact && (
              <>
                <span className="hidden sm:inline" aria-hidden="true">·</span>
                <span className="hidden sm:inline">{game.difficulty}</span>
              </>
            )}
          </div>

          {showDescription && !compact && (
            <p className="mt-0.5 line-clamp-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed flex-1">
              {game.description}
            </p>
          )}

          {hasStats && (
            <div className="mt-auto pt-1.5 flex flex-wrap items-center gap-2.5 text-[11px] font-medium text-slate-500 dark:text-slate-400 tabular-nums">
              {stats.playsCount > 0 && (
                <span className="inline-flex items-center gap-1 accent-fg">
                  <Play className="w-2.5 h-2.5 fill-current" aria-hidden="true" />
                  <span>{stats.playsCount}</span>
                </span>
              )}
              {stats.likesCount > 0 && (
                <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                  <ThumbsUp className="w-2.5 h-2.5" aria-hidden="true" />
                  <span>{stats.likesCount}</span>
                </span>
              )}
              {stats.dislikesCount > 0 && (
                <span className="inline-flex items-center gap-1 text-rose-500 dark:text-rose-400">
                  <ThumbsDown className="w-2.5 h-2.5" aria-hidden="true" />
                  <span>{stats.dislikesCount}</span>
                </span>
              )}
              {stats.commentsCount > 0 && (
                <span className="inline-flex items-center gap-1">
                  <MessageSquare className="w-2.5 h-2.5" aria-hidden="true" />
                  <span>{stats.commentsCount}</span>
                </span>
              )}
            </div>
          )}
        </button>
      </motion.article>
    </motion.div>
  );
}
