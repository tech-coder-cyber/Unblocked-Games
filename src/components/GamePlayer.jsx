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
  AlertTriangle,
  FastForward,
  CheckCircle2,
} from 'lucide-react';
import { resolveGameIframe } from '../utils/iframeParser.js';
import { STAGE_RESOLUTION_PRESETS } from '../utils/storage.js';
import WaitingMiniGame from './WaitingMiniGame.jsx';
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
  const waitGameOpenRef = useRef(false);
  const [frameKey, setFrameKey] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [waitGameOpen, setWaitGameOpen] = useState(false);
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
    waitGameOpenRef.current = waitGameOpen;
  }, [waitGameOpen]);

  useEffect(() => {
    setIsLoading(true);
    setIframeLoaded(false);
    setWaitGameOpen(false);
    waitGameOpenRef.current = false;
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

  const enterLoadedGame = () => {
    setIsLoading(false);
    setWaitGameOpen(false);
    waitGameOpenRef.current = false;
    const win = iframeRef.current?.contentWindow;
    if (win) {
      win.postMessage({ type: 'RECESS_THEME', theme }, '*');
      win.postMessage({ type: 'RECESS_FULLSCREEN', isFullscreen }, '*');
    }
    iframeRef.current?.focus();
  };

  const handleIframeLoad = () => {
    setIframeLoaded(true);
    if (!waitGameOpenRef.current) {
      enterLoadedGame();
    }
  };

  const handleSkipLoading = () => {
    enterLoadedGame();
  };

  const handleReload = () => {
    setIsLoading(true);
    setIframeLoaded(false);
    setWaitGameOpen(false);
    waitGameOpenRef.current = false;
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
      className={`${isTheater ? 'max-w-[1440px]' : 'max-w-6xl'} mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 transition-[max-width] duration-300 ease-out`}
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
          className={`flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-3.5 sm:px-5 sm:py-3.5 rounded-2xl border transition-colors duration-200 ${
            dimLights
              ? 'bg-slate-900/95 border-white/15 text-slate-100 shadow-2xl'
              : 'bg-white/90 dark:bg-slate-900/90 cinema-header border-slate-200 dark:border-slate-800'
          }`}
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={onBack}
              className={`inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-xl border text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                dimLights
                  ? 'bg-slate-800 border-slate-700 hover:bg-slate-700 text-slate-100'
                  : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100'
              }`}
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Library</span>
            </motion.button>
            <div className="min-w-0">
              <h1 className={`font-display text-lg sm:text-xl font-bold leading-tight truncate ${dimLights ? 'text-white' : 'text-slate-900 dark:text-slate-50'}`}>
                {game.titleStyle === 'glitch-red' ? (
                  <span className="glitch-title-red" aria-label={game.title}>
                    {game.displayTitle || game.title}
                  </span>
                ) : (
                  game.title
                )}
              </h1>
              <div className={`mt-0.5 flex flex-wrap items-center gap-2 text-xs ${dimLights ? 'text-slate-400' : 'text-slate-500 dark:text-slate-400'}`}>
                <span className="accent-fg font-semibold">{game.category}</span>
                <span aria-hidden="true">·</span>
                <span>{game.players}</span>
                <span aria-hidden="true">·</span>
                <span>{game.difficulty}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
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
          } mt-4 relative w-full h-[min(75vh,740px)] min-h-[420px] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 accent-border-panel bg-slate-100 dark:bg-slate-950 transition-shadow duration-300`}
        >
          <AnimatePresence>
            {isLoading && (
              <motion.div
                key="stage-loader"
                initial={{ opacity: 1 }}
                exit={{ opacity: 0, scale: 0.985 }}
                transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
                className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-4 sm:p-6 bg-slate-100/95 dark:bg-slate-950/95 backdrop-blur-sm z-10 overflow-y-auto"
              >
                {waitGameOpen ? (
                  <div className="w-full max-w-[500px] flex flex-col items-center gap-3">
                    <div className="w-full flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        {iframeLoaded ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-500">
                            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                            <span className="truncate">{game.title} finished loading!</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
                            <span
                              className="w-3.5 h-3.5 rounded-full border-2 border-slate-400/50 border-t-cyan-400 animate-spin shrink-0"
                              aria-hidden="true"
                            />
                            <span className="truncate">Loading {game.title} in background...</span>
                          </span>
                        )}
                      </div>

                      {iframeLoaded ? (
                        <button
                          type="button"
                          onClick={enterLoadedGame}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold transition-colors cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Enter Game</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handleSkipLoading}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-300 text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>Skip Loading (Not Recommended)</span>
                        </button>
                      )}
                    </div>

                    <WaitingMiniGame reducedMotion={reducedMotion} />

                    <button
                      type="button"
                      onClick={() => setWaitGameOpen(false)}
                      className="text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition-colors cursor-pointer"
                    >
                      Back to loading status
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="relative w-12 h-12 flex items-center justify-center">
                      <div
                        className="w-12 h-12 rounded-full border-2 border-slate-300 dark:border-slate-800 border-t-cyan-500 animate-spin"
                        aria-hidden="true"
                      />
                      <Gamepad2 className="w-4 h-4 accent-fg absolute" aria-hidden="true" />
                    </div>
                    <div className="text-center max-w-md">
                      <p className="text-sm sm:text-base font-semibold text-slate-800 dark:text-slate-100">
                        Preparing {game.title}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        Initializing interactive frame...
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                      <motion.button
                        type="button"
                        whileHover={reducedMotion ? undefined : { y: -1 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => setWaitGameOpen(true)}
                        className="inline-flex items-center gap-2 px-4 py-2 min-h-[38px] rounded-xl accent-solid-btn text-xs sm:text-sm font-bold cursor-pointer"
                      >
                        <Gamepad2 className="w-4 h-4" aria-hidden="true" />
                        <span>Play a Game While You Wait</span>
                      </motion.button>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.97 }}
                        onClick={handleSkipLoading}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-xl border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-300 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                      >
                        <FastForward className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>Skip Loading (Not Recommended)</span>
                      </motion.button>
                    </div>
                  </>
                )}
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
