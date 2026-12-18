import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Play,
  ArrowRight,
  Search,
  X,
  Download,
  HardDriveDownload,
  History,
  Gamepad2,
  MonitorDown,
} from 'lucide-react';
import { matchesGameSearch } from '../utils/search.js';
import recessLogo from '../assets/images/recess_arcade_logo_1797455966411.jpg';

function LauncherThumb({ src, title, imageFit }) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div className="w-10 h-10 rounded-lg bg-slate-800/90 border border-white/10 flex items-center justify-center shrink-0 text-slate-400">
        <Gamepad2 className="w-4 h-4" aria-hidden="true" />
      </div>
    );
  }

  return (
    <div className="w-10 h-10 rounded-lg overflow-hidden bg-slate-950 border border-white/10 shrink-0 flex items-center justify-center">
      <img
        src={src}
        alt={title ? '' : ''}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`w-full h-full ${imageFit === 'contain' ? 'object-contain p-0.5' : 'object-cover'} transition-transform duration-200 group-hover:scale-105`}
      />
    </div>
  );
}

export default function HomeLanding({
  games,
  downloads = [],
  recentGames = [],
  showTopStrip = true,
  isDesktopMode = false,
  onlineCount = 0,
  reducedMotion = false,
  visualQuality = 'balanced',
  onEnterCatalog,
  onEnterDownloads,
  onOpenDesktopApp,
  onPlayGame,
}) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const [homeSearch, setHomeSearch] = useState('');
  const [directoryScope, setDirectoryScope] = useState('all'); // 'all' | 'browser' | 'downloads'
  const [logoFailed, setLogoFailed] = useState(false);
  const [clockLabel, setClockLabel] = useState(() =>
    new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
  );

  useEffect(() => {
    const timer = window.setInterval(() => {
      setClockLabel(new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }));
    }, 15000);
    return () => window.clearInterval(timer);
  }, []);

  const totalLibraryCount = games.length + downloads.length;
  const latestRecent = recentGames[0] || null;

  const sortedDirectory = useMemo(() => {
    const q = homeSearch.trim();
    const browserEntries =
      directoryScope === 'downloads'
        ? []
        : games.map((g) => ({ ...g, isDownloadable: false }));
    const downloadEntries =
      directoryScope === 'browser'
        ? []
        : downloads.map((d) => ({ ...d, isDownloadable: true }));
    const combined = [...browserEntries, ...downloadEntries];
    const list = q ? combined.filter((g) => matchesGameSearch(g, q)) : combined;
    list.sort((a, b) => a.title.localeCompare(b.title));
    return list;
  }, [games, downloads, homeSearch, directoryScope]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isMotionReduced =
      reducedMotion ||
      visualQuality === 'low' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const maxDpr =
      visualQuality === 'low'
        ? 1
        : visualQuality === 'balanced'
          ? 1.5
          : visualQuality === 'high'
            ? 2
            : 3;

    const densityFactor =
      visualQuality === 'low'
        ? 0.55
        : visualQuality === 'balanced'
          ? 1
          : visualQuality === 'high'
            ? 1.3
            : 1.55;

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    let animId = null;

    const pointer = { x: -9999, y: -9999, active: false };
    let particles = [];

    function createParticles(w, h) {
      const base = Math.max(36, Math.min(92, Math.floor((w * h) / 14500)));
      const targetCount = Math.round(base * densityFactor);
      const next = [];
      for (let i = 0; i < targetCount; i++) {
        next.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.55,
          vy: (Math.random() - 0.5) * 0.55,
          r: 1.35 + Math.random() * 1.9,
        });
      }
      return next;
    }

    function resize() {
      const rect = container.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (particles.length === 0) {
        particles = createParticles(width, height);
      } else {
        for (let i = 0; i < particles.length; i++) {
          if (particles[i].x > width) particles[i].x = Math.random() * width;
          if (particles[i].y > height) particles[i].y = Math.random() * height;
        }
      }
    }

    function stepAndDraw() {
      ctx.clearRect(0, 0, width, height);

      const maxLinkDist = visualQuality === 'ultra' ? 162 : 148;
      const pointerLinkDist = 190;

      if (!isMotionReduced) {
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];

          if (pointer.active) {
            const dx = pointer.x - p.x;
            const dy = pointer.y - p.y;
            const distSq = dx * dx + dy * dy;
            if (distSq > 900 && distSq < pointerLinkDist * pointerLinkDist) {
              const dist = Math.sqrt(distSq);
              p.vx += (dx / dist) * 0.014;
              p.vy += (dy / dist) * 0.014;
            }
          }

          p.vx *= 0.992;
          p.vy *= 0.992;
          const speed = Math.hypot(p.vx, p.vy);
          if (speed > 1.35) {
            p.vx = (p.vx / speed) * 1.35;
            p.vy = (p.vy / speed) * 1.35;
          } else if (speed < 0.14) {
            p.vx += (Math.random() - 0.5) * 0.06;
            p.vy += (Math.random() - 0.5) * 0.06;
          }

          p.x += p.vx;
          p.y += p.vy;

          if (p.x <= 0) {
            p.x = 0;
            p.vx = Math.abs(p.vx);
          } else if (p.x >= width) {
            p.x = width;
            p.vx = -Math.abs(p.vx);
          }
          if (p.y <= 0) {
            p.y = 0;
            p.vy = Math.abs(p.vy);
          } else if (p.y >= height) {
            p.y = height;
            p.vy = -Math.abs(p.vy);
          }
        }
      }

      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < maxLinkDist * maxLinkDist) {
            const dist = Math.sqrt(distSq);
            const alpha = (1 - dist / maxLinkDist) * (visualQuality === 'ultra' ? 0.34 : 0.28);
            ctx.strokeStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      if (pointer.active && !isMotionReduced) {
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          const dx = pointer.x - p.x;
          const dy = pointer.y - p.y;
          const dist = Math.hypot(dx, dy);
          if (dist < pointerLinkDist) {
            const alpha = (1 - dist / pointerLinkDist) * 0.55;
            ctx.strokeStyle = `rgba(125, 211, 252, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1.25;
            ctx.beginPath();
            ctx.moveTo(pointer.x, pointer.y);
            ctx.lineTo(p.x, p.y);
            ctx.stroke();
          }
        }
      }

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        ctx.fillStyle = visualQuality === 'ultra' ? 'rgba(255, 255, 255, 0.95)' : 'rgba(255, 255, 255, 0.88)';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!isMotionReduced) {
        animId = window.requestAnimationFrame(stepAndDraw);
      }
    }

    function handlePointerMove(e) {
      if (isMotionReduced) return;
      const rect = container.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    }

    function handlePointerLeave() {
      pointer.active = false;
    }

    function handlePointerDown(e) {
      if (isMotionReduced) return;
      const rect = container.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const clickY = e.clientY - rect.top;
      pointer.x = clickX;
      pointer.y = clickY;
      pointer.active = true;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const dx = p.x - clickX;
        const dy = p.y - clickY;
        const dist = Math.hypot(dx, dy);
        if (dist > 1 && dist < 210) {
          const force = (1 - dist / 210) * 1.65;
          p.vx += (dx / dist) * force;
          p.vy += (dy / dist) * force;
        }
      }
    }

    resize();
    stepAndDraw();

    const ro = new ResizeObserver(() => resize());
    ro.observe(container);

    container.addEventListener('pointermove', handlePointerMove);
    container.addEventListener('pointerleave', handlePointerLeave);
    container.addEventListener('pointerdown', handlePointerDown);

    return () => {
      if (animId) window.cancelAnimationFrame(animId);
      ro.disconnect();
      container.removeEventListener('pointermove', handlePointerMove);
      container.removeEventListener('pointerleave', handlePointerLeave);
      container.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [reducedMotion, visualQuality]);

  return (
    <section
      ref={containerRef}
      aria-label="Home landing"
      className={`relative ${
        showTopStrip ? 'min-h-[calc(100vh-5.75rem)]' : 'min-h-[calc(100vh-4rem)]'
      } flex items-center justify-center overflow-x-hidden bg-slate-900 dark:bg-slate-950 text-slate-100`}
    >
      {/* Interactive floating white dots + connecting lines canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none"
      />

      {/* Console ambient atmospheric vignette */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_28%_35%,rgba(56,189,248,0.14),transparent_55%),radial-gradient(ellipse_at_center,transparent_25%,rgba(2,6,23,0.78)_100%)]"
      />

      <div className="relative z-10 w-full max-w-6xl mx-auto px-3.5 sm:px-6 lg:px-8 py-6 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-12 items-center">
          {/* Left Console Intro + Enter + Resume */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 text-center lg:text-left"
          >
            <p className="text-[11px] sm:text-xs font-medium text-sky-300/90 tabular-nums tracking-wide">
              {clockLabel} · {totalLibraryCount} Titles{onlineCount > 0 ? ` · ${onlineCount} Online` : ''} · Instant Play &amp; Desktop Releases
            </p>

            <div className="mt-3 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 sm:gap-4">
              {logoFailed ? (
                <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl bg-slate-800 border border-white/15 flex items-center justify-center shadow-lg shrink-0">
                  <Gamepad2 className="w-6 h-6 sm:w-7 sm:h-7 text-sky-400" aria-hidden="true" />
                </div>
              ) : (
                <img
                  src={recessLogo}
                  alt="Recess Arcade logo"
                  referrerPolicy="no-referrer"
                  onError={() => setLogoFailed(true)}
                  className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl object-cover border border-white/15 shadow-lg shrink-0"
                />
              )}
              <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.35rem] font-bold tracking-tight text-white leading-[1.06] text-balance">
                Recess Arcade
              </h1>
            </div>
            <p className="mt-3 sm:mt-4 text-sm sm:text-lg text-slate-300 leading-relaxed max-w-md mx-auto lg:mx-0">
              Unblocked browser games and standalone downloadable releases ready to launch from one storefront.
            </p>

            <div className="mt-5 sm:mt-7 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-center lg:justify-start gap-2.5 sm:gap-3">
              <motion.button
                type="button"
                whileHover={reducedMotion ? undefined : { y: -2 }}
                whileTap={{ scale: 0.97 }}
                onClick={onEnterCatalog}
                className="btn-enter-stream normal-case w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 sm:px-8 py-3.5 min-h-[48px] rounded-xl text-base font-bold cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300 group whitespace-nowrap shrink-0"
              >
                <span>Enter Arcade</span>
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </motion.button>

              {(downloads.length > 0 && onEnterDownloads) || (!isDesktopMode && onOpenDesktopApp) ? (
                <div className="grid grid-cols-2 sm:flex items-center gap-2.5 sm:gap-3">
                  {downloads.length > 0 && onEnterDownloads && (
                    <motion.button
                      type="button"
                      whileHover={reducedMotion ? undefined : { y: -2 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => onEnterDownloads()}
                      className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-3 min-h-[48px] rounded-xl bg-white/10 hover:bg-white/16 border border-white/15 text-xs sm:text-sm font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <HardDriveDownload className="w-4 h-4 text-sky-300 shrink-0" aria-hidden="true" />
                      <span>Downloads ({downloads.length})</span>
                    </motion.button>
                  )}

                  {!isDesktopMode && onOpenDesktopApp && (
                    <motion.button
                      type="button"
                      whileHover={reducedMotion ? undefined : { y: -2 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={onOpenDesktopApp}
                      className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-3 min-h-[48px] rounded-xl bg-emerald-500/18 hover:bg-emerald-500/28 border border-emerald-400/35 text-xs sm:text-sm font-semibold text-emerald-200 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <MonitorDown className="w-4 h-4 text-emerald-300 shrink-0" aria-hidden="true" />
                      <span className="md:hidden">Mobile Version</span>
                      <span className="hidden md:inline">Install App</span>
                    </motion.button>
                  )}
                </div>
              ) : null}
            </div>

            {/* Continue Playing Console Quick-Resume Card */}
            {latestRecent && (
              <motion.button
                type="button"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                whileHover={reducedMotion ? undefined : { y: -3, scale: 1.006 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => onPlayGame(latestRecent)}
                className="mt-7 w-full max-w-md mx-auto lg:mx-0 flex items-center justify-between gap-4 p-3 rounded-2xl bg-slate-900/80 cinema-header border border-white/14 hover:border-sky-400/55 card-cinema text-left transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-12 h-12 rounded-xl overflow-hidden bg-slate-800 border border-white/10 shrink-0 flex items-center justify-center">
                    {latestRecent.thumbnail ? (
                      <img
                        src={latestRecent.thumbnail}
                        alt=""
                        referrerPolicy="no-referrer"
                        className={`w-full h-full ${latestRecent.imageFit === 'contain' ? 'object-contain p-1' : 'object-cover'} transition-transform duration-200 group-hover:scale-105`}
                      />
                    ) : (
                      <Gamepad2 className="w-5 h-5 text-slate-400" aria-hidden="true" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-sky-300">
                      <History className="w-3 h-3" aria-hidden="true" />
                      <span>Continue Playing</span>
                    </div>
                    <div className="font-display text-sm font-semibold text-white truncate mt-0.5">
                      {latestRecent.title}
                    </div>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[34px] rounded-lg bg-emerald-500 group-hover:bg-emerald-400 text-slate-950 text-xs font-bold shrink-0 transition-colors">
                  <Play className="w-3 h-3 fill-current" aria-hidden="true" />
                  <span>Resume</span>
                </span>
              </motion.button>
            )}
          </motion.div>

          {/* Right Quick-Launcher A-Z Directory */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.36, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6"
          >
            <div className="rounded-2xl bg-slate-900/82 cinema-header border border-white/14 card-cinema overflow-hidden">
              <div className="px-3.5 sm:px-5 py-3.5 sm:py-4 border-b border-white/10 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
                  <h2 className="font-display text-sm sm:text-base font-semibold text-white tabular-nums">
                    Quick Launcher · {sortedDirectory.length} {sortedDirectory.length === 1 ? 'Title' : 'Titles'}
                  </h2>

                  <div
                    role="group"
                    aria-label="Quick launcher scope"
                    className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-slate-950/75 border border-white/10"
                  >
                    {[
                      { id: 'all', label: 'All' },
                      { id: 'browser', label: 'Browser' },
                      { id: 'downloads', label: 'Downloads' },
                    ].map((scope) => {
                      const active = directoryScope === scope.id;
                      return (
                        <button
                          key={scope.id}
                          type="button"
                          onClick={() => setDirectoryScope(scope.id)}
                          aria-pressed={active}
                          className={`relative px-2.5 py-1.5 min-h-[30px] text-[11px] font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                            active ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="home-scope-pill"
                              transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                              className="absolute inset-0 rounded-md bg-white/14"
                            />
                          )}
                          <span className="relative z-10">{scope.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="relative">
                  <Search
                    className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={homeSearch}
                    onChange={(e) => setHomeSearch(e.target.value)}
                    placeholder="Search games by title, alias, or genre..."
                    aria-label="Search games on home directory"
                    className="w-full pl-8 pr-8 py-2 min-h-[40px] text-xs sm:text-sm rounded-lg bg-slate-950/85 border border-white/14 text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400 transition-colors"
                  />
                  {homeSearch && (
                    <button
                      type="button"
                      onClick={() => setHomeSearch('')}
                      aria-label="Clear home search"
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>

              <AnimatePresence mode="wait" initial={false}>
                <motion.ul
                  key={directoryScope}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.16 }}
                  className="divide-y divide-white/8 max-h-[340px] sm:max-h-[380px] overflow-y-auto"
                  aria-label="Available games"
                >
                  {sortedDirectory.length === 0 ? (
                    <li className="px-4 sm:px-5 py-10 text-center text-xs text-slate-400">
                      No titles matched &ldquo;{homeSearch}&rdquo;.
                    </li>
                  ) : (
                    sortedDirectory.map((game) => (
                      <li key={`${game.isDownloadable ? 'dl' : 'web'}-${game.id}`}>
                        {game.isDownloadable ? (
                          <button
                            type="button"
                            onClick={() => onEnterDownloads(game.id)}
                            className="w-full px-3.5 sm:px-5 py-2.5 min-h-[58px] text-left flex items-center justify-between gap-2.5 sm:gap-3 hover:bg-white/7 transition-colors duration-150 group cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-sky-300"
                          >
                            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                              <LauncherThumb src={game.thumbnail} title={game.title} imageFit={game.imageFit} />
                              <div className="min-w-0 transition-transform duration-150 group-hover:translate-x-0.5">
                                <div className="font-display text-sm sm:text-[15px] font-semibold text-white group-hover:text-emerald-300 transition-colors truncate">
                                  {game.title}
                                </div>
                                <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[11px] sm:text-xs text-slate-400">
                                  <span>{game.category}</span>
                                  <span aria-hidden="true">·</span>
                                  <span className="text-emerald-300">Download</span>
                                  <span className="hidden sm:inline" aria-hidden="true">·</span>
                                  <span className="hidden sm:inline">{game.hostLabel || 'Google Drive'}</span>
                                </div>
                              </div>
                            </div>

                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg bg-emerald-500/18 group-hover:bg-emerald-400 group-hover:text-slate-950 text-xs font-semibold text-emerald-200 transition-colors duration-150 shrink-0">
                              <Download className="w-3 h-3" aria-hidden="true" />
                              <span>Inspect</span>
                            </span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onPlayGame(game)}
                            className="w-full px-3.5 sm:px-5 py-2.5 min-h-[58px] text-left flex items-center justify-between gap-2.5 sm:gap-3 hover:bg-white/7 transition-colors duration-150 group cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-sky-300"
                          >
                            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                              <LauncherThumb src={game.thumbnail} title={game.title} imageFit={game.imageFit} />
                              <div className="min-w-0 transition-transform duration-150 group-hover:translate-x-0.5">
                                <div className="font-display text-sm sm:text-[15px] font-semibold text-white group-hover:text-sky-300 transition-colors truncate">
                                  {game.titleStyle === 'glitch-red' ? (
                                    <span className="glitch-title-red" aria-label={game.title}>
                                      {game.displayTitle || game.title}
                                    </span>
                                  ) : (
                                    game.title
                                  )}
                                </div>
                                <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[11px] sm:text-xs text-slate-400">
                                  <span>{game.category}</span>
                                  <span aria-hidden="true">·</span>
                                  <span>{game.players}</span>
                                  <span className="hidden sm:inline" aria-hidden="true">·</span>
                                  <span className="hidden sm:inline">{game.difficulty}</span>
                                </div>
                              </div>
                            </div>

                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg bg-white/10 group-hover:bg-sky-400 group-hover:text-slate-950 text-xs font-semibold text-white transition-colors duration-150 shrink-0">
                              <Play className="w-3 h-3 fill-current" aria-hidden="true" />
                              <span>Play</span>
                            </span>
                          </button>
                        )}
                      </li>
                    ))
                  )}
                </motion.ul>
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
