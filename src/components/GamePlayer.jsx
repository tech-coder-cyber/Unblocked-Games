import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  Maximize2,
  Minimize2,
  RotateCcw,
  Star,
  Columns2,
  ExternalLink,
  Gamepad2,
  Monitor,
  Lightbulb,
  FolderPlus,
  Flag,
  Check,
  Plus,
  X,
  Smartphone,
  AlertTriangle,
  Globe,
} from 'lucide-react';
import { resolveGameIframe } from '../utils/iframeParser.js';
import { STAGE_RESOLUTION_PRESETS } from '../utils/storage.js';
import { submitGameReport } from '../utils/firebase.js';
import {
  buildStaticViewportSrcDoc,
  fetchRawHtmlViaCorsFallback,
  probeProxyBackend,
  safeHttpNavUrl,
} from '../utils/proxyViewport.js';
import GameCommunitySection from './GameCommunitySection.jsx';

const REPORT_REASONS = [
  { id: 'wont-load', label: "Game won't load" },
  { id: 'black-screen', label: 'Black or frozen screen' },
  { id: 'broken-controls', label: 'Controls not responding' },
  { id: 'mirror-down', label: 'Mirror / link is down' },
  { id: 'other', label: 'Other issue' },
];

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
  isApp = false,
  playlists = [],
  reloadSignal,
  authUser,
  userProfile,
  isSiteOwner = false,
  gameStats,
  onBack,
  onSelectGame,
  onToggleFavorite,
  onToggleGameInPlaylist,
  onCreatePlaylist,
  onChangeStageResolution,
  onOpenAccount,
  onStatsChange,
  panicEnabled = false,
  onTriggerPanic,
}) {
  const stageRef = useRef(null);
  const iframeRef = useRef(null);
  const playlistMenuRef = useRef(null);
  const [frameKey, setFrameKey] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isTheater, setIsTheater] = useState(false);
  const [dimLights, setDimLights] = useState(false);
  const [stageSize, setStageSize] = useState({ width: 0, height: 0 });
  const [nativeFullscreen, setNativeFullscreen] = useState(() =>
    typeof document !== 'undefined' ? Boolean(document.fullscreenElement || document.webkitFullscreenElement) : false
  );
  const [pseudoFullscreen, setPseudoFullscreen] = useState(false);
  const isFullscreen = nativeFullscreen || pseudoFullscreen;

  const [playlistMenuOpen, setPlaylistMenuOpen] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState('');

  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('wont-load');
  const [reportNote, setReportNote] = useState('');
  const [reportSubmitting, setReportSubmitting] = useState(false);
  const [reportFeedback, setReportFeedback] = useState(null);

  // Embedded live-viewport state so proxied games & apps stay inside this dedicated page
  const [embeddedTargetUrl, setEmbeddedTargetUrl] = useState(null);
  const [embeddedBackend, setEmbeddedBackend] = useState('unknown'); // 'unknown' | 'server' | 'static'
  const [embeddedStaticMode, setEmbeddedStaticMode] = useState('relay'); // 'relay' | 'direct'
  const [embeddedSrcDoc, setEmbeddedSrcDoc] = useState('');
  const [embeddedLoading, setEmbeddedLoading] = useState(false);
  const [embeddedError, setEmbeddedError] = useState('');
  const [embeddedProvider, setEmbeddedProvider] = useState('');
  const [embeddedReloadNonce, setEmbeddedReloadNonce] = useState(0);

  const iframeConfig = resolveGameIframe(game);
  const effectiveIsApp = Boolean(
    isApp || String(game?.category || '').trim().toLowerCase() === 'social'
  );
  const relatedGames = [
    ...allGames.filter((g) => g.id !== game.id && g.category === game.category),
    ...allGames.filter((g) => g.id !== game.id && g.category !== game.category),
  ].slice(0, 4);

  useEffect(() => {
    setIsLoading(true);
    setEmbeddedTargetUrl(null);
    setEmbeddedSrcDoc('');
    setEmbeddedError('');
    setEmbeddedLoading(false);
    setEmbeddedStaticMode('relay');
    setFrameKey((k) => k + 1);
  }, [game.id, reloadSignal]);

  // Probe once whether /api/proxy backend is available
  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    probeProxyBackend(controller.signal).then((status) => {
      if (active) setEmbeddedBackend(status);
    });
    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  // Load embedded target URL directly inside the GamePlayer stage (Express proxy or static live relay)
  useEffect(() => {
    if (!embeddedTargetUrl) {
      setEmbeddedLoading(false);
      setEmbeddedError('');
      setEmbeddedSrcDoc('');
      return undefined;
    }

    if (embeddedBackend === 'unknown') {
      setEmbeddedLoading(true);
      setEmbeddedError('');
      return undefined;
    }

    if (embeddedBackend === 'server') {
      setEmbeddedLoading(false);
      setEmbeddedError('');
      setEmbeddedSrcDoc('');
      setEmbeddedProvider('Express Proxy');
      setIsLoading(true);
      const timer = window.setTimeout(() => setIsLoading(false), 9500);
      return () => window.clearTimeout(timer);
    }

    if (embeddedStaticMode === 'direct') {
      setEmbeddedLoading(false);
      setEmbeddedError('');
      setEmbeddedSrcDoc('');
      setEmbeddedProvider('Direct Embed');
      setIsLoading(true);
      const timer = window.setTimeout(() => setIsLoading(false), 8000);
      return () => window.clearTimeout(timer);
    }

    let cancelled = false;
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 16000);

    async function loadEmbeddedRelay() {
      try {
        setEmbeddedLoading(true);
        setEmbeddedError('');
        setEmbeddedSrcDoc('');
        setIsLoading(false);
        const result = await fetchRawHtmlViaCorsFallback(embeddedTargetUrl, controller.signal, {
          allowBotChallenge: false,
        });
        if (!result) {
          throw new Error(
            'This host blocked live relay retrieval. Switch to Direct Embed, open in a new tab, or return to Launcher mirrors.'
          );
        }
        if (!cancelled) {
          setEmbeddedProvider(result.provider || 'Live Relay');
          setEmbeddedSrcDoc(buildStaticViewportSrcDoc(result.html, result.finalUrl));
        }
      } catch (err) {
        if (!cancelled) {
          setEmbeddedError(
            err?.name === 'AbortError'
              ? 'Loading timed out. Try Direct Embed, Retry, or switch mirrors in the Launcher.'
              : err?.message || 'Could not load this page inside the stage.'
          );
        }
      } finally {
        window.clearTimeout(timeoutId);
        if (!cancelled) {
          setEmbeddedLoading(false);
        }
      }
    }

    loadEmbeddedRelay();
    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [embeddedTargetUrl, embeddedBackend, embeddedStaticMode, embeddedReloadNonce]);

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
      setNativeFullscreen(active);
      if (active) {
        setPseudoFullscreen(false);
      }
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
    const win = iframeRef.current?.contentWindow;
    if (win) {
      win.postMessage({ type: 'RECESS_FULLSCREEN', isFullscreen }, '*');
    }
  }, [isFullscreen]);

  useEffect(() => {
    if (!pseudoFullscreen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setPseudoFullscreen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [pseudoFullscreen]);

  useEffect(() => {
    const onMessage = (event) => {
      const data = event?.data;
      if (!data || typeof data !== 'object') return;
      if (data.type === 'RECESS_REQUEST_FULLSCREEN') {
        handleFullscreen();
      } else if (data.type === 'RECESS_EXIT_FULLSCREEN') {
        if (document.fullscreenElement || document.webkitFullscreenElement) {
          document.exitFullscreen?.().catch(() => {});
          document.webkitExitFullscreen?.();
        }
        setPseudoFullscreen(false);
      } else if (data.type === 'RECESS_OPEN_IN_PROXY' && typeof data.url === 'string') {
        const nextUrl = safeHttpNavUrl(data.url);
        if (nextUrl) {
          setEmbeddedStaticMode('relay');
          setEmbeddedError('');
          setEmbeddedTargetUrl(nextUrl);
          setEmbeddedReloadNonce((n) => n + 1);
          if (data.fullscreen && !isFullscreen) {
            handleFullscreen();
          }
        }
      } else if (
        data.type === 'RECESS_PROXY_NAV' &&
        typeof data.url === 'string' &&
        embeddedTargetUrl
      ) {
        const nextUrl = safeHttpNavUrl(data.url, embeddedTargetUrl);
        if (nextUrl) {
          setEmbeddedTargetUrl(nextUrl);
          setEmbeddedReloadNonce((n) => n + 1);
        }
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  });

  useEffect(() => {
    if (!playlistMenuOpen) return undefined;
    const onClickOutside = (e) => {
      if (playlistMenuRef.current && !playlistMenuRef.current.contains(e.target)) {
        setPlaylistMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, [playlistMenuOpen]);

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
    if (!reportOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setReportOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [reportOpen]);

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
    if (embeddedTargetUrl) {
      setEmbeddedError('');
      setEmbeddedReloadNonce((n) => n + 1);
      setFrameKey((k) => k + 1);
      return;
    }
    setIsLoading(true);
    setFrameKey((k) => k + 1);
  };

  const handleBackToLauncher = () => {
    setEmbeddedTargetUrl(null);
    setEmbeddedSrcDoc('');
    setEmbeddedError('');
    setEmbeddedLoading(false);
    setEmbeddedStaticMode('relay');
    setIsLoading(true);
    setFrameKey((k) => k + 1);
  };

  const handleFullscreen = () => {
    const el = stageRef.current;
    if (!el) return;

    if (document.fullscreenElement || document.webkitFullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
      document.webkitExitFullscreen?.();
      setPseudoFullscreen(false);
      return;
    }

    if (pseudoFullscreen) {
      setPseudoFullscreen(false);
      return;
    }

    // Try native Fullscreen API first; on mobile browsers (especially iOS Safari)
    // where div fullscreen is unsupported or rejected, seamlessly use CSS pseudo-fullscreen.
    if (el.requestFullscreen) {
      try {
        const result = el.requestFullscreen({ navigationUI: 'hide' });
        if (result && typeof result.catch === 'function') {
          result.catch(() => setPseudoFullscreen(true));
        }
      } catch {
        setPseudoFullscreen(true);
      }
    } else if (el.webkitRequestFullscreen) {
      try {
        el.webkitRequestFullscreen();
        window.setTimeout(() => {
          if (!document.fullscreenElement && !document.webkitFullscreenElement) {
            setPseudoFullscreen(true);
          }
        }, 250);
      } catch {
        setPseudoFullscreen(true);
      }
    } else {
      setPseudoFullscreen(true);
    }
  };

  const handleCreateAndAddPlaylist = (e) => {
    e.preventDefault();
    const name = newPlaylistName.trim();
    if (!name || !onCreatePlaylist) return;
    const createdId = onCreatePlaylist(name, game.id);
    if (createdId) {
      setNewPlaylistName('');
    }
  };

  const handleSubmitReport = async (e) => {
    e.preventDefault();
    if (!authUser) return;
    setReportSubmitting(true);
    setReportFeedback(null);
    try {
      await submitGameReport({
        gameId: game.id,
        gameTitle: game.title,
        reason: reportReason,
        note: reportNote,
        reporterUid: authUser.uid,
        reporterName: userProfile?.username || authUser.displayName || 'Player',
      });
      setReportFeedback({ type: 'success', text: 'Report sent. Thanks for helping keep the arcade working!' });
      setReportNote('');
      window.setTimeout(() => {
        setReportOpen(false);
        setReportFeedback(null);
      }, 1400);
    } catch (err) {
      setReportFeedback({ type: 'error', text: err?.message || 'Could not send report. Please try again.' });
    } finally {
      setReportSubmitting(false);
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
              <span>{effectiveIsApp ? 'Apps' : 'Library'}</span>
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

            {onToggleGameInPlaylist && (
              <div className="relative" ref={playlistMenuRef}>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setPlaylistMenuOpen((open) => !open)}
                  aria-expanded={playlistMenuOpen}
                  className={`w-full inline-flex items-center justify-center sm:justify-start gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl border text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    playlistMenuOpen
                      ? 'accent-soft-box'
                      : dimLights
                        ? 'bg-slate-950 border-slate-700 text-slate-200 hover:bg-slate-800'
                        : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <FolderPlus className="w-4 h-4" aria-hidden="true" />
                  <span>Playlist</span>
                </motion.button>

                <AnimatePresence>
                  {playlistMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 4, scale: 0.98 }}
                      transition={{ duration: 0.16 }}
                      className="absolute right-0 mt-2 w-64 p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl z-50"
                    >
                      <div className="text-xs font-bold text-slate-800 dark:text-slate-100 mb-2">
                        Save to Playlist
                      </div>
                      {playlists.length > 0 ? (
                        <ul className="space-y-1 max-h-44 overflow-y-auto mb-2.5">
                          {playlists.map((pl) => {
                            const active = pl.gameIds.includes(game.id);
                            return (
                              <li key={pl.id}>
                                <button
                                  type="button"
                                  onClick={() => onToggleGameInPlaylist(pl.id, game.id)}
                                  className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                                    active
                                      ? 'accent-soft-box'
                                      : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200'
                                  }`}
                                >
                                  <span className="truncate">{pl.name}</span>
                                  {active && <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      ) : (
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-2.5">
                          Create a folder like &ldquo;Quick Break&rdquo; or &ldquo;Multiplayer&rdquo;.
                        </p>
                      )}
                      {onCreatePlaylist && (
                        <form onSubmit={handleCreateAndAddPlaylist} className="flex items-center gap-1.5">
                          <input
                            type="text"
                            value={newPlaylistName}
                            onChange={(e) => setNewPlaylistName(e.target.value)}
                            maxLength={40}
                            placeholder="New playlist..."
                            className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
                          />
                          <button
                            type="submit"
                            className="inline-flex items-center justify-center w-8 h-8 rounded-lg accent-solid-btn shrink-0 cursor-pointer"
                            aria-label="Create playlist"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </form>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => {
                setReportFeedback(null);
                setReportOpen(true);
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl border text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                dimLights
                  ? 'bg-slate-950 border-slate-700 text-slate-200 hover:bg-slate-800'
                  : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Flag className="w-4 h-4 text-rose-500 dark:text-rose-400" aria-hidden="true" />
              <span>Report</span>
            </motion.button>

            {embeddedTargetUrl && (
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={handleBackToLauncher}
                title="Return to mirror picker & launch options"
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl border text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  dimLights
                    ? 'bg-slate-950 border-slate-700 text-slate-200 hover:bg-slate-800'
                    : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200'
                }`}
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Mirrors</span>
              </motion.button>
            )}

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
              <span>{embeddedTargetUrl ? 'Reload' : 'Restart'}</span>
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

            {(embeddedTargetUrl || game.externalUrl) && (
              <a
                href={embeddedTargetUrl || game.externalUrl}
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

            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={handleFullscreen}
              className="inline-flex items-center justify-center sm:justify-start gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isFullscreen ? (
                <>
                  <Minimize2 className="w-4 h-4" aria-hidden="true" />
                  <span>Exit FS</span>
                </>
              ) : (
                <>
                  <Maximize2 className="w-4 h-4" aria-hidden="true" />
                  <span>Fullscreen</span>
                </>
              )}
            </motion.button>
          </div>
        </motion.div>

        {/* Iframe stage with entrance reveal, theater ambient glow, and mobile CSS pseudo-fullscreen fallback */}
        <motion.div
          ref={stageRef}
          initial={reducedMotion ? false : { opacity: 0, scale: 0.988 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className={
            pseudoFullscreen
              ? 'fixed inset-0 z-[9999] w-screen h-[100dvh] m-0 rounded-none border-0 bg-black overflow-hidden'
              : `${
                  dimLights && spotlightGlow ? 'theater-stage-glow' : 'card-cinema'
                } mt-3 sm:mt-4 relative w-full h-[60vh] min-h-[320px] sm:h-[min(75vh,740px)] sm:min-h-[420px] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 accent-border-panel bg-slate-100 dark:bg-slate-950 transition-shadow duration-300`
          }
        >
          {pseudoFullscreen && (
            <div
              style={{
                top: 'max(12px, env(safe-area-inset-top))',
                right: 'max(12px, env(safe-area-inset-right))',
              }}
              className="fixed z-[10000] flex items-center gap-2"
            >
              {panicEnabled && onTriggerPanic && (
                <button
                  type="button"
                  data-sfx="none"
                  onClick={onTriggerPanic}
                  title="Panic Escape (Shift + P)"
                  aria-label="Panic Escape"
                  className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl bg-rose-600/90 hover:bg-rose-500 text-white border border-rose-300/40 text-xs font-bold shadow-2xl backdrop-blur-md cursor-pointer"
                >
                  <span>Esc</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setPseudoFullscreen(false)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl bg-slate-950/85 hover:bg-slate-900 text-white border border-white/25 text-xs font-bold shadow-2xl backdrop-blur-md cursor-pointer"
              >
                <Minimize2 className="w-4 h-4" aria-hidden="true" />
                <span>Exit Fullscreen</span>
              </button>
            </div>
          )}
          <AnimatePresence>
            {(isLoading || embeddedLoading) && (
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
                  {effectiveIsApp ? (
                    <Smartphone className="w-4 h-4 accent-fg absolute" aria-hidden="true" />
                  ) : (
                    <Gamepad2 className="w-4 h-4 accent-fg absolute" aria-hidden="true" />
                  )}
                </div>
                <div className="text-center max-w-md w-full px-4">
                  <p className="text-sm sm:text-base font-semibold text-slate-800 dark:text-slate-100">
                    {embeddedTargetUrl ? `Loading ${game.title}` : `Preparing ${game.title}`}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {embeddedTargetUrl
                      ? embeddedBackend === 'server'
                        ? 'Connecting live stage frame...'
                        : 'Connecting live viewport inside this stage...'
                      : 'Initializing launcher frame...'}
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

          {embeddedTargetUrl ? (
            embeddedError ? (
              <div className="w-full h-full flex flex-col items-center justify-center p-6 sm:p-8 text-center bg-slate-50 dark:bg-slate-950">
                <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/35 flex items-center justify-center text-amber-500 mb-3">
                  <AlertTriangle className="w-6 h-6" aria-hidden="true" />
                </div>
                <p className="text-base font-bold text-slate-900 dark:text-slate-50">
                  Couldn&apos;t load {game.title} in Live Relay
                </p>
                <p className="mt-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-md">
                  {embeddedError}
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEmbeddedStaticMode('direct');
                      setEmbeddedError('');
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-xl accent-solid-btn text-xs font-bold cursor-pointer"
                  >
                    <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Try Direct Embed</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEmbeddedStaticMode('relay');
                      setEmbeddedError('');
                      setEmbeddedReloadNonce((n) => n + 1);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Retry Relay</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleBackToLauncher}
                    className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Back to Mirrors</span>
                  </button>
                  <a
                    href={embeddedTargetUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Open New Tab</span>
                  </a>
                </div>
              </div>
            ) : embeddedBackend === 'server' ? (
              <iframe
                ref={iframeRef}
                key={`embedded-srv-${game.id}-${embeddedTargetUrl}-${embeddedReloadNonce}-${frameKey}`}
                src={`/api/proxy?url=${encodeURIComponent(embeddedTargetUrl)}`}
                title={`${game.title} — ${embeddedProvider || 'Live Stage'}`}
                allow="fullscreen; autoplay; encrypted-media; clipboard-read; clipboard-write; microphone; camera; pointer-lock; gamepad; accelerometer; gyroscope"
                onLoad={handleIframeLoad}
                style={iframeStyle}
                className={iframeStyle ? 'border-0 block bg-black' : 'w-full h-full border-0 block bg-black'}
              />
            ) : embeddedBackend === 'static' && embeddedStaticMode === 'direct' ? (
              <iframe
                ref={iframeRef}
                key={`embedded-dir-${game.id}-${embeddedTargetUrl}-${embeddedReloadNonce}-${frameKey}`}
                src={embeddedTargetUrl}
                title={`${game.title} — Direct Embed`}
                allow="fullscreen; autoplay; encrypted-media; clipboard-read; clipboard-write; microphone; camera; pointer-lock; gamepad; accelerometer; gyroscope"
                onLoad={handleIframeLoad}
                style={iframeStyle}
                className={iframeStyle ? 'border-0 block bg-black' : 'w-full h-full border-0 block bg-black'}
              />
            ) : embeddedSrcDoc ? (
              <iframe
                ref={iframeRef}
                key={`embedded-relay-${game.id}-${embeddedTargetUrl}-${embeddedReloadNonce}-${frameKey}`}
                srcDoc={embeddedSrcDoc}
                title={`${game.title} — ${embeddedProvider || 'Live Relay'}`}
                allow="fullscreen; autoplay; encrypted-media; clipboard-read; clipboard-write; microphone; camera; pointer-lock; gamepad; accelerometer; gyroscope"
                onLoad={handleIframeLoad}
                style={iframeStyle}
                className={iframeStyle ? 'border-0 block bg-white dark:bg-slate-950' : 'w-full h-full border-0 block bg-white dark:bg-slate-950'}
              />
            ) : null
          ) : iframeConfig.src ? (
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
                {effectiveIsApp ? 'App frame unavailable' : 'Game frame unavailable'}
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
            {effectiveIsApp ? 'More Apps' : 'More Games'}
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
      {/* Report Broken Game Modal */}
      <AnimatePresence>
        {reportOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setReportOpen(false)}
            className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 6 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="report-game-title"
              className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-5 sm:p-6"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 id="report-game-title" className="font-display text-lg font-bold text-slate-900 dark:text-slate-50">
                    Report Issue
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {game.title}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setReportOpen(false)}
                  aria-label="Close report dialog"
                  className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {!authUser ? (
                <div className="mt-5 p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-center">
                  <p className="text-sm text-slate-700 dark:text-slate-300">
                    Sign in to submit a broken game or mirror report so we can track and fix it.
                  </p>
                  {onOpenAccount && (
                    <button
                      type="button"
                      onClick={() => {
                        setReportOpen(false);
                        onOpenAccount();
                      }}
                      className="mt-3 px-4 py-2 min-h-[40px] rounded-xl accent-solid-btn text-sm font-bold cursor-pointer"
                    >
                      Sign In to Report
                    </button>
                  )}
                </div>
              ) : (
                <form onSubmit={handleSubmitReport} className="mt-4 space-y-4">
                  <div>
                    <label htmlFor="report-reason" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      What went wrong?
                    </label>
                    <select
                      id="report-reason"
                      value={reportReason}
                      onChange={(e) => setReportReason(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
                    >
                      {REPORT_REASONS.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="report-note" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      Extra details (optional)
                    </label>
                    <textarea
                      id="report-note"
                      rows={3}
                      maxLength={400}
                      value={reportNote}
                      onChange={(e) => setReportNote(e.target.value)}
                      placeholder="Device, browser, or error message..."
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500/40 resize-none"
                    />
                  </div>

                  {reportFeedback && (
                    <div
                      className={`px-3 py-2 rounded-xl text-xs font-medium ${
                        reportFeedback.type === 'success'
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                          : 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30'
                      }`}
                    >
                      {reportFeedback.text}
                    </div>
                  )}

                  <div className="flex items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setReportOpen(false)}
                      className="px-4 py-2 min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={reportSubmitting}
                      className="px-4 py-2 min-h-[40px] rounded-xl bg-rose-500 hover:bg-rose-400 disabled:opacity-60 text-white text-xs font-bold cursor-pointer"
                    >
                      {reportSubmitting ? 'Sending...' : 'Send Report'}
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
