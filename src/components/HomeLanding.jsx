import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Play,
  ArrowRight,
  Search,
  X,
  Smartphone,
  History,
  Gamepad2,
  MonitorDown,
} from 'lucide-react';
import { matchesGameSearch } from '../utils/search.js';
import AnimatedRecessLogo from './AnimatedRecessLogo.jsx';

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
  apps = [],
  recentGames = [],
  showTopStrip = true,
  isDesktopMode = false,
  onlineCount = 0,
  reducedMotion = false,
  visualQuality = 'balanced',
  onEnterCatalog,
  onEnterApps,
  onOpenDesktopApp,
  onPlayGame,
}) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const [homeSearch, setHomeSearch] = useState('');
  const [directoryScope, setDirectoryScope] = useState('all'); // 'all' | 'games' | 'apps'
  const [clockLabel, setClockLabel] = useState(() =>
    new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
  );

  useEffect(() => {
    const timer = window.setInterval(() => {
      setClockLabel(new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }));
    }, 15000);
    return () => window.clearInterval(timer);
  }, []);

  const latestRecent = recentGames[0] || null;

  const sortedDirectory = useMemo(() => {
    const q = homeSearch.trim();
    const gameEntries =
      directoryScope === 'apps'
        ? []
        : games.map((g) => ({ ...g, isApp: false }));
    const appEntries =
      directoryScope === 'games'
        ? []
        : apps.map((a) => ({ ...a, isApp: true }));
    const combined = [...gameEntries, ...appEntries];
    const list = q ? combined.filter((g) => matchesGameSearch(g, q)) : combined;
    list.sort((a, b) => a.title.localeCompare(b.title));
    return list;
  }, [games, apps, homeSearch, directoryScope]);

  useEffect(() => {
    if (visualQuality === 'low') return undefined;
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
      className="relative min-h-[calc(100vh-3.75rem)] flex items-center justify-center overflow-x-hidden bg-slate-950 text-slate-100"
    >
      {visualQuality !== 'low' && (
        <>
          {/* Interactive floating white dots + connecting lines canvas */}
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="absolute inset-0 w-full h-full pointer-events-none opacity-80"
          />

          {/* Console ambient atmospheric vignette */}
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_24%_32%,rgba(56,189,248,0.12),transparent_58%),radial-gradient(ellipse_at_center,transparent_28%,rgba(2,6,23,0.84)_100%)]"
          />
        </>
      )}

      <div className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-12 items-center">
          {/* Left Cinematic Intro + Single Primary Action + Resume */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 text-center lg:text-left"
          >
            <p className="text-xs font-medium text-sky-300/90 tabular-nums tracking-wide">
              {clockLabel}
              <span aria-hidden="true" className="mx-2 text-slate-600">·</span>
              {games.length} games
              <span aria-hidden="true" className="mx-2 text-slate-600">·</span>
              {apps.length} apps
              {onlineCount > 0 ? (
                <>
                  <span aria-hidden="true" className="mx-2 text-slate-600">·</span>
                  <span className="text-emerald-300">{onlineCount} online</span>
                </>
              ) : null}
            </p>

            <div className="mt-3.5 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 sm:gap-4">
              <AnimatedRecessLogo
                sizeClass="w-12 h-12 sm:w-14 sm:h-14"
                radiusClass="rounded-2xl"
                innerRadiusClass="rounded-[14px]"
                iconClass="w-6 h-6"
                alt="Recess Arcade logo"
                hero
              />
              <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-tight text-white leading-[1.04] text-balance">
                Recess Arcade
              </h1>
            </div>
            <p className="mt-3.5 text-sm sm:text-base text-slate-300/90 leading-relaxed max-w-md mx-auto lg:mx-0">
              Instant browser games, cloud apps, a custom console emulator, and a built-in proxy—ready in one clean hub.
            </p>

            <div className="mt-6 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-center lg:justify-start gap-3">
              <motion.button
                type="button"
                whileHover={reducedMotion ? undefined : { y: -1.5 }}
                whileTap={{ scale: 0.98 }}
                onClick={onEnterCatalog}
                className="btn-enter-stream normal-case w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 min-h-[46px] rounded-xl text-sm sm:text-base font-bold cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300 group whitespace-nowrap shrink-0"
              >
                <span>Enter Arcade</span>
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </motion.button>

              <div className="flex items-center justify-center lg:justify-start gap-2">
                {apps.length > 0 && onEnterApps && (
                  <button
                    type="button"
                    onClick={() => onEnterApps()}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-xl bg-white/8 hover:bg-white/14 border border-white/12 text-xs sm:text-sm font-semibold text-slate-100 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Smartphone className="w-4 h-4 text-sky-300 shrink-0" aria-hidden="true" />
                    <span>Browse Apps</span>
                  </button>
                )}

                {!isDesktopMode && onOpenDesktopApp && (
                  <button
                    type="button"
                    onClick={onOpenDesktopApp}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-xl text-xs sm:text-sm font-medium text-emerald-300 hover:text-emerald-200 hover:bg-emerald-500/10 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <MonitorDown className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="md:hidden">Install</span>
                    <span className="hidden md:inline">Desktop App</span>
                  </button>
                )}
              </div>
            </div>

            {/* Continue Playing Console Quick-Resume Strip */}
            {latestRecent && (
              <motion.button
                type="button"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
                whileHover={reducedMotion ? undefined : { y: -2 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => onPlayGame(latestRecent)}
                className="mt-6 w-full max-w-md mx-auto lg:mx-0 flex items-center justify-between gap-3 p-2.5 pr-3 rounded-xl bg-slate-900/75 cinema-header border border-white/10 hover:border-sky-400/40 text-left transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-lg overflow-hidden bg-slate-800 shrink-0 flex items-center justify-center">
                    {latestRecent.thumbnail ? (
                      <img
                        src={latestRecent.thumbnail}
                        alt=""
                        referrerPolicy="no-referrer"
                        className={`w-full h-full ${latestRecent.imageFit === 'contain' ? 'object-contain p-1' : 'object-cover'} transition-transform duration-200 group-hover:scale-105`}
                      />
                    ) : (
                      <Gamepad2 className="w-4 h-4 text-slate-400" aria-hidden="true" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-sky-300/90">
                      <History className="w-3 h-3" aria-hidden="true" />
                      <span>Continue playing</span>
                    </div>
                    <div className="font-display text-sm font-semibold text-white truncate">
                      {latestRecent.title}
                    </div>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[32px] rounded-lg bg-emerald-500 group-hover:bg-emerald-400 text-slate-950 text-xs font-bold shrink-0 transition-colors">
                  <Play className="w-3 h-3 fill-current" aria-hidden="true" />
                  <span>Resume</span>
                </span>
              </motion.button>
            )}
          </motion.div>

          {/* Right Quick-Launcher Directory */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6"
          >
            <div className="rounded-2xl bg-slate-900/72 cinema-header border border-white/10 card-cinema overflow-hidden">
              <div className="px-4 py-3 border-b border-white/8 space-y-2.5">
                <div className="flex items-center justify-between gap-2.5">
                  <h2 className="font-display text-sm font-semibold text-white tabular-nums">
                    Quick Launcher
                    <span className="ml-2 font-sans text-xs font-normal text-slate-400">
                      {sortedDirectory.length} {sortedDirectory.length === 1 ? 'title' : 'titles'}
                    </span>
                  </h2>

                  <div
                    role="group"
                    aria-label="Quick launcher scope"
                    className="inline-flex items-center gap-0.5 p-0.5 rounded-lg bg-slate-950/75"
                  >
                    {[
                      { id: 'all', label: 'All' },
                      { id: 'games', label: 'Games' },
                      { id: 'apps', label: 'Apps' },
                    ].map((scope) => {
                      const active = directoryScope === scope.id;
                      return (
                        <button
                          key={scope.id}
                          type="button"
                          onClick={() => setDirectoryScope(scope.id)}
                          aria-pressed={active}
                          className={`relative px-2.5 py-1 min-h-[28px] text-[11px] font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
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
                    placeholder="Filter by title, alias, or genre..."
                    aria-label="Search games on home directory"
                    className="w-full pl-8 pr-8 py-1.5 min-h-[36px] text-xs sm:text-sm rounded-lg bg-slate-950/80 border border-white/10 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-400/70 transition-colors"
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
                  transition={{ duration: 0.14 }}
                  className="divide-y divide-white/6 max-h-[340px] sm:max-h-[372px] overflow-y-auto"
                  aria-label="Available games"
                >
                  {sortedDirectory.length === 0 ? (
                    <li className="px-4 py-10 text-center text-xs text-slate-400">
                      No titles matched &ldquo;{homeSearch}&rdquo;.
                    </li>
                  ) : (
                    sortedDirectory.map((game) => (
                      <li key={`${game.isApp ? 'app' : 'web'}-${game.id}`}>
                        <button
                          type="button"
                          onClick={() => onPlayGame(game)}
                          className="w-full px-4 py-2 min-h-[52px] text-left flex items-center justify-between gap-3 hover:bg-white/6 transition-colors duration-150 group cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-sky-300"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <LauncherThumb src={game.thumbnail} title={game.title} imageFit={game.imageFit} />
                            <div className="min-w-0 transition-transform duration-150 group-hover:translate-x-0.5">
                              <div
                                className={`font-display text-sm font-semibold text-white transition-colors truncate ${
                                  game.isApp ? 'group-hover:text-cyan-300' : 'group-hover:text-sky-300'
                                }`}
                              >
                                {game.titleStyle === 'glitch-red' ? (
                                  <span className="glitch-title-red" aria-label={game.title}>
                                    {game.displayTitle || game.title}
                                  </span>
                                ) : (
                                  game.title
                                )}
                              </div>
                              <div className="flex flex-wrap items-center gap-x-1.5 text-[11px] text-slate-400">
                                {game.isApp ? (
                                  <>
                                    <span className="text-cyan-300/90">App</span>
                                    <span aria-hidden="true">·</span>
                                    <span>{game.difficulty || 'Cloud'}</span>
                                  </>
                                ) : (
                                  <>
                                    <span>{game.category}</span>
                                    <span aria-hidden="true">·</span>
                                    <span>{game.players}</span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>

                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-1 min-h-[28px] rounded-md text-[11px] font-semibold transition-colors duration-150 shrink-0 ${
                              game.isApp
                                ? 'text-cyan-300/90 group-hover:bg-cyan-400 group-hover:text-slate-950'
                                : 'text-slate-300 group-hover:bg-sky-400 group-hover:text-slate-950'
                            }`}
                          >
                            {game.isApp ? (
                              <Smartphone className="w-3 h-3" aria-hidden="true" />
                            ) : (
                              <Play className="w-3 h-3 fill-current" aria-hidden="true" />
                            )}
                            <span>{game.isApp ? 'Open' : 'Play'}</span>
                          </span>
                        </button>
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
