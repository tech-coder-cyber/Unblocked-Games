import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Play, Gamepad2, ChevronLeft, ChevronRight } from 'lucide-react';

export default function HeroSpotlight({
  featuredGame,
  spotlightGames = [],
  onPlayGame,
  onBrowseAll,
}) {
  const pool =
    Array.isArray(spotlightGames) && spotlightGames.length > 0
      ? spotlightGames
      : featuredGame
        ? [featuredGame]
        : [];

  const [activeIndex, setActiveIndex] = useState(0);
  const [imgError, setImgError] = useState(false);

  const safeIndex = pool.length > 0 ? activeIndex % pool.length : 0;
  const activeGame = pool[safeIndex] || featuredGame;

  useEffect(() => {
    setImgError(false);
  }, [activeGame?.thumbnail]);

  if (!activeGame) return null;

  const handlePrev = () => {
    setActiveIndex((idx) => (idx - 1 + pool.length) % pool.length);
  };

  const handleNext = () => {
    setActiveIndex((idx) => (idx + 1) % pool.length);
  };

  return (
    <section className="relative overflow-hidden border-b border-slate-200 dark:border-slate-800/80">
      {/* Subtle blurred cover backdrop */}
      <AnimatePresence mode="wait" initial={false}>
        {!imgError && activeGame.thumbnail && (
          <motion.div
            key={`bg-${activeGame.id}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="absolute inset-0 pointer-events-none hidden dark:block"
            aria-hidden="true"
          >
            <img
              src={activeGame.thumbnail}
              alt=""
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover opacity-15 blur-2xl scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-slate-950/60 via-slate-950/80 to-slate-950" />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left spotlight info column */}
          <div className="lg:col-span-5 flex flex-col justify-center">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`info-${activeGame.id}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              >
                <p className="text-xs font-semibold accent-fg tracking-wide mb-2">
                  Featured Spotlight · {activeGame.category}
                </p>
                <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight text-slate-900 dark:text-slate-50 leading-[1.1] text-balance">
                  {activeGame.title}
                </h1>
                <p className="mt-4 text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-lg">
                  {activeGame.description}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <span>{activeGame.players}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeGame.difficulty}</span>
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={() => onPlayGame(activeGame)}
                className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-bold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
              >
                <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                <span>Play Here</span>
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={onBrowseAll}
                className="inline-flex items-center px-5 py-2.5 min-h-[44px] rounded-xl bg-white dark:bg-slate-900/90 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Browse All Games
              </motion.button>

              {pool.length > 1 && (
                <div className="inline-flex items-center gap-1 ml-auto sm:ml-2">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.92 }}
                    onClick={handlePrev}
                    aria-label="Previous spotlight game"
                    className="w-9 h-9 inline-flex items-center justify-center rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  </motion.button>
                  <span className="px-2 text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums select-none">
                    {safeIndex + 1} / {pool.length}
                  </span>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.92 }}
                    onClick={handleNext}
                    aria-label="Next spotlight game"
                    className="w-9 h-9 inline-flex items-center justify-center rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </motion.button>
                </div>
              )}
            </div>
          </div>

          {/* Right 16:9 unobstructed cover showcase */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`media-${activeGame.id}`}
                initial={{ opacity: 0, scale: 0.985 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.985 }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                onClick={() => onPlayGame(activeGame)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onPlayGame(activeGame);
                  }
                }}
                aria-label={`Play ${activeGame.title}`}
                className="card-media-box relative aspect-video w-full rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900 group cursor-pointer shadow-lg dark:shadow-slate-950/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500"
              >
                {!imgError && activeGame.thumbnail ? (
                  activeGame.imageFit === 'contain' ? (
                    <>
                      <img
                        src={activeGame.thumbnail}
                        alt=""
                        aria-hidden="true"
                        referrerPolicy="no-referrer"
                        className="absolute inset-0 w-full h-full object-cover opacity-50 blur-lg scale-115"
                      />
                      <div className="absolute inset-0 bg-slate-950/35" aria-hidden="true" />
                      <div className="card-square-frame p-4">
                        <div className="w-full h-full rounded-xl overflow-hidden bg-slate-950/45 ring-1 ring-white/15 shadow-lg flex items-center justify-center">
                          <img
                            src={activeGame.thumbnail}
                            alt={activeGame.title}
                            referrerPolicy="no-referrer"
                            onError={() => setImgError(true)}
                            className="w-full h-full object-contain transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                          />
                        </div>
                      </div>
                    </>
                  ) : (
                    <img
                      src={activeGame.thumbnail}
                      alt={activeGame.title}
                      referrerPolicy="no-referrer"
                      onError={() => setImgError(true)}
                      className="w-full h-full object-cover object-center transition-transform duration-300 ease-out group-hover:scale-[1.02]"
                    />
                  )
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-slate-800 text-slate-300 p-8">
                    <Gamepad2 className="w-12 h-12 mb-3 text-slate-400" aria-hidden="true" />
                    <span className="font-display text-lg font-semibold">{activeGame.title}</span>
                  </div>
                )}

                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-slate-950/75 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-20 pointer-events-none flex items-end justify-end p-5"
                >
                  <span className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 text-sm font-bold shadow-lg translate-y-1.5 group-hover:translate-y-0 transition-transform duration-200">
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Play Here</span>
                  </span>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
