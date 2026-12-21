import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  Columns2,
  Cpu,
  Disc3,
  Download,
  ExternalLink,
  FolderOpen,
  Gamepad2,
  Globe,
  HardDrive,
  History,
  Lightbulb,
  Link2,
  Maximize2,
  Minimize2,
  Monitor,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  Volume2,
  AlertTriangle,
  CheckCircle2,
  X,
} from 'lucide-react';
import {
  EMULATOR_BRANDS,
  EMULATOR_CONSOLES,
  SHADER_OPTIONS,
} from '../data/emulatorConsoles.js';
import {
  buildStaticViewportSrcDoc,
  fetchRawHtmlViaCorsFallback,
  probeProxyBackend,
  safeHttpNavUrl,
} from '../utils/proxyViewport.js';

const EMU_HISTORY_KEY = 'recess_emu_history_v1';

function loadEmuHistory() {
  try {
    const raw = localStorage.getItem(EMU_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 12) : [];
  } catch {
    return [];
  }
}

function saveEmuHistory(list) {
  try {
    localStorage.setItem(EMU_HISTORY_KEY, JSON.stringify(list.slice(0, 12)));
  } catch {
    // ignore storage quota errors
  }
  return list.slice(0, 12);
}

function buildEmulatorSrcDoc({
  core,
  romUrl,
  romName,
  biosUrl,
  shader,
  volume,
  accent,
}) {
  const safeName = String(romName || 'Game ROM').replace(/[<>]/g, '');
  const config = {
    core,
    romUrl,
    biosUrl: biosUrl || '',
    gameName: safeName,
    shader: shader || '',
    volume: typeof volume === 'number' ? volume : 0.7,
    accent: accent || '#22d3ee',
  };

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${safeName}</title>
<style>
  html, body {
    margin: 0;
    padding: 0;
    width: 100%;
    height: 100%;
    overflow: hidden;
    background: #05080f;
    color: #e2e8f0;
    font-family: system-ui, -apple-system, sans-serif;
  }
  #game {
    width: 100%;
    height: 100%;
  }
</style>
</head>
<body>
<div id="game"></div>
<script>
  (function () {
    var cfg = ${JSON.stringify(config)};
    window.EJS_player = '#game';
    window.EJS_core = cfg.core;
    window.EJS_gameUrl = cfg.romUrl;
    window.EJS_gameName = cfg.gameName;
    window.EJS_pathtodata = 'https://cdn.emulatorjs.org/stable/data/';
    window.EJS_startOnLoaded = true;
    window.EJS_volume = cfg.volume;
    window.EJS_color = cfg.accent;
    window.EJS_FullscreenOnDoubleClick = true;
    if (cfg.biosUrl) {
      window.EJS_biosUrl = cfg.biosUrl;
    }
    if (cfg.shader) {
      window.EJS_defaultOptions = { shader: cfg.shader };
    }

    function forwardPanic(e) {
      if (!e.shiftKey || e.ctrlKey || e.metaKey || e.altKey) return;
      var k = String(e.key || '');
      if (k !== 'P' && k !== 'p' && e.code !== 'KeyP') return;
      e.preventDefault();
      e.stopPropagation();
      try {
        if (window.parent && window.parent !== window) {
          window.parent.postMessage({ type: 'RECESS_PANIC' }, '*');
        }
      } catch (err) {}
    }
    window.addEventListener('keydown', forwardPanic, true);
    document.addEventListener('keydown', forwardPanic, true);
  })();
</script>
<script src="https://cdn.emulatorjs.org/stable/data/loader.js"></script>
</body>
</html>`;
}

function LiveGamepadPanel({ brand }) {
  const [pad, setPad] = useState(null);

  useEffect(() => {
    let rafId = 0;

    const poll = () => {
      const list = navigator.getGamepads ? Array.from(navigator.getGamepads()).filter(Boolean) : [];
      const first = list[0];
      if (first) {
        setPad({
          id: first.id,
          index: first.index,
          buttons: first.buttons.slice(0, 16).map((b) => ({
            pressed: Boolean(b.pressed),
            value: Number(b.value || 0),
          })),
          axes: first.axes.slice(0, 4).map((a) => Math.round(Number(a || 0) * 100) / 100),
        });
      } else {
        setPad(null);
      }
      rafId = window.requestAnimationFrame(poll);
    };

    rafId = window.requestAnimationFrame(poll);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const face = brand?.faceLabels || ['A', 'B', 'X', 'Y'];
  const shoulder = brand?.shoulderLabels || ['L1', 'R1', 'L2', 'R2'];
  const buttonNames = [
    face[0],
    face[1],
    face[2],
    face[3],
    shoulder[0],
    shoulder[1],
    shoulder[2],
    shoulder[3],
    'Select',
    'Start',
    'L3',
    'R3',
    'Up',
    'Down',
    'Left',
    'Right',
  ];

  return (
    <div className="p-5 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
            style={{ backgroundColor: brand.accentSoft, color: brand.accent }}
          >
            <Gamepad2 className="w-4 h-4" aria-hidden="true" />
          </div>
          <div>
            <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              Live Controller Tester
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {pad
                ? `Connected: ${pad.id}`
                : 'Connect an Xbox, PlayStation DualSense/DualShock, or Bluetooth controller and press any button.'}
            </p>
          </div>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
            pad
              ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-600 dark:text-emerald-300'
              : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'
          }`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${pad ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`}
          />
          {pad ? 'Gamepad Live' : 'Waiting'}
        </span>
      </div>

      {pad && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 pt-1">
          <div className="md:col-span-8 flex flex-wrap gap-1.5">
            {pad.buttons.map((b, i) => (
              <div
                key={buttonNames[i] || i}
                style={
                  b.pressed
                    ? {
                        backgroundColor: brand.accent,
                        borderColor: brand.accent,
                        color: '#020617',
                      }
                    : undefined
                }
                className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-bold transition-colors tabular-nums ${
                  b.pressed
                    ? 'scale-95'
                    : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {buttonNames[i] || `B${i}`}
              </div>
            ))}
          </div>

          <div className="md:col-span-4 grid grid-cols-2 gap-2 text-[11px] font-mono text-slate-600 dark:text-slate-300">
            <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
              <div className="text-[10px] font-sans font-semibold text-slate-400">Left Stick</div>
              <div className="mt-0.5 tabular-nums">
                X: {pad.axes[0] ?? 0} · Y: {pad.axes[1] ?? 0}
              </div>
            </div>
            <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
              <div className="text-[10px] font-sans font-semibold text-slate-400">Right Stick</div>
              <div className="mt-0.5 tabular-nums">
                X: {pad.axes[2] ?? 0} · Y: {pad.axes[3] ?? 0}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function EmulatorView({
  onBackToCatalog,
  reducedMotion = false,
  panicEnabled = false,
  onTriggerPanic,
}) {
  const stageRef = useRef(null);
  const romInputRef = useRef(null);
  const biosInputRef = useRef(null);

  const [selectedBrandId, setSelectedBrandId] = useState('xbox');
  const [selectedConsoleId, setSelectedConsoleId] = useState('xbox-360');

  // Local ROM & BIOS state (100% client-side, never uploaded)
  const [romFileUrl, setRomFileUrl] = useState('');
  const [romName, setRomName] = useState('');
  const [romInputUrl, setRomInputUrl] = useState('');
  const [biosFileUrl, setBiosFileUrl] = useState('');
  const [biosName, setBiosName] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  // EmulatorJS stage options
  const [shader, setShader] = useState('');
  const [volume, setVolume] = useState(0.7);
  const [emuKey, setEmuKey] = useState(0);
  const [isTheater, setIsTheater] = useState(false);
  const [dimLights, setDimLights] = useState(false);
  const [nativeFs, setNativeFs] = useState(false);
  const [pseudoFs, setPseudoFs] = useState(false);
  const isFullscreen = nativeFs || pseudoFs;

  // Embedded cloud portal viewport for modern consoles (Xbox Cloud, Luna, GFN, etc.)
  const [cloudUrl, setCloudUrl] = useState('');
  const [cloudLabel, setCloudLabel] = useState('');
  const [cloudBackend, setCloudBackend] = useState('unknown');
  const [cloudStaticMode, setCloudStaticMode] = useState('relay');
  const [cloudSrcDoc, setCloudSrcDoc] = useState('');
  const [cloudLoading, setCloudLoading] = useState(false);
  const [cloudError, setCloudError] = useState('');
  const [cloudNonce, setCloudNonce] = useState(0);

  const [history, setHistory] = useState(() => loadEmuHistory());

  const activeBrand = useMemo(
    () => EMULATOR_BRANDS.find((b) => b.id === selectedBrandId) || EMULATOR_BRANDS[0],
    [selectedBrandId]
  );

  const brandConsoles = useMemo(
    () => EMULATOR_CONSOLES.filter((c) => c.brand === activeBrand.id),
    [activeBrand.id]
  );

  const activeConsole = useMemo(
    () =>
      brandConsoles.find((c) => c.id === selectedConsoleId) ||
      brandConsoles[0] ||
      EMULATOR_CONSOLES[0],
    [brandConsoles, selectedConsoleId]
  );

  // Clean up object URLs on unmount
  const romUrlRef = useRef('');
  const biosUrlRef = useRef('');
  useEffect(() => {
    romUrlRef.current = romFileUrl;
  }, [romFileUrl]);
  useEffect(() => {
    biosUrlRef.current = biosFileUrl;
  }, [biosFileUrl]);
  useEffect(() => {
    return () => {
      if (romUrlRef.current.startsWith('blob:')) URL.revokeObjectURL(romUrlRef.current);
      if (biosUrlRef.current.startsWith('blob:')) URL.revokeObjectURL(biosUrlRef.current);
    };
  }, []);

  // Probe proxy backend once for cloud console portals
  useEffect(() => {
    let active = true;
    const ctrl = new AbortController();
    probeProxyBackend(ctrl.signal).then((status) => {
      if (active) setCloudBackend(status);
    });
    return () => {
      active = false;
      ctrl.abort();
    };
  }, []);

  // Fullscreen event sync
  useEffect(() => {
    const sync = () => {
      const active = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
      setNativeFs(active);
      if (active) setPseudoFs(false);
    };
    document.addEventListener('fullscreenchange', sync);
    document.addEventListener('webkitfullscreenchange', sync);
    return () => {
      document.removeEventListener('fullscreenchange', sync);
      document.removeEventListener('webkitfullscreenchange', sync);
    };
  }, []);

  useEffect(() => {
    if (!pseudoFs) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') setPseudoFs(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [pseudoFs]);

  // Load cloud portal inline inside Emulator stage when user clicks a cloud link
  useEffect(() => {
    if (!cloudUrl) {
      setCloudLoading(false);
      setCloudError('');
      setCloudSrcDoc('');
      return undefined;
    }
    if (cloudBackend === 'unknown') {
      setCloudLoading(true);
      return undefined;
    }
    if (cloudBackend === 'server' || cloudStaticMode === 'direct') {
      setCloudLoading(false);
      setCloudError('');
      setCloudSrcDoc('');
      return undefined;
    }

    let cancelled = false;
    const ctrl = new AbortController();
    const timer = window.setTimeout(() => ctrl.abort(), 16000);

    async function loadRelay() {
      try {
        setCloudLoading(true);
        setCloudError('');
        setCloudSrcDoc('');
        const res = await fetchRawHtmlViaCorsFallback(cloudUrl, ctrl.signal, {
          allowBotChallenge: false,
        });
        if (!res) {
          throw new Error(
            'This cloud service requires a direct tab for sign-in or blocked relay retrieval.'
          );
        }
        if (!cancelled) {
          setCloudSrcDoc(buildStaticViewportSrcDoc(res.html, res.finalUrl));
        }
      } catch (err) {
        if (!cancelled) {
          setCloudError(
            err?.name === 'AbortError'
              ? 'Loading timed out. Try Direct Embed or Open in New Tab.'
              : err?.message || 'Unable to load cloud portal inside stage.'
          );
        }
      } finally {
        window.clearTimeout(timer);
        if (!cancelled) setCloudLoading(false);
      }
    }

    loadRelay();
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      ctrl.abort();
    };
  }, [cloudUrl, cloudBackend, cloudStaticMode, cloudNonce]);

  const handleSelectBrand = (brandId) => {
    setSelectedBrandId(brandId);
    const first = EMULATOR_CONSOLES.find((c) => c.brand === brandId);
    if (first) {
      setSelectedConsoleId(first.id);
    }
    handleEjectRom();
    setCloudUrl('');
    setCloudLabel('');
  };

  const handleSelectConsole = (consoleId) => {
    setSelectedConsoleId(consoleId);
    handleEjectRom();
    setCloudUrl('');
    setCloudLabel('');
  };

  const recordSession = (name, con) => {
    const next = [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: String(name || 'ROM').slice(0, 64),
        consoleId: con.id,
        consoleName: con.shortName,
        brandId: con.brand,
        playedAt: Date.now(),
      },
      ...history.filter((h) => !(h.name === name && h.consoleId === con.id)),
    ].slice(0, 12);
    setHistory(saveEmuHistory(next));
  };

  const handleLoadRomFile = (file) => {
    if (!file) return;
    if (romFileUrl.startsWith('blob:')) URL.revokeObjectURL(romFileUrl);
    const objectUrl = URL.createObjectURL(file);
    setRomFileUrl(objectUrl);
    setRomName(file.name);
    setCloudUrl('');
    setEmuKey((k) => k + 1);
    recordSession(file.name, activeConsole);
  };

  const handleLoadBiosFile = (file) => {
    if (!file) return;
    if (biosFileUrl.startsWith('blob:')) URL.revokeObjectURL(biosFileUrl);
    setBiosFileUrl(URL.createObjectURL(file));
    setBiosName(file.name);
    if (romFileUrl) setEmuKey((k) => k + 1);
  };

  const handleLoadRomFromUrl = (e) => {
    e.preventDefault();
    const valid = safeHttpNavUrl(romInputUrl);
    if (!valid) return;
    if (romFileUrl.startsWith('blob:')) URL.revokeObjectURL(romFileUrl);
    const label = decodeURIComponent(valid.split('/').pop()?.split('?')[0] || 'Remote ROM');
    setRomFileUrl(valid);
    setRomName(label);
    setCloudUrl('');
    setEmuKey((k) => k + 1);
    recordSession(label, activeConsole);
  };

  const handleEjectRom = () => {
    if (romFileUrl.startsWith('blob:')) URL.revokeObjectURL(romFileUrl);
    setRomFileUrl('');
    setRomName('');
    setRomInputUrl('');
  };

  const handleOpenCloudInStage = (link) => {
    const valid = safeHttpNavUrl(link.url);
    if (!valid) return;
    setCloudStaticMode('relay');
    setCloudError('');
    setCloudLabel(link.label);
    setCloudUrl(valid);
    setCloudNonce((n) => n + 1);
  };

  const handleFullscreen = () => {
    const el = stageRef.current;
    if (!el) return;
    if (document.fullscreenElement || document.webkitFullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
      document.webkitExitFullscreen?.();
      setPseudoFs(false);
      return;
    }
    if (pseudoFs) {
      setPseudoFs(false);
      return;
    }
    if (el.requestFullscreen) {
      try {
        const res = el.requestFullscreen({ navigationUI: 'hide' });
        if (res && typeof res.catch === 'function') res.catch(() => setPseudoFs(true));
      } catch {
        setPseudoFs(true);
      }
    } else if (el.webkitRequestFullscreen) {
      try {
        el.webkitRequestFullscreen();
      } catch {
        setPseudoFs(true);
      }
    } else {
      setPseudoFs(true);
    }
  };

  const emuSrcDoc = useMemo(() => {
    if (!romFileUrl || activeConsole.mode !== 'browser' || !activeConsole.core) return '';
    return buildEmulatorSrcDoc({
      core: activeConsole.core,
      romUrl: romFileUrl,
      romName,
      biosUrl: biosFileUrl,
      shader,
      volume,
      accent: activeBrand.accent,
    });
  }, [romFileUrl, romName, biosFileUrl, shader, volume, activeConsole, activeBrand.accent]);

  const browserConsolesCount = EMULATOR_CONSOLES.filter((c) => c.mode === 'browser').length;

  return (
    <section
      aria-label="Custom Console Emulator"
      className={`${isTheater ? 'max-w-[1440px]' : 'max-w-7xl'} mx-auto px-3.5 sm:px-6 lg:px-8 py-6 sm:py-9 pb-16 space-y-6 transition-[max-width] duration-300`}
    >
      <AnimatePresence>
        {dimLights && (
          <motion.div
            key="emu-dim-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDimLights(false)}
            aria-hidden="true"
            className="fixed inset-0 z-30 bg-slate-950/92 backdrop-blur-sm"
          />
        )}
      </AnimatePresence>

      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0"
            style={{
              backgroundColor: activeBrand.accentSoft,
              borderColor: activeBrand.accentBorder,
              color: activeBrand.accent,
            }}
          >
            <Disc3 className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Console Emulator
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Switch between PlayStation, Xbox, Nintendo, Sega &amp; Arcade — {browserConsolesCount} live in-browser cores + modern console cloud &amp; setup hubs.
            </p>
          </div>
        </div>

        {onBackToCatalog && (
          <button
            type="button"
            onClick={onBackToCatalog}
            className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>All Games</span>
          </button>
        )}
      </div>

      {/* Brand Switcher Bar (PlayStation / Xbox / Nintendo / Sega / Arcade) */}
      <div className="flex flex-wrap gap-2">
        {EMULATOR_BRANDS.map((brand) => {
          const active = brand.id === activeBrand.id;
          return (
            <button
              key={brand.id}
              type="button"
              onClick={() => handleSelectBrand(brand.id)}
              aria-pressed={active}
              style={
                active
                  ? {
                      backgroundColor: brand.accentSoft,
                      borderColor: brand.accentBorder,
                      color: brand.accent,
                    }
                  : undefined
              }
              className={`px-4 py-2.5 min-h-[44px] rounded-xl border text-left transition-all cursor-pointer ${
                active
                  ? 'shadow-sm font-bold'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 font-semibold'
              }`}
            >
              <div className="text-sm leading-tight">{brand.name}</div>
              <div className="text-[10px] opacity-75 font-medium mt-0.5 hidden sm:block">
                {brand.tagline}
              </div>
            </button>
          );
        })}
      </div>

      {/* Generation Switcher inside selected brand (e.g. Original Xbox / Xbox 360 / Xbox One / Series X|S) */}
      <div className="p-2 rounded-2xl bg-slate-100 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 flex flex-wrap gap-1.5">
        {brandConsoles.map((con) => {
          const active = con.id === activeConsole.id;
          const isBrowser = con.mode === 'browser';
          return (
            <button
              key={con.id}
              type="button"
              onClick={() => handleSelectConsole(con.id)}
              aria-pressed={active}
              style={
                active
                  ? {
                      backgroundColor: activeBrand.accent,
                      color: '#020617',
                    }
                  : undefined
              }
              className={`inline-flex items-center gap-2 px-3.5 py-2 min-h-[38px] rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'font-bold shadow-sm'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800'
              }`}
            >
              <span>{con.shortName}</span>
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded-md font-bold ${
                  active
                    ? 'bg-slate-950/20 text-slate-950'
                    : isBrowser
                      ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                      : 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                }`}
              >
                {isBrowser ? 'Live' : 'Hub'}
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Console Stage */}
      <div className={dimLights ? 'relative z-40' : 'relative'}>
        <div
          className={`flex flex-wrap items-center justify-between gap-3 p-3.5 sm:px-5 rounded-t-2xl border border-b-0 bg-gradient-to-r ${activeBrand.gradient} bg-slate-950 text-white`}
          style={{ borderColor: activeBrand.accentBorder }}
        >
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md"
                style={{ backgroundColor: activeBrand.accentSoft, color: activeBrand.accent }}
              >
                {activeConsole.generation} · {activeConsole.year}
              </span>
              <span className="text-[11px] font-semibold text-slate-300">
                {activeConsole.mode === 'browser' ? 'In-Browser WebAssembly Engine' : 'Cloud & Emulator Hub'}
              </span>
            </div>
            <h2 className="mt-1 font-display text-lg sm:text-xl font-bold truncate">
              {activeConsole.name}
              {romName && activeConsole.mode === 'browser' ? ` — ${romName}` : ''}
              {cloudLabel ? ` — ${cloudLabel}` : ''}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {activeConsole.mode === 'browser' && romFileUrl && (
              <>
                <select
                  aria-label="Emulator screen shader"
                  value={shader}
                  onChange={(e) => {
                    setShader(e.target.value);
                    setEmuKey((k) => k + 1);
                  }}
                  className="px-2.5 py-2 min-h-[38px] rounded-xl bg-slate-900/90 border border-white/15 text-xs font-semibold text-white cursor-pointer"
                >
                  {SHADER_OPTIONS.map((opt) => (
                    <option key={opt.id || 'none'} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setEmuKey((k) => k + 1)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Reset</span>
                </button>
                <button
                  type="button"
                  onClick={handleEjectRom}
                  className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/30 text-rose-200 text-xs font-semibold cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Eject</span>
                </button>
              </>
            )}

            {cloudUrl && (
              <button
                type="button"
                onClick={() => {
                  setCloudUrl('');
                  setCloudLabel('');
                  setCloudError('');
                  setCloudSrcDoc('');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Dashboard</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setDimLights((d) => !d)}
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold cursor-pointer"
            >
              <Lightbulb className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{dimLights ? 'Lights On' : 'Dim'}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsTheater((t) => !t)}
              className="hidden lg:inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold cursor-pointer"
            >
              <Columns2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isTheater ? 'Standard' : 'Wide'}</span>
            </button>

            <button
              type="button"
              onClick={handleFullscreen}
              style={{ backgroundColor: activeBrand.accent, color: '#020617' }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-xl text-xs font-bold cursor-pointer"
            >
              {isFullscreen ? (
                <>
                  <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Exit FS</span>
                </>
              ) : (
                <>
                  <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Fullscreen</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Stage Content Box */}
        <div
          ref={stageRef}
          style={{ borderColor: activeBrand.accentBorder }}
          className={
            pseudoFs
              ? 'fixed inset-0 z-[9999] w-screen h-[100dvh] m-0 rounded-none border-0 bg-black overflow-hidden'
              : 'relative w-full min-h-[420px] sm:min-h-[520px] rounded-b-2xl border bg-slate-950 text-slate-100 overflow-hidden shadow-2xl'
          }
        >
          {pseudoFs && (
            <div className="fixed top-3 right-3 z-[10000] flex items-center gap-2">
              {panicEnabled && onTriggerPanic && (
                <button
                  type="button"
                  data-sfx="none"
                  onClick={onTriggerPanic}
                  className="px-3 py-2 min-h-[40px] rounded-xl bg-rose-600 text-white text-xs font-bold cursor-pointer"
                >
                  Esc
                </button>
              )}
              <button
                type="button"
                onClick={() => setPseudoFs(false)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl bg-slate-900/90 text-white border border-white/25 text-xs font-bold cursor-pointer"
              >
                <Minimize2 className="w-4 h-4" aria-hidden="true" />
                <span>Exit Fullscreen</span>
              </button>
            </div>
          )}

          {/* Inline Cloud Portal Viewport (when user opens a cloud link from Xbox/PS/Switch hub) */}
          {cloudUrl ? (
            cloudLoading ? (
              <div className="w-full h-[520px] flex flex-col items-center justify-center gap-3 p-6 text-center">
                <div
                  className="w-10 h-10 rounded-full border-2 border-slate-700 animate-spin"
                  style={{ borderTopColor: activeBrand.accent }}
                />
                <p className="text-sm font-semibold">Connecting to {cloudLabel}...</p>
              </div>
            ) : cloudError ? (
              <div className="w-full h-[520px] flex flex-col items-center justify-center gap-3 p-6 text-center">
                <AlertTriangle className="w-8 h-8 text-amber-400" aria-hidden="true" />
                <p className="text-base font-bold">{cloudLabel} couldn&apos;t load in relay frame</p>
                <p className="text-xs text-slate-400 max-w-md">{cloudError}</p>
                <div className="flex flex-wrap items-center justify-center gap-2 mt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCloudStaticMode('direct');
                      setCloudError('');
                    }}
                    className="px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 text-xs font-bold cursor-pointer"
                  >
                    Try Direct Embed
                  </button>
                  <a
                    href={cloudUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold"
                  >
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Open Official Tab</span>
                  </a>
                </div>
              </div>
            ) : cloudBackend === 'server' ? (
              <iframe
                key={`emu-cloud-srv-${cloudUrl}-${cloudNonce}`}
                src={`/api/proxy?url=${encodeURIComponent(cloudUrl)}`}
                title={cloudLabel}
                allow="autoplay; fullscreen; gamepad; clipboard-read; clipboard-write; encrypted-media; pointer-lock"
                className="w-full h-[560px] sm:h-[640px] border-0 block bg-black"
              />
            ) : cloudStaticMode === 'direct' ? (
              <iframe
                key={`emu-cloud-dir-${cloudUrl}-${cloudNonce}`}
                src={cloudUrl}
                title={cloudLabel}
                allow="autoplay; fullscreen; gamepad; clipboard-read; clipboard-write; encrypted-media; pointer-lock"
                className="w-full h-[560px] sm:h-[640px] border-0 block bg-black"
              />
            ) : cloudSrcDoc ? (
              <iframe
                key={`emu-cloud-relay-${cloudUrl}-${cloudNonce}`}
                srcDoc={cloudSrcDoc}
                title={cloudLabel}
                allow="autoplay; fullscreen; gamepad; clipboard-read; clipboard-write; encrypted-media; pointer-lock"
                className="w-full h-[560px] sm:h-[640px] border-0 block bg-black"
              />
            ) : null
          ) : activeConsole.mode === 'browser' && emuSrcDoc ? (
            <iframe
              key={`emu-${activeConsole.id}-${emuKey}`}
              srcDoc={emuSrcDoc}
              title={`${activeConsole.name} — ${romName}`}
              allow="autoplay; fullscreen; gamepad; clipboard-read; clipboard-write"
              className={
                isFullscreen
                  ? 'w-full h-full border-0 block bg-black'
                  : 'w-full h-[520px] sm:h-[640px] border-0 block bg-black'
              }
            />
          ) : activeConsole.mode === 'browser' ? (
            /* Drag-and-Drop ROM Loader for Browser-Playable Consoles */
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                const dropped = e.dataTransfer?.files?.[0];
                if (dropped) handleLoadRomFile(dropped);
              }}
              className={`p-6 sm:p-10 min-h-[420px] sm:min-h-[500px] flex flex-col justify-between gap-6 transition-colors ${
                isDragging ? 'bg-slate-900' : 'bg-[radial-gradient(ellipse_at_top,rgba(56,189,248,0.08),transparent_60%)]'
              }`}
            >
              <div className="max-w-2xl mx-auto w-full text-center space-y-4 my-auto">
                <div
                  className="w-16 h-16 mx-auto rounded-2xl border flex items-center justify-center"
                  style={{
                    backgroundColor: activeBrand.accentSoft,
                    borderColor: activeBrand.accentBorder,
                    color: activeBrand.accent,
                  }}
                >
                  <Upload className="w-7 h-7" aria-hidden="true" />
                </div>

                <div>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-white">
                    Load Your {activeConsole.shortName} ROM
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {activeConsole.description}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <input
                    ref={romInputRef}
                    type="file"
                    accept={activeConsole.accept}
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      e.target.value = '';
                      if (file) handleLoadRomFile(file);
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => romInputRef.current?.click()}
                    style={{ backgroundColor: activeBrand.accent, color: '#020617' }}
                    className="inline-flex items-center gap-2 px-6 py-3 min-h-[46px] rounded-xl text-sm font-bold cursor-pointer shadow-lg hover:brightness-110 transition"
                  >
                    <FolderOpen className="w-4 h-4" aria-hidden="true" />
                    <span>Select {activeConsole.shortName} File</span>
                  </button>

                  <input
                    ref={biosInputRef}
                    type="file"
                    accept=".bin,.rom,.zip"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      e.target.value = '';
                      if (file) handleLoadBiosFile(file);
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => biosInputRef.current?.click()}
                    className="inline-flex items-center gap-2 px-4 py-3 min-h-[46px] rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs sm:text-sm font-semibold text-white cursor-pointer"
                  >
                    <Cpu className="w-4 h-4" aria-hidden="true" />
                    <span>{biosName ? `BIOS: ${biosName}` : 'Load Optional BIOS'}</span>
                  </button>
                </div>

                <form
                  onSubmit={handleLoadRomFromUrl}
                  className="pt-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 max-w-xl mx-auto"
                >
                  <div className="relative flex-1">
                    <Link2 className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="url"
                      value={romInputUrl}
                      onChange={(e) => setRomInputUrl(e.target.value)}
                      placeholder={`Or paste a direct CORS ${activeConsole.shortName} ROM / homebrew URL...`}
                      aria-label="Direct ROM URL"
                      className="w-full pl-9 pr-3 py-2.5 min-h-[42px] rounded-xl bg-slate-900 border border-white/15 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2.5 min-h-[42px] rounded-xl bg-white/12 hover:bg-white/20 border border-white/15 text-xs font-bold text-white cursor-pointer shrink-0"
                  >
                    Launch URL
                  </button>
                </form>

                <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[11px] text-slate-400 pt-1">
                  <span className="inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                    100% local in browser — files never leave your device
                  </span>
                  <span>Formats: {activeConsole.accept}</span>
                </div>
                {activeConsole.biosHint && (
                  <p className="text-[11px] text-slate-400/90">{activeConsole.biosHint}</p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/10 text-xs text-slate-400">
                <div className="flex items-center gap-2">
                  <Volume2 className="w-4 h-4" aria-hidden="true" />
                  <span>Start Volume</span>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={volume}
                    onChange={(e) => setVolume(Number(e.target.value))}
                    className="w-24 accent-cyan-400 cursor-pointer"
                  />
                  <span className="tabular-nums font-semibold text-slate-200">
                    {Math.round(volume * 100)}%
                  </span>
                </div>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                  Bring your own legally owned ROM / homebrew files
                </span>
              </div>
            </div>
          ) : (
            /* Modern Console Hub (Xbox / Xbox 360 / Xbox One / Series X|S / PS2–PS5 / GameCube / Wii / Switch) */
            <div className="p-6 sm:p-8 space-y-6 bg-[radial-gradient(ellipse_at_top_right,rgba(56,189,248,0.08),transparent_55%)]">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 pb-5 border-b border-white/10">
                <div className="space-y-2 max-w-2xl">
                  <div
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-bold"
                    style={{
                      backgroundColor: activeBrand.accentSoft,
                      color: activeBrand.accent,
                    }}
                  >
                    <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{activeBrand.name} · {activeConsole.shortName} Dashboard</span>
                  </div>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
                    {activeConsole.name}
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    {activeConsole.description}
                  </p>
                </div>

                {/* Specs Mini-Card */}
                <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-2 shrink-0 min-w-[230px]">
                  {[
                    { label: 'CPU', value: activeConsole.specs.cpu, icon: Cpu },
                    { label: 'Memory', value: activeConsole.specs.ram, icon: HardDrive },
                    { label: 'Media', value: activeConsole.specs.media, icon: Disc3 },
                  ].map((spec) => {
                    const Icon = spec.icon;
                    return (
                      <div
                        key={spec.label}
                        className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-slate-900/90 border border-white/10"
                      >
                        <Icon className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                        <div className="min-w-0">
                          <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                            {spec.label}
                          </div>
                          <div className="text-xs font-bold text-white truncate">{spec.value}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Cloud Gaming Gateways */}
              {activeConsole.cloudLinks?.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                    <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Play in Browser via Cloud Streaming</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {activeConsole.cloudLinks.map((link) => (
                      <div
                        key={link.label}
                        className="p-4 rounded-xl bg-slate-900/90 border border-white/10 hover:border-white/25 transition-colors flex flex-col justify-between gap-3"
                      >
                        <div>
                          <div className="font-display text-sm font-bold text-white">
                            {link.label}
                          </div>
                          <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                            {link.note}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleOpenCloudInStage(link)}
                            style={{ backgroundColor: activeBrand.accent, color: '#020617' }}
                            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[36px] rounded-lg text-xs font-bold cursor-pointer"
                          >
                            <Play className="w-3 h-3 fill-current" aria-hidden="true" />
                            <span>Open in Stage</span>
                          </button>
                          <a
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Open ${link.label} in new tab`}
                            className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-white shrink-0"
                          >
                            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Recommended Real Local Emulators */}
              {activeConsole.localEmulators?.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Recommended Desktop / Mobile Emulators</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {activeConsole.localEmulators.map((emu) => (
                      <div
                        key={emu.name}
                        className="p-4 rounded-xl bg-slate-900/90 border border-white/10 flex flex-col justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <div className="font-display text-sm font-bold text-white">
                              {emu.name}
                            </div>
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/10 text-slate-300 shrink-0">
                              {emu.formats}
                            </span>
                          </div>
                          <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">
                            {emu.note}
                          </p>
                        </div>
                        <a
                          href={emu.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-lg bg-white/10 hover:bg-white/18 border border-white/15 text-xs font-semibold text-white transition-colors"
                        >
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Visit Official Site</span>
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Quick Switch Tip for Playable Systems */}
              <div className="p-4 rounded-xl bg-slate-900/60 border border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300">
                <div className="flex items-center gap-2">
                  <Monitor className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
                  <span>
                    Want instant <strong>in-browser ROM play</strong> right now? Try{' '}
                    <strong>PS1, PSP, NES, SNES, GBA, N64, NDS, Genesis,</strong> or <strong>Atari 2600</strong>.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedBrandId('playstation');
                    setSelectedConsoleId('ps1');
                  }}
                  className="px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/35 text-emerald-200 font-bold cursor-pointer shrink-0"
                >
                  Switch to PS1 (Live)
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Controls Card (for Browser-Playable Systems) + Live Controller Tester */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className={activeConsole.keyMap?.length ? 'lg:col-span-7' : 'lg:col-span-12'}>
          <LiveGamepadPanel brand={activeBrand} />
        </div>

        {activeConsole.keyMap?.length > 0 && (
          <div className="lg:col-span-5 p-5 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 space-y-3">
            <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              Default {activeConsole.shortName} Keyboard Controls
            </h3>
            <ul className="space-y-2">
              {activeConsole.keyMap.map((m) => (
                <li
                  key={`${m.key}-${m.action}`}
                  className="flex items-center justify-between gap-3 text-xs sm:text-sm"
                >
                  <span className="text-slate-600 dark:text-slate-400">{m.action}</span>
                  <kbd className="font-mono text-[11px] px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 border-b-2 dark:border-slate-700 text-slate-800 dark:text-slate-100">
                    {m.key}
                  </kbd>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Recent ROM Sessions Metadata */}
      {history.length > 0 && (
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 accent-fg" aria-hidden="true" />
              <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                Recent Emulator Sessions
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setHistory(saveEmuHistory([]))}
              className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-rose-500 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Clear</span>
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {history.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSelectedBrandId(item.brandId);
                  setSelectedConsoleId(item.consoleId);
                }}
                className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-cyan-500/50 text-left transition-colors cursor-pointer"
              >
                <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                  {item.name}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {item.consoleName} · {new Date(item.playedAt).toLocaleDateString()}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
