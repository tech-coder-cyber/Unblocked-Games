import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from 'motion/react';
import { Play, Gamepad2, ChevronLeft, ChevronRight, Smartphone } from 'lucide-react';

const slideInfoVariants = {
  enter: (dir) => ({ opacity: 0, x: dir >= 0 ? 18 : -18 }),
  center: { opacity: 1, x: 0 },
  exit: (dir) => ({ opacity: 0, x: dir >= 0 ? -14 : 14 }),
};

const slideMediaVariants = {
  enter: (dir) => ({ opacity: 0, x: dir >= 0 ? 28 : -28, scale: 0.98 }),
  center: { opacity: 1, x: 0, scale: 1 },
  exit: (dir) => ({ opacity: 0, x: dir >= 0 ? -24 : 24, scale: 0.985 }),
};

export default function HeroSpotlight({
  featuredGame,
  spotlightGames = [],
  visualQuality = 'balanced',
  spotlightGlow = true,
  reducedMotion = false,
  appsCount = 0,
  onPlayGame,
  onBrowseAll,
  onOpenApps,
}) {
  const pool =
    Array.isArray(spotlightGames) && spotlightGames.length > 0
      ? spotlightGames
      : featuredGame
        ? [featuredGame]
        : [];

  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [imgError, setImgError] = useState(false);
  const [detectedFit, setDetectedFit] = useState(null);
  const [isPaused, setIsPaused] = useState(false);
  const cardRef = useRef(null);

  const mouseX = useMotionValue(50);
  const mouseY = useMotionValue(50);
  const smoothX = useSpring(mouseX, { stiffness: 220, damping: 26 });
  const smoothY = useSpring(mouseY, { stiffness: 220, damping: 26 });
  const sheenBg = useMotionTemplate`radial-gradient(560px circle at ${smoothX}% ${smoothY}%, rgba(255, 255, 255, 0.2), transparent 58%)`;

  const interactiveSpotlight = visualQuality !== 'low' && spotlightGlow;
  const enable3D = interactiveSpotlight && !reducedMotion;
  const maxTilt = visualQuality === 'ultra' ? 4.2 : 3;
  const rotateX = useTransform(smoothY, [0, 100], [maxTilt, -maxTilt]);
  const rotateY = useTransform(smoothX, [0, 100], [-maxTilt, maxTilt]);

  const safeIndex = pool.length > 0 ? activeIndex % pool.length : 0;
  const activeGame = pool[safeIndex] || featuredGame;

  useEffect(() => {
    setImgError(false);
    setDetectedFit(null);
  }, [activeGame?.thumbnail]);

  const handleImageLoad = (e) => {
    const img = e.currentTarget;
    if (!img?.naturalWidth || !img?.naturalHeight) return;
    const ar = img.naturalWidth / img.naturalHeight;
    if (ar >= 1.42) setDetectedFit('cover');
    else if (ar <= 0.86) setDetectedFit('portrait');
    else setDetectedFit('contain');
  };

  const effectiveFit = detectedFit || activeGame?.imageFit || 'cover';

  useEffect(() => {
    if (pool.length <= 1 || isPaused) return undefined;
    const timer = window.setInterval(() => {
      setDirection(1);
      setActiveIndex((idx) => (idx + 1) % pool.length);
    }, 8000);
    return () => window.clearInterval(timer);
  }, [pool.length, isPaused]);

  if (!activeGame) return null;

  const handleSelectSlide = (nextIdx) => {
    if (nextIdx === safeIndex) return;
    setDirection(nextIdx > safeIndex ? 1 : -1);
    setActiveIndex(nextIdx);
  };

  const handlePrev = () => {
    setDirection(-1);
    setActiveIndex((idx) => (idx - 1 + pool.length) % pool.length);
  };

  const handleNext = () => {
    setDirection(1);
    setActiveIndex((idx) => (idx + 1) % pool.length);
  };

  const handlePointerMove = (e) => {
    if (!interactiveSpotlight || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    mouseX.set(Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100)));
    mouseY.set(Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100)));
  };

  const handlePointerLeave = () => {
    mouseX.set(50);
    mouseY.set(50);
  };

  return (
    <section
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative overflow-hidden border-b border-slate-200 dark:border-slate-800/80"
    >
      {/* Atmospheric blurred cover backdrop (skipped in Low 60 FPS mode) */}
      {visualQuality !== 'low' && (
        <AnimatePresence mode="wait" initial={false}>
          {!imgError && activeGame.thumbnail && (
            <motion.div
              key={`bg-${activeGame.id}`}
              initial={{ opacity: 0, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0 pointer-events-none"
              aria-hidden="true"
            >
              <img
                src={activeGame.thumbnail}
                alt=""
                referrerPolicy="no-referrer"
                className="cinema-blur-backdrop w-full h-full object-cover opacity-15 dark:opacity-28 scale-115"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-slate-50/82 via-slate-50/90 to-slate-50 dark:from-slate-950/60 dark:via-slate-950/80 dark:to-slate-950" />
            </motion.div>
          )}
        </AnimatePresence>
      )}

      {/* Overhead volumetric spotlight cone */}
      {interactiveSpotlight && (
        <div
          className="spotlight-cone absolute inset-0 pointer-events-none"
          aria-hidden="true"
        />
      )}

      <div className="relative max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 pt-4 pb-4 sm:pt-8 sm:pb-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-7 lg:gap-10 items-center">
          {/* Left spotlight editorial column */}
          <div className="order-2 lg:order-1 lg:col-span-5 flex flex-col justify-center">
            <AnimatePresence mode="wait" initial={false} custom={direction}>
              <motion.div
                key={`info-${activeGame.id}`}
                custom={direction}
                variants={slideInfoVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              >
                <p className="text-xs font-medium accent-fg tracking-wide mb-1.5">
                  Featured · {activeGame.category}
                </p>
                <h1 className="font-display text-2xl sm:text-4xl lg:text-[2.65rem] font-bold tracking-tight text-slate-900 dark:text-white leading-[1.06] text-balance">
                  {activeGame.title}
                </h1>
                <p className="mt-2 sm:mt-3 text-sm sm:text-[15px] text-slate-600 dark:text-slate-300/90 leading-relaxed max-w-md line-clamp-2 sm:line-clamp-3">
                  {activeGame.description}
                </p>

                <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <span>{activeGame.players}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeGame.difficulty}</span>
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="mt-4 sm:mt-5 flex flex-wrap items-center gap-2.5">
              <motion.button
                type="button"
                whileHover={reducedMotion ? undefined : { y: -1 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => onPlayGame(activeGame)}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[42px] rounded-xl accent-solid-btn text-sm font-bold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
              >
                <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                <span>Play Now</span>
              </motion.button>
              <button
                type="button"
                onClick={onBrowseAll}
                className="inline-flex items-center justify-center px-4 py-2.5 min-h-[42px] rounded-xl bg-white/90 dark:bg-white/8 border border-slate-200 dark:border-white/12 hover:bg-slate-100 dark:hover:bg-white/14 text-slate-800 dark:text-slate-100 text-xs sm:text-sm font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Browse All
              </button>
              {appsCount > 0 && onOpenApps && (
                <button
                  type="button"
                  onClick={onOpenApps}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 min-h-[42px] rounded-xl text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white text-xs sm:text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Smartphone className="w-4 h-4 accent-fg shrink-0" aria-hidden="true" />
                  <span>Apps</span>
                </button>
              )}
            </div>
          </div>

          {/* Right 16:9 unobstructed 3D cinema showcase frame */}
          <div className="order-1 lg:order-2 lg:col-span-7 card-3d-wrap">
            <AnimatePresence mode="wait" initial={false} custom={direction}>
              <motion.div
                ref={cardRef}
                key={`media-${activeGame.id}`}
                custom={direction}
                variants={slideMediaVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                style={enable3D ? { rotateX, rotateY, transformStyle: 'preserve-3d' } : undefined}
                onPointerMove={handlePointerMove}
                onPointerLeave={handlePointerLeave}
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
                className="card-media-box card-cinema relative aspect-video w-full rounded-2xl overflow-hidden border border-slate-200 dark:border-white/14 bg-slate-900 group cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500"
              >
                {!imgError && activeGame.thumbnail ? (
                  effectiveFit === 'contain' || effectiveFit === 'portrait' ? (
                    <>
                      <img
                        src={activeGame.thumbnail}
                        alt=""
                        aria-hidden="true"
                        referrerPolicy="no-referrer"
                        className="cinema-blur-backdrop absolute inset-0 w-full h-full object-cover opacity-50 scale-115"
                      />
                      <div className="absolute inset-0 bg-slate-950/35" aria-hidden="true" />
                      <div className={`${effectiveFit === 'portrait' ? 'card-portrait-frame' : 'card-square-frame'} p-4`}>
                        <div className="w-full h-full rounded-xl overflow-hidden bg-slate-950/50 ring-1 ring-white/20 shadow-xl flex items-center justify-center">
                          <img
                            src={activeGame.thumbnail}
                            alt={activeGame.title}
                            referrerPolicy="no-referrer"
                            onLoad={handleImageLoad}
                            onError={() => setImgError(true)}
                            className={`w-full h-full ${effectiveFit === 'portrait' ? 'object-cover' : 'object-contain'} transition-transform duration-500 ease-out group-hover:scale-[1.03]`}
                          />
                        </div>
                      </div>
                    </>
                  ) : (
                    <img
                      src={activeGame.thumbnail}
                      alt={activeGame.title}
                      referrerPolicy="no-referrer"
                      onLoad={handleImageLoad}
                      onError={() => setImgError(true)}
                      className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  )
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-slate-800 text-slate-300 p-8">
                    <Gamepad2 className="w-12 h-12 mb-3 text-slate-400" aria-hidden="true" />
                    <span className="font-display text-lg font-semibold">{activeGame.title}</span>
                  </div>
                )}

                {/* Mouse-reactive spotlight sheen */}
                {interactiveSpotlight && (
                  <motion.div
                    aria-hidden="true"
                    style={{ background: sheenBg }}
                    className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10"
                  />
                )}

                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-slate-950/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-20 pointer-events-none flex items-end justify-end p-5"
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

        {/* Interactive Console Thumbnail Filmstrip */}
        {pool.length > 1 && (
          <div className="mt-5 pt-3.5 border-t border-slate-200/70 dark:border-white/8 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div
              className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-0.5 flex-1"
              role="tablist"
              aria-label="Spotlight games"
            >
              {pool.map((item, idx) => {
                const isCurrent = idx === safeIndex;
                return (
                  <motion.button
                    key={item.id}
                    type="button"
                    role="tab"
                    whileTap={{ scale: 0.98 }}
                    aria-selected={isCurrent}
                    aria-label={`Spotlight ${idx + 1}: ${item.title}`}
                    onClick={() => handleSelectSlide(idx)}
                    className={`relative overflow-hidden group flex items-center gap-2.5 pr-3 pl-1.5 py-1 min-h-[44px] rounded-xl transition-all duration-150 cursor-pointer shrink-0 max-w-[200px] ${
                      isCurrent
                        ? 'bg-white dark:bg-white/10 shadow-sm'
                        : 'hover:bg-slate-200/55 dark:hover:bg-white/6 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <div className="w-12 h-8 rounded-lg overflow-hidden bg-slate-950 shrink-0 flex items-center justify-center">
                      {item.thumbnail ? (
                        <img
                          src={item.thumbnail}
                          alt=""
                          referrerPolicy="no-referrer"
                          className={`w-full h-full ${item.imageFit === 'cover' ? 'object-cover' : 'object-contain p-0.5'}`}
                        />
                      ) : (
                        <Gamepad2 className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                      )}
                    </div>
                    <div className="min-w-0 text-left">
                      <div className={`text-xs font-semibold truncate ${isCurrent ? 'text-slate-900 dark:text-white' : 'text-slate-700 dark:text-slate-300'}`}>
                        {item.title}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {item.category}
                      </div>
                    </div>
                    {isCurrent && (
                      <motion.span
                        layoutId="hero-filmstrip-active"
                        transition={{ type: 'spring', stiffness: 440, damping: 32 }}
                        className="absolute inset-x-2 bottom-0 h-[2px] rounded-full accent-nav-bar"
                      />
                    )}
                  </motion.button>
                );
              })}
            </div>

            <div className="inline-flex items-center gap-1.5 self-end sm:self-auto shrink-0">
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={handlePrev}
                aria-label="Previous spotlight game"
                className="w-9 h-9 inline-flex items-center justify-center rounded-xl bg-white/90 dark:bg-slate-900/90 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </motion.button>
              <span className="px-2 text-xs font-mono font-medium text-slate-500 dark:text-slate-400 tabular-nums select-none">
                {String(safeIndex + 1).padStart(2, '0')} / {String(pool.length).padStart(2, '0')}
              </span>
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={handleNext}
                aria-label="Next spotlight game"
                className="w-9 h-9 inline-flex items-center justify-center rounded-xl bg-white/90 dark:bg-slate-900/90 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </motion.button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
