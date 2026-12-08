import { AnimatePresence, motion } from 'motion/react';
import { LayoutGrid, Grid3x3, Download, HardDriveDownload, ArrowRight } from 'lucide-react';
import GameCard from './GameCard.jsx';

const VIEW_TABS = [
  { id: 'catalog', label: 'All Games' },
  { id: 'favorites', label: 'Favorites' },
  { id: 'recent', label: 'Recent' },
];

export default function GameGrid({
  games,
  downloads = [],
  categories,
  activeCategory,
  activeView,
  gridDensity = 'comfortable',
  showDescriptions = true,
  searchQuery,
  favorites,
  recentIds,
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
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-9"
    >
      {/* Toolbar */}
      <div className="flex flex-col gap-4 pb-5 border-b border-slate-200 dark:border-slate-800/90">
        <div className="flex flex-wrap items-center justify-between gap-4">
          {/* View switcher with sliding pill */}
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100/90 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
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
                  className={`relative px-3.5 py-1.5 min-h-[36px] text-xs font-semibold rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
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
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-3">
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
                className="hidden xl:inline-flex items-center gap-1 p-1 bg-slate-100/90 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl"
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
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
        >
          {totalCount > 0 ? (
            <>
              {games.length > 0 && (
                <div
                  className={`mt-6 grid ${
                    isCompact
                      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4'
                      : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
                  }`}
                >
                  {games.map((game) => (
                    <GameCard
                      key={game.id}
                      game={game}
                      isFavorite={favorites.includes(game.id)}
                      compact={isCompact}
                      showDescription={showDescriptions}
                      onPlay={onPlayGame}
                      onToggleFavorite={onToggleFavorite}
                    />
                  ))}
                </div>
              )}

              {/* Downloadable Games Section */}
              {downloads.length > 0 && (
                <div className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-800/90">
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
                        ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4'
                        : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
                    }`}
                  >
                    {downloads.map((item) => (
                      <article
                        key={item.id}
                        className="card-interactive card-cinema group flex flex-col bg-white dark:bg-slate-900/95 border border-slate-200/90 dark:border-white/10 hover:border-slate-300 dark:hover:border-slate-700 rounded-2xl overflow-hidden"
                      >
                        <a
                          href={item.downloadUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Download ${item.title}`}
                          className="card-media-box relative aspect-video w-full overflow-hidden bg-slate-950 cursor-pointer block"
                        >
                          {item.thumbnail && (
                            item.imageFit === 'cover' ? (
                              <img
                                src={item.thumbnail}
                                alt={item.title}
                                loading="lazy"
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04]"
                              />
                            ) : (
                              <>
                                <img
                                  src={item.thumbnail}
                                  alt=""
                                  aria-hidden="true"
                                  referrerPolicy="no-referrer"
                                  className="cinema-blur-backdrop absolute inset-0 w-full h-full object-cover opacity-50 scale-115 transition-transform duration-300 group-hover:scale-120"
                                />
                                <div className="absolute inset-0 bg-slate-950/35" aria-hidden="true" />
                                <div className={`${item.imageFit === 'portrait' ? 'card-portrait-frame' : 'card-square-frame'} p-2`}>
                                  <div className="w-full h-full rounded-xl overflow-hidden bg-slate-950 ring-1 ring-white/20 shadow-lg flex items-center justify-center">
                                    <img
                                      src={item.thumbnail}
                                      alt={item.title}
                                      loading="lazy"
                                      referrerPolicy="no-referrer"
                                      className={`w-full h-full ${item.imageFit === 'portrait' ? 'object-cover' : 'object-contain'} transition-transform duration-300 ease-out group-hover:scale-[1.04]`}
                                    />
                                  </div>
                                </div>
                              </>
                            )
                          )}
                        </a>

                        <div className={`flex flex-col flex-1 ${isCompact ? 'p-4 gap-2.5' : 'p-5 gap-3'}`}>
                          <div>
                            <h3 className={`font-display ${isCompact ? 'text-base' : 'text-[17px]'} font-semibold text-slate-900 dark:text-slate-50 leading-snug tracking-tight`}>
                              {item.title}
                            </h3>
                            <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                              <span className="accent-fg font-semibold">{item.category}</span>
                              <span aria-hidden="true">·</span>
                              <span>Download Only</span>
                              <span aria-hidden="true">·</span>
                              <span>{item.hostLabel || 'Drive'}</span>
                            </div>
                          </div>

                          {showDescriptions && (
                            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2 flex-1">
                              {item.description}
                            </p>
                          )}

                          <div className={`${showDescriptions ? 'pt-3' : 'mt-auto pt-3'} flex items-center gap-2.5 border-t border-slate-100 dark:border-slate-800/80`}>
                            <motion.a
                              whileTap={{ scale: 0.97 }}
                              href={item.downloadUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[40px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-bold transition-colors whitespace-nowrap"
                            >
                              <Download className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Download</span>
                            </motion.a>

                            {onOpenDownloads && (
                              <motion.button
                                type="button"
                                whileTap={{ scale: 0.97 }}
                                onClick={() => onOpenDownloads(item.id)}
                                className="px-3.5 py-2 min-h-[40px] rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                              >
                                Details
                              </motion.button>
                            )}
                          </div>
                        </div>
                      </article>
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
