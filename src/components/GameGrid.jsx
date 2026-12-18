import { useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from 'motion/react';
import {
  LayoutGrid,
  Grid3x3,
  Download,
  HardDriveDownload,
  ArrowRight,
  Shuffle,
  ArrowUpDown,
  FolderPlus,
  Folder,
  Pencil,
  Trash2,
  Check,
  X,
} from 'lucide-react';
import GameCard from './GameCard.jsx';

const VIEW_TABS = [
  { id: 'catalog', label: 'All Games' },
  { id: 'favorites', label: 'Favorites' },
  { id: 'recent', label: 'Recent' },
];

const SORT_OPTIONS = [
  { id: 'az', label: 'A–Z' },
  { id: 'likes', label: 'Most Liked' },
  { id: 'plays', label: 'Most Played' },
  { id: 'newest', label: 'Newest' },
];

function DownloadGridCard({
  item,
  index = 0,
  isCompact,
  showDescriptions,
  visualQuality,
  spotlightGlow,
  reducedMotion,
  onOpenDownloads,
}) {
  const cardRef = useRef(null);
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
  const glowBackground = useMotionTemplate`radial-gradient(280px circle at ${glowLeft} ${glowTop}, rgba(16, 185, 129, 0.24), transparent 68%)`;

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

  return (
    <motion.div
      initial={isInstant ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={
        isInstant
          ? { duration: 0 }
          : {
              duration: 0.24,
              delay: Math.min(index, 8) * 0.03,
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
        className="card-cinema relative group h-full flex flex-col bg-white dark:bg-slate-900/95 border border-slate-200/90 dark:border-white/10 hover:border-emerald-400/50 rounded-2xl overflow-hidden transition-colors duration-200"
      >
        {enable3D && (
          <motion.div
            aria-hidden="true"
            style={{ background: glowBackground }}
            className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-250 z-30"
          />
        )}

        <a
          href={item.downloadUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Download ${item.title}`}
          className="card-media-box relative aspect-video w-full overflow-hidden bg-slate-950 cursor-pointer block"
        >
          {item.thumbnail &&
            (item.imageFit === 'cover' ? (
              <img
                src={item.thumbnail}
                alt={item.title}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.05]"
              />
            ) : (
              <>
                {!isLowQuality && (
                  <img
                    src={item.thumbnail}
                    alt=""
                    aria-hidden="true"
                    referrerPolicy="no-referrer"
                    className="cinema-blur-backdrop absolute inset-0 w-full h-full object-cover opacity-50 scale-115 transition-transform duration-300 group-hover:scale-120"
                  />
                )}
                <div className="absolute inset-0 bg-slate-950/35" aria-hidden="true" />
                <div className={`${item.imageFit === 'portrait' ? 'card-portrait-frame' : 'card-square-frame'} p-2`}>
                  <div className="w-full h-full rounded-xl overflow-hidden bg-slate-950 ring-1 ring-white/20 shadow-lg flex items-center justify-center">
                    <img
                      src={item.thumbnail}
                      alt={item.title}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className={`w-full h-full ${item.imageFit === 'portrait' ? 'object-cover' : 'object-contain'} transition-transform duration-300 ease-out group-hover:scale-[1.05]`}
                    />
                  </div>
                </div>
              </>
            ))}
        </a>

        <div className={`relative z-10 flex flex-col flex-1 ${isCompact ? 'p-3 sm:p-4 gap-2 sm:gap-2.5' : 'p-4 sm:p-5 gap-2.5 sm:gap-3'}`}>
          <div>
            <h3 className={`font-display ${isCompact ? 'text-sm sm:text-base line-clamp-1' : 'text-base sm:text-[17px]'} font-semibold text-slate-900 dark:text-slate-50 leading-snug tracking-tight`}>
              {item.title}
            </h3>
            <div className="mt-1 flex flex-wrap items-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs font-medium text-slate-500 dark:text-slate-400">
              <span className="accent-fg font-semibold">{item.category}</span>
              <span aria-hidden="true">·</span>
              <span>Download</span>
              <span className={isCompact ? 'hidden sm:inline' : ''} aria-hidden="true">·</span>
              <span className={isCompact ? 'hidden sm:inline' : ''}>{item.hostLabel || 'Drive'}</span>
            </div>
          </div>

          {showDescriptions && (
            <p className={`${isCompact ? 'hidden sm:line-clamp-2' : 'line-clamp-2'} text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed flex-1`}>
              {item.description}
            </p>
          )}

          <div className="mt-auto pt-2.5 sm:pt-3 flex items-center gap-2 border-t border-slate-100 dark:border-slate-800/80">
            <motion.a
              whileTap={{ scale: 0.97 }}
              href={item.downloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`flex-1 inline-flex items-center justify-center gap-1.5 sm:gap-2 ${
                isCompact ? 'px-2.5 sm:px-4 text-xs sm:text-sm' : 'px-4 text-sm'
              } py-2 min-h-[40px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold transition-colors whitespace-nowrap`}
            >
              <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{isCompact ? 'Get' : 'Download'}</span>
            </motion.a>

            {onOpenDownloads && (
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={() => onOpenDownloads(item.id)}
                className="px-3 sm:px-3.5 py-2 min-h-[40px] rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
              >
                Details
              </motion.button>
            )}
          </div>
        </div>
      </motion.article>
    </motion.div>
  );
}

export default function GameGrid({
  games,
  downloads = [],
  categories,
  activeCategory,
  activeView,
  gridDensity = 'comfortable',
  showDescriptions = true,
  visualQuality = 'balanced',
  spotlightGlow = true,
  reducedMotion = false,
  searchQuery,
  favorites,
  recentIds,
  playlists = [],
  activePlaylistId = null,
  sortBy = 'az',
  gameStatsMap = {},
  onSelectCategory,
  onSelectView,
  onChangeSort,
  onRandomGame,
  onSelectPlaylist,
  onCreatePlaylist,
  onRenamePlaylist,
  onDeletePlaylist,
  onToggleGameInPlaylist,
  onChangeDensity,
  onResetFilters,
  onPlayGame,
  onToggleFavorite,
  onOpenDownloads,
}) {
  const isCompact = gridDensity === 'compact';
  const totalCount = games.length + downloads.length;
  const sortLabel = SORT_OPTIONS.find((opt) => opt.id === sortBy)?.label || 'A–Z';

  const [creatingPlaylist, setCreatingPlaylist] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [renamingId, setRenamingId] = useState(null);
  const [renameValue, setRenameValue] = useState('');

  const handleCreatePlaylistSubmit = (e) => {
    e.preventDefault();
    const trimmed = newPlaylistName.trim();
    if (!trimmed || !onCreatePlaylist) return;
    onCreatePlaylist(trimmed);
    setNewPlaylistName('');
    setCreatingPlaylist(false);
  };

  const handleRenameSubmit = (e) => {
    e.preventDefault();
    const trimmed = renameValue.trim();
    if (!trimmed || !renamingId || !onRenamePlaylist) return;
    onRenamePlaylist(renamingId, trimmed);
    setRenamingId(null);
    setRenameValue('');
  };

  return (
    <section
      id="game-catalog"
      className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-5 sm:py-9"
    >
      {/* Toolbar */}
      <div className="flex flex-col gap-3.5 sm:gap-4 pb-4 sm:pb-5 border-b border-slate-200 dark:border-slate-800/90">
        <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
          {/* View switcher with sliding pill (full-width 3-col on mobile) */}
          <div className="grid grid-cols-3 w-full sm:w-auto sm:inline-flex items-center gap-1 p-1 bg-slate-100/90 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
            {VIEW_TABS.map((tab) => {
              const selected = activeView === tab.id;
              const count =
                tab.id === 'favorites'
                  ? favorites.length
                  : tab.id === 'recent'
                    ? recentIds.length
                    : null;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onSelectView(tab.id)}
                  className={`relative px-2 sm:px-3.5 py-1.5 min-h-[40px] sm:min-h-[36px] text-xs font-semibold rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer tabular-nums text-center ${
                    selected
                      ? 'text-slate-900 dark:text-slate-50'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="catalog-view-pill"
                      transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                      className="absolute inset-0 rounded-lg bg-white dark:bg-slate-800 shadow-xs"
                    />
                  )}
                  <span className="relative z-10">
                    {count !== null ? `${tab.label} (${count})` : tab.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Count, Sort, Random, Reset & Density controls */}
          <div className="w-full sm:w-auto flex flex-wrap items-center justify-between sm:justify-end gap-2.5 sm:gap-3">
            <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
              {searchQuery.trim() && (
                <span className="text-xs text-slate-600 dark:text-slate-300">
                  Matching &ldquo;{searchQuery.trim()}&rdquo;
                </span>
              )}
              {(activeCategory !== 'All' || searchQuery.trim() || activeView !== 'catalog' || activePlaylistId) && (
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="text-xs font-semibold accent-fg hover:underline cursor-pointer whitespace-nowrap"
                >
                  Reset filters
                </button>
              )}
              <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                {totalCount} {totalCount === 1 ? 'game' : 'games'} · {sortLabel}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {onChangeSort && (
                <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] rounded-xl bg-slate-100/90 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200">
                  <ArrowUpDown className="w-3.5 h-3.5 accent-fg shrink-0" aria-hidden="true" />
                  <span className="sr-only">Sort games</span>
                  <select
                    value={sortBy}
                    onChange={(e) => onChangeSort(e.target.value)}
                    aria-label="Sort games"
                    className="bg-transparent focus:outline-none cursor-pointer pr-1"
                  >
                    {SORT_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </label>
              )}

              {onRandomGame && (
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  onClick={onRandomGame}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-xl bg-slate-100/90 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-200 dark:hover:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100 whitespace-nowrap cursor-pointer"
                >
                  <Shuffle className="w-3.5 h-3.5 accent-fg shrink-0" aria-hidden="true" />
                  <span>Random</span>
                </motion.button>
              )}

              {onChangeDensity && (
                <div
                  className="inline-flex items-center gap-1 p-1 bg-slate-100/90 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shrink-0"
                  role="group"
                  aria-label="Grid density"
                >
                <button
                  type="button"
                  onClick={() => onChangeDensity('comfortable')}
                  aria-pressed={!isCompact}
                  title="Comfortable 3-column grid"
                  className={`relative inline-flex items-center justify-center w-9 h-9 rounded-lg transition-colors duration-150 cursor-pointer ${
                    !isCompact
                      ? 'text-slate-900 dark:text-slate-50'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {!isCompact && (
                    <motion.span
                      layoutId="catalog-density-pill"
                      transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                      className="absolute inset-0 rounded-lg bg-white dark:bg-slate-800 shadow-xs"
                    />
                  )}
                  <LayoutGrid className="relative z-10 w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onChangeDensity('compact')}
                  aria-pressed={isCompact}
                  title="Compact 4-column grid"
                  className={`relative inline-flex items-center justify-center w-9 h-9 rounded-lg transition-colors duration-150 cursor-pointer ${
                    isCompact
                      ? 'text-slate-900 dark:text-slate-50'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {isCompact && (
                    <motion.span
                      layoutId="catalog-density-pill"
                      transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                      className="absolute inset-0 rounded-lg bg-white dark:bg-slate-800 shadow-xs"
                    />
                  )}
                  <Grid3x3 className="relative z-10 w-4 h-4" aria-hidden="true" />
                </button>
              </div>
              )}
            </div>
          </div>
        </div>

        {/* Category tabs with sliding accent pill */}
        <div
          className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5"
          role="tablist"
          aria-label="Game categories"
        >
          {categories.map((cat) => {
            const selected = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => onSelectCategory(cat)}
                className={`relative px-3.5 py-1.5 min-h-[36px] text-xs font-semibold rounded-xl transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  selected
                    ? 'text-[var(--accent-solid-text)]'
                    : 'bg-slate-100 dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                {selected && (
                  <motion.span
                    layoutId="catalog-category-pill"
                    transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                    className="absolute inset-0 rounded-xl accent-solid-btn shadow-xs"
                  />
                )}
                <span className="relative z-10">{cat}</span>
              </button>
            );
          })}
        </div>

        {/* Custom Playlists / Folders Bar */}
        {onSelectPlaylist && (
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pt-0.5">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400 pr-1 shrink-0">
              <Folder className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Playlists:</span>
            </span>

            {playlists.map((pl) => {
              const selected = activePlaylistId === pl.id;
              if (renamingId === pl.id) {
                return (
                  <form key={pl.id} onSubmit={handleRenameSubmit} className="inline-flex items-center gap-1 shrink-0">
                    <input
                      type="text"
                      value={renameValue}
                      onChange={(e) => setRenameValue(e.target.value)}
                      maxLength={40}
                      autoFocus
                      className="w-32 px-2 py-1 rounded-lg bg-slate-50 dark:bg-slate-950 border border-cyan-500/60 text-xs text-slate-900 dark:text-slate-100 focus:outline-none"
                    />
                    <button
                      type="submit"
                      aria-label="Save playlist name"
                      className="inline-flex items-center justify-center w-7 h-7 rounded-lg accent-solid-btn cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setRenamingId(null)}
                      aria-label="Cancel rename"
                      className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </form>
                );
              }
              return (
                <div key={pl.id} className="inline-flex items-center shrink-0">
                  <button
                    type="button"
                    onClick={() => onSelectPlaylist(selected ? null : pl.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[32px] text-xs font-semibold rounded-l-xl ${
                      selected
                        ? 'accent-soft-box border-r-0'
                        : 'bg-slate-100 dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 border-r-0 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
                    } cursor-pointer whitespace-nowrap`}
                  >
                    <span>{pl.name}</span>
                    <span className="opacity-70 tabular-nums">({pl.gameIds.length})</span>
                  </button>
                  {onRenamePlaylist && (
                    <button
                      type="button"
                      onClick={() => {
                        setRenamingId(pl.id);
                        setRenameValue(pl.name);
                      }}
                      title={`Rename ${pl.name}`}
                      aria-label={`Rename ${pl.name}`}
                      className={`inline-flex items-center justify-center px-1.5 min-h-[32px] border border-l-0 border-r-0 cursor-pointer ${
                        selected
                          ? 'accent-soft-box'
                          : 'bg-slate-100 dark:bg-slate-900 border-slate-200/70 dark:border-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-slate-100'
                      }`}
                    >
                      <Pencil className="w-3 h-3" />
                    </button>
                  )}
                  {onDeletePlaylist && (
                    <button
                      type="button"
                      onClick={() => onDeletePlaylist(pl.id)}
                      title={`Delete ${pl.name}`}
                      aria-label={`Delete ${pl.name}`}
                      className={`inline-flex items-center justify-center px-1.5 min-h-[32px] rounded-r-xl border border-l-0 cursor-pointer ${
                        selected
                          ? 'accent-soft-box text-rose-600 dark:text-rose-400'
                          : 'bg-slate-100 dark:bg-slate-900 border-slate-200/70 dark:border-slate-800 text-slate-500 hover:text-rose-500'
                      }`}
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
              );
            })}

            {onCreatePlaylist &&
              (creatingPlaylist ? (
                <form onSubmit={handleCreatePlaylistSubmit} className="inline-flex items-center gap-1 shrink-0">
                  <input
                    type="text"
                    value={newPlaylistName}
                    onChange={(e) => setNewPlaylistName(e.target.value)}
                    maxLength={40}
                    autoFocus
                    placeholder="Playlist name..."
                    className="w-36 px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-slate-950 border border-cyan-500/60 text-xs text-slate-900 dark:text-slate-100 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="px-2.5 py-1 min-h-[32px] rounded-lg accent-solid-btn text-xs font-bold cursor-pointer"
                  >
                    Add
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCreatingPlaylist(false);
                      setNewPlaylistName('');
                    }}
                    aria-label="Cancel creating playlist"
                    className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </form>
              ) : (
                <button
                  type="button"
                  onClick={() => setCreatingPlaylist(true)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[32px] rounded-xl border border-dashed border-slate-300 dark:border-slate-700 hover:border-cyan-500 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-cyan-600 dark:hover:text-cyan-400 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <FolderPlus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>New Playlist</span>
                </button>
              ))}
          </div>
        )}
      </div>

      {/* Grid or Empty state with smooth transition on view/category switches */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={`${activeView}-${activeCategory}-${activePlaylistId || 'all'}-${sortBy}`}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -5 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        >
          {totalCount > 0 ? (
            <>
              {games.length > 0 && (
                <div
                  className={`mt-5 sm:mt-6 grid ${
                    isCompact
                      ? 'grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4'
                      : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6'
                  }`}
                >
                  {games.map((game, idx) => (
                    <GameCard
                      key={game.id}
                      game={game}
                      index={idx}
                      isFavorite={favorites.includes(game.id)}
                      playlists={playlists}
                      stats={gameStatsMap[game.id]}
                      compact={isCompact}
                      showDescription={showDescriptions}
                      visualQuality={visualQuality}
                      spotlightGlow={spotlightGlow}
                      reducedMotion={reducedMotion}
                      onPlay={onPlayGame}
                      onToggleFavorite={onToggleFavorite}
                      onToggleGameInPlaylist={onToggleGameInPlaylist}
                      onCreatePlaylist={onCreatePlaylist}
                    />
                  ))}
                </div>
              )}

              {/* Downloadable Games Section */}
              {downloads.length > 0 && (
                <div className="mt-10 sm:mt-12 pt-6 sm:pt-8 border-t border-slate-200 dark:border-slate-800/90">
                  <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
                    <div className="flex items-center gap-2.5">
                      <HardDriveDownload className="w-5 h-5 accent-fg shrink-0" aria-hidden="true" />
                      <div>
                        <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-50">
                          Downloadable Games
                        </h2>
                        <p className="text-xs text-slate-600 dark:text-slate-400">
                          Full desktop releases packaged for local download.
                        </p>
                      </div>
                    </div>

                    {onOpenDownloads && (
                      <button
                        type="button"
                        onClick={() => onOpenDownloads()}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold accent-fg hover:underline cursor-pointer"
                      >
                        <span>Open Downloadable Spotlight</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  <div
                    className={`grid ${
                      isCompact
                        ? 'grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4'
                        : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6'
                    }`}
                  >
                    {downloads.map((item, idx) => (
                      <DownloadGridCard
                        key={item.id}
                        item={item}
                        index={idx}
                        isCompact={isCompact}
                        showDescriptions={showDescriptions}
                        visualQuality={visualQuality}
                        spotlightGlow={spotlightGlow}
                        reducedMotion={reducedMotion}
                        onOpenDownloads={onOpenDownloads}
                      />
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="mt-8 py-14 px-6 text-center rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-50">
                No matching games found
              </h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
                {activeView === 'favorites'
                  ? 'Save games using the star button on any card to build your favorites list.'
                  : activeView === 'recent'
                    ? 'Launch any game from the catalog and it will appear here for quick access.'
                    : 'Try adjusting your search keyword or switching back to all categories.'}
              </p>
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={onResetFilters}
                className="mt-5 px-4 py-2 min-h-[40px] rounded-xl accent-solid-btn text-sm font-bold cursor-pointer"
              >
                Show All Games
              </motion.button>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
