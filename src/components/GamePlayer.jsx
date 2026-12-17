import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  Maximize2,
  RotateCcw,
  Star,
  Columns2,
  ExternalLink,
  Gamepad2,
  Monitor,
  Lightbulb,
} from 'lucide-react';
import { resolveGameIframe } from '../utils/iframeParser.js';
import { STAGE_RESOLUTION_PRESETS } from '../utils/storage.js';
import GameCommunitySection from './GameCommunitySection.jsx';

function RelatedThumbnail({ src, title, imageFit }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (failed || !src) {
    return (
      <div className="w-12 h-12 rounded-lg bg-slate-200 dark:bg-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400 shrink-0">
        <Gamepad2 className="w-5 h-5" aria-hidden="true" />
      </div>
    );
  }

  return (
    <div className="w-12 h-12 rounded-lg overflow-hidden bg-slate-200 dark:bg-slate-800/90 border border-slate-300/60 dark:border-slate-700/60 shrink-0 flex items-center justify-center">
      <img
        src={src}
        alt={title}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`w-full h-full ${imageFit === 'contain' ? 'object-contain p-1' : 'object-cover'}`}
      />
    </div>
  );
}

export default function GamePlayer({
  game,
  allGames,
  theme,
  stageResolution = 'auto',
  spotlightGlow = true,
  reducedMotion = false,
  isFavorite,
  reloadSignal,
  authUser,
  userProfile,
  isSiteOwner = false,
  gameStats,
  onBack,
  onSelectGame,
  onToggleFavorite,
  onChangeStageResolution,
  onOpenAccount,
  onStatsChange,
}) {
  const stageRef = useRef(null);
  const iframeRef = useRef(null);
  const [frameKey, setFrameKey] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isTheater, setIsTheater] = useState(false);
  const [dimLights, setDimLights] = useState(false);
  const [stageSize, setStageSize] = useState({ width: 0, height: 0 });
  const [isFullscreen, setIsFullscreen] = useState(() =>
    typeof document !== 'undefined' ? Boolean(document.fullscreenElement || document.webkitFullscreenElement) : false
  );

  const iframeConfig = resolveGameIframe(game);
  const relatedGames = [
    ...allGames.filter((g) => g.id !== game.id && g.category === game.category),
    ...allGames.filter((g) => g.id !== game.id && g.category !== game.category),
  ].slice(0, 4);

  useEffect(() => {
    setIsLoading(true);
    setFrameKey((k) => k + 1);
  }, [game.id, reloadSignal]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      setStageSize({ width: rect.width, height: rect.height });
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, [isTheater, isFullscreen]);

  useEffect(() => {
    const syncFullscreen = () => {
      const active = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
      setIsFullscreen(active);
      const win = iframeRef.current?.contentWindow;
      if (win) {
        win.postMessage({ type: 'RECESS_FULLSCREEN', isFullscreen: active }, '*');
      }
    };
    document.addEventListener('fullscreenchange', syncFullscreen);
    document.addEventListener('webkitfullscreenchange', syncFullscreen);
    return () => {
      document.removeEventListener('fullscreenchange', syncFullscreen);
      document.removeEventListener('webkitfullscreenchange', syncFullscreen);
    };
  }, []);

  useEffect(() => {
    if (!dimLights) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setDimLights(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [dimLights]);

  useEffect(() => {
    const win = iframeRef.current?.contentWindow;
    if (win) {
      win.postMessage({ type: 'RECESS_THEME', theme }, '*');
    }
  }, [theme]);

  const handleIframeLoad = () => {
    setIsLoading(false);
    const win = iframeRef.current?.contentWindow;
    if (win) {
      win.postMessage({ type: 'RECESS_THEME', theme }, '*');
      win.postMessage({ type: 'RECESS_FULLSCREEN', isFullscreen }, '*');
    }
    iframeRef.current?.focus();
  };

  const handleReload = () => {
    setIsLoading(true);
    setFrameKey((k) => k + 1);
  };

  const handleFullscreen = () => {
    const el = stageRef.current;
    if (!el) return;
    if (document.fullscreenElement || document.webkitFullscreenElement) {
      document.exitFullscreen?.();
    } else if (el.requestFullscreen) {
      el.requestFullscreen().catch(() => {});
    } else if (el.webkitRequestFullscreen) {
      el.webkitRequestFullscreen();
    }
  };

  const resolutionPreset =
    STAGE_RESOLUTION_PRESETS.find((r) => r.id === stageResolution) || STAGE_RESOLUTION_PRESETS[0];

  let iframeStyle;
  if (
    resolutionPreset.height &&
    stageSize.width > 0 &&
    stageSize.height > 0
  ) {
    const targetHeight = resolutionPreset.height;
    const scale = stageSize.height / targetHeight;
    const targetWidth = Math.max(320, Math.round(stageSize.width / scale));
    iframeStyle = {
      width: `${targetWidth}px`,
      height: `${targetHeight}px`,
      transform: `scale(${scale})`,
      transformOrigin: 'top left',
    };
  }

  return (
    <section
      className={`${isTheater ? 'max-w-[1440px]' : 'max-w-6xl'} mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-8 transition-[max-width] duration-300 ease-out`}
    >
      {/* Dim Lights Focus Backdrop */}
      <AnimatePresence>
        {dimLights && (
          <motion.div
            key="theater-dim-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            onClick={() => setDimLights(false)}
            aria-hidden="true"
            className="fixed inset-0 z-30 bg-slate-950/92 backdrop-blur-sm"
          />
        )}
      </AnimatePresence>

      {/* Console Theater HUD Bar + Stage */}
      <div className={dimLights ? 'relative z-40' : 'relative'}>
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          className={`flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4 p-3 sm:px-5 sm:py-3.5 rounded-2xl border transition-colors duration-200 ${
            dimLights
              ? 'bg-slate-900/95 border-white/15 text-slate-100 shadow-2xl'
              : 'bg-white/90 dark:bg-slate-900/90 cinema-header border-slate-200 dark:border-slate-800'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={onBack}
              className={`inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-2 min-h-[40px] rounded-xl border text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                dimLights
                  ? 'bg-slate-800 border-slate-700 hover:bg-slate-700 text-slate-100'
                  : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100'
              }`}
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Library</span>
            </motion.button>
            <div className="min-w-0">
              <h1 className={`font-display text-base sm:text-xl font-bold leading-tight truncate ${dimLights ? 'text-white' : 'text-slate-900 dark:text-slate-50'}`}>
                {game.titleStyle === 'glitch-red' ? (
                  <span className="glitch-title-red" aria-label={game.title}>
                    {game.displayTitle || game.title}
                  </span>
                ) : (
                  game.title
                )}
              </h1>
              <div className={`mt-0.5 flex flex-wrap items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs ${dimLights ? 'text-slate-400' : 'text-slate-500 dark:text-slate-400'}`}>
                <span className="accent-fg font-semibold">{game.category}</span>
                <span aria-hidden="true">·</span>
                <span>{game.players}</span>
                <span className="hidden sm:inline" aria-hidden="true">·</span>
                <span className="hidden sm:inline">{game.difficulty}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
            {onChangeStageResolution && (
              <label
                className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl border text-xs font-semibold transition-colors ${
                  dimLights
                    ? 'bg-slate-950 border-slate-700 text-slate-100'
                    : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200'
                }`}
              >
                <Monitor className="w-3.5 h-3.5 accent-fg shrink-0" aria-hidden="true" />
                <span className="sr-only">Game Stage Resolution</span>
                <select
                  value={stageResolution}
                  onChange={(e) => onChangeStageResolution(e.target.value)}
                  aria-label="Game stage render resolution"
                  className="bg-transparent focus:outline-none cursor-pointer pr-1"
                >
                  {STAGE_RESOLUTION_PRESETS.map((preset) => (
                    <option key={preset.id} value={preset.id} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
                      {preset.label}
                    </option>
                  ))}
                </select>
              </label>
            )}

            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => setDimLights((d) => !d)}
              aria-pressed={dimLights}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl border text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                dimLights
                  ? 'accent-soft-box'
                  : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Lightbulb className="w-4 h-4" aria-hidden="true" />
              <span>{dimLights ? 'Lights On' : 'Dim Lights'}</span>
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => onToggleFavorite(game.id)}
              aria-pressed={isFavorite}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl border text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isFavorite
                  ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-300'
                  : dimLights
                    ? 'bg-slate-950 border-slate-700 text-slate-200 hover:bg-slate-800'
                    : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Star className={`w-4 h-4 transition-transform duration-150 ${isFavorite ? 'fill-current scale-105' : ''}`} aria-hidden="true" />
              <span>{isFavorite ? 'Favorited' : 'Favorite'}</span>
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={handleReload}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl border text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                dimLights
                  ? 'bg-slate-950 border-slate-700 text-slate-200 hover:bg-slate-800'
                  : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200'
              }`}
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Restart</span>
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => setIsTheater((t) => !t)}
              aria-pressed={isTheater}
              className={`hidden lg:inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl border text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isTheater
                  ? 'accent-soft-box'
                  : dimLights
                    ? 'bg-slate-950 border-slate-700 text-slate-200 hover:bg-slate-800'
                    : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200'
              }`}
            >
              <Columns2 className="w-4 h-4" aria-hidden="true" />
              <span>{isTheater ? 'Standard' : 'Wide View'}</span>
            </motion.button>

            {game.externalUrl && (
              <a
                href={game.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl border text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  dimLights
                    ? 'bg-slate-950 border-slate-700 text-slate-200 hover:bg-slate-800'
                    : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200'
                }`}
              >
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
                <span>New Tab</span>
              </a>
            )}

            {!isFullscreen && (
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={handleFullscreen}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Maximize2 className="w-4 h-4" aria-hidden="true" />
                <span>Fullscreen</span>
              </motion.button>
            )}
          </div>
        </motion.div>

        {/* Iframe stage with entrance reveal and theater ambient glow */}
        <motion.div
          ref={stageRef}
          initial={reducedMotion ? false : { opacity: 0, scale: 0.988 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className={`${
            dimLights && spotlightGlow ? 'theater-stage-glow' : 'card-cinema'
          } mt-3 sm:mt-4 relative w-full h-[60vh] min-h-[320px] sm:h-[min(75vh,740px)] sm:min-h-[420px] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 accent-border-panel bg-slate-100 dark:bg-slate-950 transition-shadow duration-300`}
        >
          <AnimatePresence>
            {isLoading && (
              <motion.div
                key="stage-loader"
                initial={{ opacity: 1 }}
                exit={{ opacity: 0, scale: 0.985 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-4 sm:p-6 bg-slate-100/95 dark:bg-slate-950/95 z-10"
              >
                <div className="relative w-12 h-12 flex items-center justify-center">
                  <div
                    className="w-12 h-12 rounded-full border-2 border-slate-300 dark:border-slate-800 border-t-cyan-500 animate-spin"
                    aria-hidden="true"
                  />
                  <Gamepad2 className="w-4 h-4 accent-fg absolute" aria-hidden="true" />
                </div>
                <div className="text-center max-w-md w-full px-4">
                  <p className="text-sm sm:text-base font-semibold text-slate-800 dark:text-slate-100">
                    Preparing {game.title}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    Initializing launcher frame...
                  </p>
                  <div
                    role="progressbar"
                    aria-label={`Loading ${game.title}`}
                    className="mt-3 mx-auto w-56 max-w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden border border-slate-300/60 dark:border-slate-700/60"
                  >
                    <motion.div
                      initial={{ width: '12%' }}
                      animate={{ width: '92%' }}
                      transition={{ duration: reducedMotion ? 0 : 1.4, ease: [0.22, 1, 0.36, 1] }}
                      className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-emerald-400"
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {iframeConfig.src ? (
            <iframe
              ref={iframeRef}
              key={`${game.id}-${frameKey}`}
              src={iframeConfig.src}
              title={iframeConfig.title}
              allow={iframeConfig.allow}
              {...(iframeConfig.sandbox ? { sandbox: iframeConfig.sandbox } : {})}
              onLoad={handleIframeLoad}
              style={iframeStyle}
              className={iframeStyle ? 'border-0 block' : 'w-full h-full border-0 block'}
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
              <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Game frame unavailable
              </p>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                This entry in the catalog is missing a valid iframe source.
              </p>
            </div>
          )}
        </motion.div>
      </div>

      {/* Unified Tip / Note / Warning + Controls cards */}
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
        className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 pb-8"
      >
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900/85 border border-slate-200 dark:border-slate-800 accent-border-panel card-cinema">
            <div className="text-xs font-semibold accent-fg tracking-wide">
              Quick Controls
            </div>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {game.tip || 'Click inside the game once it opens to focus keyboard and mouse input.'}
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900/85 border border-slate-200 dark:border-slate-800 accent-border-panel card-cinema">
            <div className="text-xs font-semibold accent-fg tracking-wide">
              Load Time &amp; Mirror
            </div>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {game.note || 'First load can take a few moments on lower-end devices. Try Play Here (Alt) if needed.'}
            </p>
          </div>

          {game.warning && (
            <div className="sm:col-span-2 p-5 rounded-2xl bg-amber-50/75 dark:bg-amber-950/25 border border-amber-300/70 dark:border-amber-500/30">
              <div className="text-xs font-semibold text-amber-800 dark:text-amber-300 tracking-wide">
                Maturity Notice
              </div>
              <p className="mt-2 text-sm text-amber-900/85 dark:text-amber-100/85 leading-relaxed">
                {game.warning}
              </p>
            </div>
          )}

          <div className="sm:col-span-2 p-5 rounded-2xl bg-white dark:bg-slate-900/85 border border-slate-200 dark:border-slate-800 card-cinema">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
              About {game.title}
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {game.description}
            </p>
          </div>
        </div>

        <div className="lg:col-span-5 p-6 rounded-2xl bg-white dark:bg-slate-900/85 border border-slate-200 dark:border-slate-800 card-cinema">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
            Controls
          </h2>
          <ul className="mt-4 space-y-3">
            {(game.controls || []).map((item) => (
              <li
                key={`${item.key}-${item.action}`}
                className="flex items-center justify-between gap-4 text-sm"
              >
                <span className="text-slate-600 dark:text-slate-400">{item.action}</span>
                <kbd className="font-mono text-xs px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800/95 border border-slate-200 border-b-2 dark:border-slate-700 text-slate-800 dark:text-slate-200 shadow-2xs whitespace-nowrap">
                  {item.key}
                </kbd>
              </li>
            ))}
          </ul>
        </div>
      </motion.div>

      <GameCommunitySection
        game={game}
        authUser={authUser}
        userProfile={userProfile}
        isSiteOwner={isSiteOwner}
        initialStats={gameStats}
        reducedMotion={reducedMotion}
        onOpenAccount={onOpenAccount}
        onStatsChange={onStatsChange}
      />

      {/* Quick switch to other games */}
      {relatedGames.length > 0 && (
        <div className="mt-2 pt-6 border-t border-slate-200 dark:border-slate-800 pb-8">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50 mb-4">
            More Games
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {relatedGames.map((item, idx) => (
              <motion.button
                key={item.id}
                type="button"
                initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, delay: reducedMotion ? 0 : idx * 0.035, ease: [0.16, 1, 0.3, 1] }}
                whileHover={reducedMotion ? undefined : { y: -3 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onSelectGame(item)}
                className="card-cinema flex items-center gap-3 p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-cyan-500 dark:hover:border-cyan-400 text-left cursor-pointer transition-colors"
              >
                <RelatedThumbnail src={item.thumbnail} title={item.title} imageFit={item.imageFit} />
                <div className="min-w-0">
                  <div className="font-semibold text-sm text-slate-900 dark:text-slate-50 truncate">
                    {item.titleStyle === 'glitch-red' ? (
                      <span className="glitch-title-red" aria-label={item.title}>
                        {item.displayTitle || item.title}
                      </span>
                    ) : (
                      item.title
                    )}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {item.category} · {item.difficulty}
                  </div>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
