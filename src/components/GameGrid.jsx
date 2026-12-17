import { useRef } from 'react';
import { AnimatePresence, motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from 'motion/react';
import { LayoutGrid, Grid3x3, Download, HardDriveDownload, ArrowRight } from 'lucide-react';
import GameCard from './GameCard.jsx';

const VIEW_TABS = [
  { id: 'catalog', label: 'All Games' },
  { id: 'favorites', label: 'Favorites' },
  { id: 'recent', label: 'Recent' },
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
  gameStatsMap = {},
  onSelectCategory,
  onSelectView,
  onChangeDensity,
  onResetFilters,
  onPlayGame,
  onToggleFavorite,
  onOpenDownloads,
}) {
  const isCompact = gridDensity === 'compact';
  const totalCount = games.length + downloads.length;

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

          {/* Count, Reset & Density controls */}
          <div className="w-full sm:w-auto flex flex-wrap items-center justify-between sm:justify-end gap-3">
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
              {searchQuery.trim() && (
                <span className="text-xs text-slate-600 dark:text-slate-300">
                  Matching &ldquo;{searchQuery.trim()}&rdquo;
                </span>
              )}
              {(activeCategory !== 'All' || searchQuery.trim() || activeView !== 'catalog') && (
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="text-xs font-semibold accent-fg hover:underline cursor-pointer whitespace-nowrap"
                >
                  Reset filters
                </button>
              )}
              <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                Showing {totalCount} {totalCount === 1 ? 'game' : 'games'} · Sorted A-Z
              </p>
            </div>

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
      </div>

      {/* Grid or Empty state with smooth transition on view/category switches */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={`${activeView}-${activeCategory}`}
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
                      stats={gameStatsMap[game.id]}
                      compact={isCompact}
                      showDescription={showDescriptions}
                      visualQuality={visualQuality}
                      spotlightGlow={spotlightGlow}
                      reducedMotion={reducedMotion}
                      onPlay={onPlayGame}
                      onToggleFavorite={onToggleFavorite}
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
