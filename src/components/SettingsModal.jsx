import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Sun,
  Moon,
  Trash2,
  X,
  Check,
  Palette,
  Monitor,
  LayoutGrid,
  Shield,
  Database,
  Download,
  Upload,
  AlertCircle,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  Cpu,
} from 'lucide-react';
import AnimatedRecessLogo from './AnimatedRecessLogo.jsx';
import { playArcadeSfx } from '../utils/soundFx.js';
import {
  ACCENT_PRESETS,
  PANIC_URL_PRESETS,
  STAGE_RESOLUTION_PRESETS,
  TAB_CLOAK_PRESETS,
  VISUAL_QUALITY_PRESETS,
  detectDeviceQuality,
  exportAllSiteData,
  formatBytes,
  getSiteDataSummary,
  normalizePanicUrl,
} from '../utils/storage.js';

const TABS = [
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'sound', label: 'Sound', icon: Volume2 },
  { id: 'resolution', label: 'Display & Quality', icon: Monitor },
  { id: 'layout', label: 'Layout', icon: LayoutGrid },
  { id: 'privacy', label: 'Privacy', icon: Shield },
  { id: 'data', label: 'Save Data', icon: Database },
];

function ToggleRow({ title, description, checked, onChange }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="w-full text-left flex items-center justify-between gap-4 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition-colors cursor-pointer"
    >
      <div>
        <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          {title}
        </div>
        <div className="text-xs text-slate-500 dark:text-slate-400">
          {description}
        </div>
      </div>

      <span
        aria-hidden="true"
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 p-0.5 ${
          checked ? 'accent-solid-btn' : 'bg-slate-300 dark:bg-slate-700'
        }`}
      >
        <motion.span
          layout
          transition={{ type: 'spring', stiffness: 520, damping: 34 }}
          className={`inline-block h-5 w-5 rounded-full bg-white shadow-sm ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </span>
    </button>
  );
}

function LiveVisualPreview({ theme, prefs }) {
  const qualityLabel =
    VISUAL_QUALITY_PRESETS.find((q) => q.id === prefs.visualQuality)?.label || 'Balanced';
  const stageLabel =
    STAGE_RESOLUTION_PRESETS.find((r) => r.id === prefs.stageResolution)?.label || 'Native Fit';

  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-100/90 dark:bg-slate-950 p-4 sm:p-5">
      {prefs.spotlightGlow && prefs.visualQuality !== 'low' && (
        <div className="spotlight-cone absolute inset-0 pointer-events-none" aria-hidden="true" />
      )}
      <div className="relative flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <AnimatedRecessLogo
            sizeClass="w-11 h-11"
            radiusClass="rounded-xl"
            innerRadiusClass="rounded-[10px]"
            iconClass="w-5 h-5"
            alt="Recess Arcade"
          />
          <div className="min-w-0">
            <div className="text-[11px] font-semibold accent-fg">Live Console Preview</div>
            <div className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white mt-0.5 truncate">
              {theme === 'dark' ? 'Dark Cinema' : 'Light Studio'} · {qualityLabel} · {stageLabel}
            </div>
            <div className="mt-1.5 h-1 w-28 rounded-full accent-nav-bar" aria-hidden="true" />
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500 text-slate-950 text-xs font-bold shadow-sm">
            <Play className="w-3 h-3 fill-current" aria-hidden="true" />
            <span>Launch</span>
          </span>
          <span className="inline-flex items-center px-3 py-1.5 rounded-lg accent-solid-btn text-xs font-bold shadow-sm">
            Accent
          </span>
        </div>
      </div>
    </div>
  );
}

export default function SettingsModal({
  isOpen,
  theme,
  prefs,
  tabCloak,
  onChangeTheme,
  onUpdatePrefs,
  onChangeCloak,
  onImportSiteData,
  onResetSettings,
  onClearSiteData,
  onOpenLegal,
  onOpenDesktopApp,
  onClose,
}) {
  const [activeTab, setActiveTab] = useState('appearance');
  const [confirmClear, setConfirmClear] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [statusBanner, setStatusBanner] = useState(null);
  const [summary, setSummary] = useState(() => getSiteDataSummary());
  const [customPanicUrl, setCustomPanicUrl] = useState(prefs.panicUrl);
  const fileInputRef = useRef(null);

  useEffect(() => {
    setCustomPanicUrl(prefs.panicUrl);
  }, [prefs.panicUrl]);

  useEffect(() => {
    if (!isOpen) {
      setConfirmClear(false);
      setConfirmReset(false);
      setStatusBanner(null);
      return;
    }
    setSummary(getSiteDataSummary());

    const handleKey = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const handleConfirmResetSettings = () => {
    onResetSettings?.();
    setConfirmReset(false);
    setStatusBanner({
      type: 'success',
      text: 'Settings restored to defaults. Your favorites and play history were kept.',
    });
  };

  const handleConfirmClear = () => {
    onClearSiteData();
    setConfirmClear(false);
    setSummary(getSiteDataSummary());
    setStatusBanner({
      type: 'success',
      text: 'All local site data, preferences, and game records have been cleared.',
    });
  };

  const handleExportBackup = () => {
    try {
      const snapshot = exportAllSiteData();
      const blob = new Blob([JSON.stringify(snapshot, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const dateStr = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = `recess-arcade-backup-${dateStr}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setStatusBanner({
        type: 'success',
        text: 'Backup file downloaded cleanly.',
      });
    } catch {
      setStatusBanner({
        type: 'error',
        text: 'Could not export backup data in this browser.',
      });
    }
  };

  const handleImportFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      onImportSiteData(text);
      setSummary(getSiteDataSummary());
      setStatusBanner({
        type: 'success',
        text: 'Backup restored. Favorites, history, and preferences are now active.',
      });
    } catch (err) {
      setStatusBanner({
        type: 'error',
        text: err?.message || 'Invalid backup JSON file.',
      });
    }
  };

  const handleSavePanicUrl = (e) => {
    e.preventDefault();
    const safeUrl = normalizePanicUrl(customPanicUrl);
    setCustomPanicUrl(safeUrl);
    onUpdatePrefs({ panicUrl: safeUrl });
    setStatusBanner({
      type: 'success',
      text: `Panic key destination saved (${safeUrl}).`,
    });
  };

  const optionClass = (selected) =>
    `flex items-center justify-center gap-2 px-3.5 py-2.5 min-h-[42px] rounded-xl border text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
      selected
        ? 'accent-soft-box'
        : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
    }`;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="settings-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="settings-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            key="settings-dialog"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-4xl max-h-[88vh] flex flex-col rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/12 accent-border-panel shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800/90 bg-slate-50/70 dark:bg-slate-950/60 shrink-0">
              <div className="flex items-center gap-3">
                <AnimatedRecessLogo
                  sizeClass="w-9 h-9"
                  radiusClass="rounded-xl"
                  innerRadiusClass="rounded-[10px]"
                  iconClass="w-4 h-4"
                  decorative
                />
                <div>
                  <h2
                    id="settings-modal-title"
                    className="font-display text-lg font-bold text-slate-900 dark:text-slate-50"
                  >
                    Console Settings
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Customize cinema appearance, stage resolution, storefront layout, and backups.
                  </p>
                </div>
              </div>
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={onClose}
                aria-label="Close settings"
                className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </motion.button>
            </div>

            {/* Mobile Horizontal Tabs */}
            <div
              role="tablist"
              aria-label="Settings sections"
              className="md:hidden no-scrollbar px-4 pt-3 pb-2 border-b border-slate-200 dark:border-slate-800 flex items-center gap-1.5 overflow-x-auto shrink-0"
            >
              {TABS.map((tab) => {
                const Icon = tab.icon;
                const selected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => {
                      setActiveTab(tab.id);
                      setStatusBanner(null);
                    }}
                    className={`relative inline-flex items-center gap-1.5 px-3 py-2 min-h-[36px] rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer ${
                      selected
                        ? 'text-[var(--accent-solid-text)]'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    {selected && (
                      <motion.span
                        layoutId="settings-tab-pill-mobile"
                        transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                        className="absolute inset-0 rounded-lg accent-solid-btn"
                      />
                    )}
                    <Icon className="relative z-10 w-3.5 h-3.5" aria-hidden="true" />
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Split Body (Desktop Rail + Content Pane) */}
            <div className="flex flex-1 min-h-0 overflow-hidden">
              <aside
                aria-label="Settings navigation"
                className="hidden md:flex flex-col gap-1 w-52 shrink-0 p-3 border-r border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50"
              >
                {TABS.map((tab) => {
                  const Icon = tab.icon;
                  const selected = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(tab.id);
                        setStatusBanner(null);
                      }}
                      className={`relative flex items-center gap-2.5 px-3.5 py-2.5 min-h-[40px] rounded-xl text-xs font-semibold text-left transition-colors cursor-pointer ${
                        selected
                          ? 'text-[var(--accent-solid-text)]'
                          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-slate-100'
                      }`}
                    >
                      {selected && (
                        <motion.span
                          layoutId="settings-tab-rail"
                          transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                          className="absolute inset-0 rounded-xl accent-solid-btn"
                        />
                      )}
                      <Icon className="relative z-10 w-4 h-4 shrink-0" aria-hidden="true" />
                      <span className="relative z-10 truncate">{tab.label}</span>
                    </button>
                  );
                })}
              </aside>

              {/* Tab Content Pane */}
              <div className="p-6 space-y-6 overflow-y-auto flex-1">
                <AnimatePresence>
                  {statusBanner && (
                    <motion.div
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.16 }}
                      role="status"
                      className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl border text-xs font-medium ${
                        statusBanner.type === 'error'
                          ? 'bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300'
                          : 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
                      }`}
                    >
                      {statusBanner.type === 'error' ? (
                        <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      ) : (
                        <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                      )}
                      <span>{statusBanner.text}</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                <AnimatePresence mode="wait" initial={false}>
                  {activeTab === 'appearance' && (
                    <motion.div
                      key="tab-appearance"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                      className="space-y-6"
                    >
                      <LiveVisualPreview theme={theme} prefs={prefs} />

                      <div>
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          Color Mode
                        </h3>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          Switch between light and dark mode across the catalog and game launchers.
                        </p>
                        <div className="mt-3 grid grid-cols-2 gap-3">
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.98 }}
                            onClick={() => onChangeTheme('light')}
                            aria-pressed={theme === 'light'}
                            className={optionClass(theme === 'light')}
                          >
                            <Sun className="w-4 h-4" aria-hidden="true" />
                            <span>Light Mode</span>
                          </motion.button>

                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.98 }}
                            onClick={() => onChangeTheme('dark')}
                            aria-pressed={theme === 'dark'}
                            className={optionClass(theme === 'dark')}
                          >
                            <Moon className="w-4 h-4" aria-hidden="true" />
                            <span>Dark Mode</span>
                          </motion.button>
                        </div>
                      </div>

                      <hr className="border-slate-200 dark:border-slate-800" />

                      <div>
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          Accent Palette
                        </h3>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          Personalize highlights, spotlights, active filters, and focus rings.
                        </p>
                        <div className="mt-3 grid grid-cols-2 gap-2.5">
                          {ACCENT_PRESETS.map((preset) => {
                            const selected = prefs.accent === preset.id;
                            return (
                              <motion.button
                                key={preset.id}
                                type="button"
                                whileTap={{ scale: 0.98 }}
                                onClick={() => onUpdatePrefs({ accent: preset.id })}
                                aria-pressed={selected}
                                className={`flex items-center justify-between gap-2.5 px-3.5 py-2.5 min-h-[42px] rounded-xl border text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                                  selected
                                    ? 'accent-soft-box'
                                    : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                                }`}
                              >
                                <span className="flex items-center gap-2.5 min-w-0">
                                  <span
                                    className="w-3.5 h-3.5 rounded-full shrink-0 border border-black/15"
                                    style={{ backgroundColor: preset.swatch }}
                                    aria-hidden="true"
                                  />
                                  <span className="truncate">{preset.label}</span>
                                </span>
                                {selected && <Check className="w-4 h-4 shrink-0" aria-hidden="true" />}
                              </motion.button>
                            );
                          })}
                        </div>
                      </div>

                      <hr className="border-slate-200 dark:border-slate-800" />

                      <div className="space-y-3">
                        <ToggleRow
                          title="Show Top Clock & Library Strip"
                          description="Adds a compact utility strip with live time, game count, and saved counter above the top bar."
                          checked={prefs.showTopStrip}
                          onChange={(val) => onUpdatePrefs({ showTopStrip: val })}
                        />
                        <ToggleRow
                          title="Reduced Motion & Effects"
                          description="Pauses landing canvas particles and minimizes transitions for longer battery life."
                          checked={prefs.reducedMotion}
                          onChange={(val) => onUpdatePrefs({ reducedMotion: val })}
                        />
                      </div>
                    </motion.div>
                  )}

                  {activeTab === 'sound' && (
                    <motion.div
                      key="tab-sound"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                      className="space-y-6"
                    >
                      <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-950 flex items-center gap-3.5">
                        <div className="w-11 h-11 rounded-xl accent-soft-box border flex items-center justify-center shrink-0">
                          {prefs.soundEffects && prefs.soundVolume > 0 ? (
                            <Volume2 className="w-5 h-5" aria-hidden="true" />
                          ) : (
                            <VolumeX className="w-5 h-5 opacity-60" aria-hidden="true" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                            Synthesized Arcade Sound Effects
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            Lightweight Web Audio API micro-beeps with zero external files and instant playback.
                          </p>
                        </div>
                      </div>

                      <ToggleRow
                        title="Enable Arcade UI Sounds"
                        description="Plays subtle synthesized beeps for button clicks, navigation, tabs, toggles, and game launches."
                        checked={Boolean(prefs.soundEffects)}
                        onChange={(val) => {
                          onUpdatePrefs({ soundEffects: val });
                          if (val) {
                            playArcadeSfx('toggleOn', { force: true, explicit: true });
                          }
                        }}
                      />

                      <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <label
                            htmlFor="sfx-volume-slider"
                            className="text-sm font-semibold text-slate-900 dark:text-slate-100"
                          >
                            Click &amp; Menu Volume
                          </label>
                          <span className="text-xs font-bold accent-fg tabular-nums">
                            {prefs.soundEffects ? `${Math.round((prefs.soundVolume ?? 0.5) * 100)}%` : 'Muted'}
                          </span>
                        </div>
                        <input
                          id="sfx-volume-slider"
                          type="range"
                          min="0"
                          max="1"
                          step="0.05"
                          value={prefs.soundVolume ?? 0.5}
                          disabled={!prefs.soundEffects}
                          onChange={(e) => {
                            const nextVol = Number(e.target.value);
                            onUpdatePrefs({ soundVolume: nextVol });
                          }}
                          onPointerUp={() => {
                            if (prefs.soundEffects) {
                              playArcadeSfx('click', { explicit: true });
                            }
                          }}
                          className="w-full accent-cyan-500 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                        />
                        <div className="flex justify-between text-[11px] text-slate-400">
                          <span>Whisper</span>
                          <span>Subtle (Recommended)</span>
                          <span>Crisp</span>
                        </div>
                      </div>

                      <div>
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          Preview Sounds
                        </h3>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          Tap any pad below to hear each synthesized arcade tone.
                        </p>
                        <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                          {[
                            { id: 'click', label: 'Button Click', hint: 'Short blip' },
                            { id: 'nav', label: 'Menu Nav', hint: 'Upward chirp' },
                            { id: 'open', label: 'Open Menu', hint: 'Rising triad' },
                            { id: 'close', label: 'Close / Back', hint: 'Falling chime' },
                            { id: 'toggleOn', label: 'Toggle On', hint: 'Confirm tone' },
                            { id: 'launch', label: 'Game Launch', hint: 'Arcade start' },
                          ].map((pad) => (
                            <motion.button
                              key={pad.id}
                              type="button"
                              whileTap={{ scale: 0.96 }}
                              data-sfx="none"
                              disabled={!prefs.soundEffects || (prefs.soundVolume ?? 0.5) <= 0}
                              onClick={() => playArcadeSfx(pad.id, { explicit: true })}
                              className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 hover:border-cyan-500/50 text-left transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                            >
                              <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                                {pad.label}
                              </div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                {pad.hint}
                              </div>
                            </motion.button>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {activeTab === 'resolution' && (
                    <motion.div
                      key="tab-resolution"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                      className="space-y-6"
                    >
                      <LiveVisualPreview theme={theme} prefs={prefs} />

                      <div>
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                              Visual Quality &amp; Effects
                            </h3>
                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                              Automatically chooses the best tier for your device by default. Pick Ultra-Low for max 60+ FPS.
                            </p>
                          </div>
                          {!prefs.visualQualityAuto && (
                            <button
                              type="button"
                              onClick={() => {
                                const detected = detectDeviceQuality();
                                onUpdatePrefs({
                                  visualQuality: detected.quality,
                                  visualQualityAuto: true,
                                  spotlightGlow: detected.quality !== 'low',
                                });
                              }}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg accent-soft-box border text-[11px] font-semibold cursor-pointer shrink-0"
                            >
                              <Cpu className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Use Auto-Detect</span>
                            </button>
                          )}
                        </div>

                        {(() => {
                          const detected = detectDeviceQuality();
                          const specs = [
                            detected.cores ? `${detected.cores} cores` : null,
                            detected.memory ? `${detected.memory} GB RAM` : null,
                          ]
                            .filter(Boolean)
                            .join(' · ');
                          return (
                            <div className="mt-2.5 flex flex-wrap items-center gap-2 px-3 py-2 rounded-xl bg-slate-100/90 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-300">
                              <Cpu className="w-3.5 h-3.5 accent-fg shrink-0" aria-hidden="true" />
                              <span>
                                Auto-detected:{' '}
                                <strong className="text-slate-900 dark:text-slate-100">
                                  {detected.label}
                                </strong>
                                {specs ? ` (${specs})` : ''} — {detected.reason}.
                              </span>
                              {prefs.visualQualityAuto && (
                                <span className="ml-auto font-bold accent-fg uppercase tracking-wide text-[10px]">
                                  Auto Active
                                </span>
                              )}
                            </div>
                          );
                        })()}

                        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {VISUAL_QUALITY_PRESETS.map((preset) => {
                            const selected = prefs.visualQuality === preset.id;
                            return (
                              <motion.button
                                key={preset.id}
                                type="button"
                                whileTap={{ scale: 0.98 }}
                                onClick={() =>
                                  onUpdatePrefs({
                                    visualQuality: preset.id,
                                    visualQualityAuto: false,
                                    ...(preset.id === 'low' ? { spotlightGlow: false } : {}),
                                  })
                                }
                                aria-pressed={selected}
                                className={`flex flex-col items-start gap-1 p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                                  selected
                                    ? 'accent-soft-box'
                                    : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                                }`}
                              >
                                <div className="w-full flex items-center justify-between gap-2">
                                  <span className="text-sm font-bold">{preset.label}</span>
                                  <span className="text-[11px] font-semibold opacity-80">
                                    {preset.badge}
                                  </span>
                                </div>
                                <p className="text-[11px] opacity-80 leading-relaxed font-normal">
                                  {preset.description}
                                </p>
                              </motion.button>
                            );
                          })}
                        </div>
                      </div>

                      <hr className="border-slate-200 dark:border-slate-800" />

                      <div>
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          Game Stage Resolution
                        </h3>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          Set the internal render target used when running browser games. Lower to 720p for extra speed, or raise to 1440p/4K for crisp detail.
                        </p>
                        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {STAGE_RESOLUTION_PRESETS.map((preset) => {
                            const selected = prefs.stageResolution === preset.id;
                            return (
                              <motion.button
                                key={preset.id}
                                type="button"
                                whileTap={{ scale: 0.98 }}
                                onClick={() => onUpdatePrefs({ stageResolution: preset.id })}
                                aria-pressed={selected}
                                className={`flex items-center justify-between gap-2 px-3.5 py-2.5 min-h-[46px] rounded-xl border text-left transition-colors cursor-pointer ${
                                  selected
                                    ? 'accent-soft-box'
                                    : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                                }`}
                              >
                                <div>
                                  <div className="text-xs sm:text-sm font-semibold">{preset.label}</div>
                                  <div className="text-[11px] opacity-75 font-normal">{preset.detail}</div>
                                </div>
                                {selected && <Check className="w-4 h-4 shrink-0" aria-hidden="true" />}
                              </motion.button>
                            );
                          })}
                        </div>
                      </div>

                      <ToggleRow
                        title="Dynamic Spotlight Glow"
                        description="Enables overhead volumetric lighting cones and pointer-tracking glare on spotlight showcases."
                        checked={prefs.spotlightGlow}
                        onChange={(val) => onUpdatePrefs({ spotlightGlow: val })}
                      />
                    </motion.div>
                  )}

                  {activeTab === 'layout' && (
                    <motion.div
                      key="tab-layout"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                      className="space-y-6"
                    >
                      <div>
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          Startup Screen
                        </h3>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          Choose whether opening Recess Arcade starts on the Home Directory or straight in All Games.
                        </p>
                        <div className="mt-3 grid grid-cols-2 gap-3">
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.98 }}
                            onClick={() => onUpdatePrefs({ startScreen: 'home' })}
                            aria-pressed={prefs.startScreen === 'home'}
                            className={optionClass(prefs.startScreen === 'home')}
                          >
                            Home Directory
                          </motion.button>
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.98 }}
                            onClick={() => onUpdatePrefs({ startScreen: 'catalog' })}
                            aria-pressed={prefs.startScreen === 'catalog'}
                            className={optionClass(prefs.startScreen === 'catalog')}
                          >
                            Game Catalog
                          </motion.button>
                        </div>
                      </div>

                      <hr className="border-slate-200 dark:border-slate-800" />

                      <div>
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          Catalog Grid Density
                        </h3>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          Switch between roomy 3-column cards and dense 4-column browsing on desktop screens.
                        </p>
                        <div className="mt-3 grid grid-cols-2 gap-3">
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.98 }}
                            onClick={() => onUpdatePrefs({ gridDensity: 'comfortable' })}
                            aria-pressed={prefs.gridDensity === 'comfortable'}
                            className={optionClass(prefs.gridDensity === 'comfortable')}
                          >
                            Comfortable (3-Col)
                          </motion.button>
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.98 }}
                            onClick={() => onUpdatePrefs({ gridDensity: 'compact' })}
                            aria-pressed={prefs.gridDensity === 'compact'}
                            className={optionClass(prefs.gridDensity === 'compact')}
                          >
                            Compact (4-Col)
                          </motion.button>
                        </div>
                      </div>

                      <ToggleRow
                        title="Show Game Descriptions on Cards"
                        description="Hide descriptions for cleaner, faster visual scanning across large grids."
                        checked={prefs.showDescriptions}
                        onChange={(val) => onUpdatePrefs({ showDescriptions: val })}
                      />
                    </motion.div>
                  )}

                  {activeTab === 'privacy' && (
                    <motion.div
                      key="tab-privacy"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                      className="space-y-6"
                    >
                      <div>
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          Browser Tab Cloak
                        </h3>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          Instantly disguise the page title and browser favicon.
                        </p>
                        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {TAB_CLOAK_PRESETS.map((preset) => {
                            const active = tabCloak === preset.id;
                            return (
                              <motion.button
                                key={preset.id}
                                type="button"
                                whileTap={{ scale: 0.98 }}
                                onClick={() => onChangeCloak(preset.id)}
                                aria-pressed={active}
                                className={`flex items-center justify-between gap-2 px-3.5 py-2.5 min-h-[42px] rounded-xl border text-left text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                                  active
                                    ? 'accent-soft-box'
                                    : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                                }`}
                              >
                                <span className="truncate">{preset.label}</span>
                                {active && <Check className="w-4 h-4 shrink-0" aria-hidden="true" />}
                              </motion.button>
                            );
                          })}
                        </div>
                      </div>

                      <hr className="border-slate-200 dark:border-slate-800" />

                      <div className="space-y-3">
                        <ToggleRow
                          title="Enable Panic Shortcut (Shift + P)"
                          description="Works everywhere — even while typing in search bars, forms, proxy pages, or playing games. Press Shift + P anytime (no on-screen button is shown)."
                          checked={prefs.panicEnabled}
                          onChange={(val) => onUpdatePrefs({ panicEnabled: val })}
                        />

                        <div className="space-y-2.5">
                          <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                            Panic Destination URL
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {PANIC_URL_PRESETS.map((item) => (
                              <button
                                key={item.url}
                                type="button"
                                onClick={() => {
                                  setCustomPanicUrl(item.url);
                                  onUpdatePrefs({ panicUrl: item.url });
                                }}
                                className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                                  prefs.panicUrl === item.url
                                    ? 'accent-soft-box'
                                    : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                                }`}
                              >
                                {item.label}
                              </button>
                            ))}
                          </div>
                          <form onSubmit={handleSavePanicUrl} className="flex items-center gap-2">
                            <input
                              type="url"
                              value={customPanicUrl}
                              onChange={(e) => setCustomPanicUrl(e.target.value)}
                              placeholder="https://classroom.google.com"
                              aria-label="Custom panic redirect URL"
                              className="flex-1 px-3 py-2 min-h-[38px] text-xs rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                            />
                            <button
                              type="submit"
                              className="px-3.5 py-2 min-h-[38px] rounded-lg accent-solid-btn text-xs font-bold cursor-pointer shrink-0"
                            >
                              Save URL
                            </button>
                          </form>
                        </div>
                      </div>

                      <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
                        <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                          Keyboard Shortcuts
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs text-slate-600 dark:text-slate-400">
                          <div className="flex items-center justify-between gap-2">
                            <span>Search</span>
                            <kbd className="font-mono px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 border-b-2 dark:border-slate-700">
                              /
                            </kbd>
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <span>Close / Exit Focus</span>
                            <kbd className="font-mono px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 border-b-2 dark:border-slate-700">
                              Esc
                            </kbd>
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <span>Panic</span>
                            <kbd className="font-mono px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 border-b-2 dark:border-slate-700">
                              Shift+P
                            </kbd>
                          </div>
                        </div>
                      </div>

                      <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2.5">
                        <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                          <span className="md:hidden">Legal Policies &amp; Mobile Version</span>
                          <span className="hidden md:inline">Legal Policies &amp; Desktop App</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onOpenLegal?.('privacy');
                            }}
                            className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                          >
                            Privacy Policy
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onOpenLegal?.('terms');
                            }}
                            className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                          >
                            Terms &amp; Conditions
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onOpenDesktopApp?.();
                            }}
                            className="px-3 py-1.5 rounded-lg accent-soft-box border text-xs font-semibold cursor-pointer"
                          >
                            <span className="md:hidden">Get Mobile Version</span>
                            <span className="hidden md:inline">Get Desktop App</span>
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {activeTab === 'data' && (
                    <motion.div
                      key="tab-data"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                      className="space-y-6"
                    >
                      <div>
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          Browser Site Data
                        </h3>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          Favorites, play history, and custom preferences are saved locally inside your browser.
                        </p>

                        <dl className="mt-3 grid grid-cols-3 gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs">
                          <div>
                            <dt className="text-slate-500 dark:text-slate-400">Favorites</dt>
                            <dd className="mt-0.5 font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                              {summary.favoritesCount}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-slate-500 dark:text-slate-400">Recent Plays</dt>
                            <dd className="mt-0.5 font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                              {summary.recentCount}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-slate-500 dark:text-slate-400">Storage Used</dt>
                            <dd className="mt-0.5 font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                              {formatBytes(summary.totalBytes)}
                            </dd>
                          </div>
                        </dl>
                      </div>

                      <div>
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          Backup &amp; Restore
                        </h3>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          Transfer your favorites, play history, and settings between devices via JSON.
                        </p>
                        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.98 }}
                            onClick={handleExportBackup}
                            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                          >
                            <Download className="w-4 h-4" aria-hidden="true" />
                            <span>Export Backup</span>
                          </motion.button>

                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.98 }}
                            onClick={() => fileInputRef.current?.click()}
                            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                          >
                            <Upload className="w-4 h-4" aria-hidden="true" />
                            <span>Import Backup</span>
                          </motion.button>
                          <input
                            ref={fileInputRef}
                            type="file"
                            accept="application/json,.json"
                            onChange={handleImportFile}
                            className="hidden"
                          />
                        </div>
                      </div>

                      <hr className="border-slate-200 dark:border-slate-800" />

                      <div>
                        {!confirmClear ? (
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.98 }}
                            onClick={() => {
                              setStatusBanner(null);
                              setConfirmClear(true);
                            }}
                            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 hover:bg-red-100 dark:hover:bg-red-950/70 text-red-700 dark:text-red-300 text-sm font-semibold transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                            <span>Clear Site Data</span>
                          </motion.button>
                        ) : (
                          <motion.div
                            initial={{ opacity: 0, scale: 0.98 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.16 }}
                            className="p-3.5 rounded-xl border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 space-y-2.5"
                          >
                            <p className="text-xs font-medium text-red-800 dark:text-red-200">
                              This will erase all favorites, play history, tab cloak, and appearance settings.
                            </p>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={handleConfirmClear}
                                className="flex-1 px-3 py-2 min-h-[40px] rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-colors cursor-pointer"
                              >
                                Confirm Clear Data
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmClear(false)}
                                className="px-3 py-2 min-h-[40px] rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          </motion.div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Footer Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-3.5 border-t border-slate-200 dark:border-slate-800/90 bg-slate-50/80 dark:bg-slate-950/75 shrink-0">
              <div className="flex items-center gap-2">
                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => {
                      setStatusBanner(null);
                      setConfirmReset(true);
                    }}
                    className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[38px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Reset Settings to Default</span>
                  </button>
                ) : (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                      Reset theme, cloak &amp; preferences?
                    </span>
                    <button
                      type="button"
                      onClick={handleConfirmResetSettings}
                      className="px-3 py-1.5 min-h-[34px] rounded-lg accent-solid-btn text-xs font-bold cursor-pointer"
                    >
                      Confirm Reset
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="px-3 py-1.5 min-h-[34px] rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 min-h-[38px] rounded-xl accent-solid-btn text-xs font-bold cursor-pointer"
              >
                Done
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
