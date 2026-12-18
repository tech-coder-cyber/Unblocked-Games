import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  Download,
  Laptop,
  Monitor,
  ShieldOff,
  Terminal,
  X,
} from 'lucide-react';
import recessLogo from '../assets/images/recess_arcade_logo_1797455966411.jpg';
import { downloadPlatformLauncher } from '../utils/desktopApp.js';

const OS_TABS = [
  { id: 'windows', label: 'Windows', icon: Monitor },
  { id: 'chromeos', label: 'Chromebook', icon: Laptop },
  { id: 'linux', label: 'Linux', icon: Terminal },
  { id: 'macos', label: 'macOS / iOS', icon: Monitor },
];

export default function DesktopAppModal({
  isOpen,
  installState,
  onClose,
}) {
  const {
    isInstallable,
    isInstalled,
    isDesktopMode,
    os,
    installDesktopApp,
  } = installState || {};

  const [selectedOS, setSelectedOS] = useState(() =>
    OS_TABS.some((t) => t.id === os) ? os : 'windows'
  );
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    if (!isOpen) {
      setStatusMessage('');
      return undefined;
    }
    if (OS_TABS.some((t) => t.id === os)) {
      setSelectedOS(os);
    }
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, os, onClose]);

  const handleNativeInstall = async () => {
    const res = await installDesktopApp?.();
    const isMobileViewport = typeof window !== 'undefined' && window.innerWidth < 768;
    if (res?.ok) {
      setStatusMessage(
        isMobileViewport
          ? 'Mobile Version installed! Launch it anytime directly into Recess Arcade.'
          : 'Desktop App installed! Launch it anytime directly into Recess Arcade.'
      );
    } else {
      setStatusMessage('Browser prompt dismissed — you can install from the browser menu or use an option below.');
    }
  };

  const handleDownloadLauncher = (platform) => {
    const file = downloadPlatformLauncher(platform);
    setStatusMessage(`Downloaded ${file}. Opening it launches Recess Arcade directly with no university decoy.`);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="desktop-app-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="desktop-app-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose?.();
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/12 accent-border-panel shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/75 dark:bg-slate-950/65 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={recessLogo}
                  alt="Recess Arcade"
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-xl object-cover border border-slate-200 dark:border-white/15 shrink-0"
                />
                <div className="min-w-0">
                  <h2
                    id="desktop-app-title"
                    className="font-display text-lg font-bold text-slate-900 dark:text-slate-50"
                  >
                    <span className="md:hidden">Recess Arcade Mobile Version</span>
                    <span className="hidden md:inline">Recess Arcade Desktop App</span>
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    <span className="md:hidden">iOS &amp; Android Home Screen · Standalone app</span>
                    <span className="hidden md:inline">Windows, Chromebook, Linux &amp; macOS · Standalone window</span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close desktop app installer"
                className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5">
              {/* Direct Launch / No Decoy Banner */}
              <div className="flex items-start gap-3 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800/70">
                <ShieldOff className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="text-xs sm:text-sm text-emerald-950 dark:text-emerald-100 leading-relaxed">
                  <strong>Direct Arcade Launch (No University Decoy):</strong> When installed or opened via a Desktop Launcher, Recess Arcade boots straight into the arcade storefront in a standalone app window—the fake university page is completely bypassed.
                </div>
              </div>

              {isDesktopMode && (
                <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl accent-soft-box border text-xs font-semibold">
                  <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>
                    <span className="md:hidden">You are currently running Recess Arcade in Mobile Version mode.</span>
                    <span className="hidden md:inline">You are currently running Recess Arcade in Desktop App mode.</span>
                  </span>
                </div>
              )}

              {/* Primary 1-Click Native PWA Install */}
              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-50">
                    1-Click Native App Install
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    Installs Recess Arcade directly into your Start Menu, Chromebook Shelf, Linux App Launcher, or Dock with offline caching.
                  </p>
                </div>
                {isInstallable ? (
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={handleNativeInstall}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl accent-solid-btn text-sm font-bold cursor-pointer shrink-0 shadow-md"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                    <span className="md:hidden">Install Mobile Version</span>
                    <span className="hidden md:inline">Install Desktop App</span>
                  </motion.button>
                ) : isInstalled ? (
                  <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-300 text-xs font-bold shrink-0">
                    <Check className="w-4 h-4" aria-hidden="true" />
                    <span>App Installed</span>
                  </span>
                ) : (
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400 shrink-0">
                    Use browser Install icon or OS Launcher below
                  </span>
                )}
              </div>

              {/* Platform Switcher & Downloadable Launchers */}
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  {OS_TABS.map((tab) => {
                    const Icon = tab.icon;
                    const active = selectedOS === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setSelectedOS(tab.id)}
                        className={`relative flex-1 min-w-[110px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'text-slate-900 dark:text-white'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="desktop-os-pill"
                            transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                            className="absolute inset-0 rounded-lg bg-white dark:bg-slate-800 shadow-xs"
                          />
                        )}
                        <Icon className="relative z-10 w-3.5 h-3.5" aria-hidden="true" />
                        <span className="relative z-10">{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                {selectedOS === 'windows' && (
                  <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/60 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                          Windows 10 / 11 Desktop Launcher
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          Opens Recess Arcade in a dedicated Edge/Chrome app window (no tabs, no decoy).
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDownloadLauncher('windows')}
                        className="inline-flex items-center gap-2 px-4 py-2 min-h-[38px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold cursor-pointer shrink-0"
                      >
                        <Download className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Download .BAT Launcher</span>
                      </button>
                    </div>
                    <ol className="text-xs text-slate-600 dark:text-slate-300 space-y-1 list-decimal list-inside">
                      <li>In Chrome or Edge, click the <strong>Install Recess Arcade</strong> icon in the right side of the address bar, or use the 1-Click button above.</li>
                      <li>Or download <code>Recess-Arcade-Windows.bat</code>, place it on your Desktop, and double-click to open directly into Recess Arcade.</li>
                    </ol>
                  </div>
                )}

                {selectedOS === 'chromeos' && (
                  <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/60 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                          Chromebook — Install Browser as an App
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          Installs straight to your Chromebook Shelf without any blocked local HTML files or university decoy.
                        </div>
                      </div>
                      {isInstallable && (
                        <button
                          type="button"
                          onClick={handleNativeInstall}
                          className="inline-flex items-center gap-2 px-4 py-2 min-h-[38px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold cursor-pointer shrink-0"
                        >
                          <Download className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Install Chromebook App</span>
                        </button>
                      )}
                    </div>
                    <ol className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5 list-decimal list-inside leading-relaxed">
                      <li>In Chrome, click the <strong>Install Recess Arcade</strong> icon on the right side of the address bar (or use the <strong>Install Desktop App</strong> button above).</li>
                      <li>Or open Chrome&apos;s <strong>⋮ Menu → Cast, save, and share → Install page as app...</strong> (on older ChromeOS: <strong>⋮ Menu → More tools / Save and share → Create shortcut</strong> and check <strong>Open as window</strong>).</li>
                      <li>Right-click the new icon on your Chromebook Shelf and select <strong>Pin</strong> — clicking it opens Recess Arcade in its own app window with zero university decoy.</li>
                    </ol>
                  </div>
                )}

                {selectedOS === 'linux' && (
                  <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/60 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                          Linux Desktop Entry (.desktop)
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          Works on Ubuntu, Fedora, Arch, Debian, SteamOS &amp; Chromebook Linux (Crostini).
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDownloadLauncher('linux')}
                        className="inline-flex items-center gap-2 px-4 py-2 min-h-[38px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold cursor-pointer shrink-0"
                      >
                        <Download className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Download .desktop File</span>
                      </button>
                    </div>
                    <ol className="text-xs text-slate-600 dark:text-slate-300 space-y-1 list-decimal list-inside">
                      <li>Download <code>recess-arcade.desktop</code> and save it to <code>~/.local/share/applications/</code> or your Desktop.</li>
                      <li>Run <code>chmod +x recess-arcade.desktop</code> (or right-click → Allow Launching) and open from your app menu.</li>
                    </ol>
                  </div>
                )}

                {selectedOS === 'macos' && (
                  <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/60 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                          macOS Dock App &amp; iOS Home Screen
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          Add Recess Arcade to your Mac Dock or iPhone/iPad Home Screen with no decoy.
                        </div>
                      </div>
                      {isInstallable && (
                        <button
                          type="button"
                          onClick={handleNativeInstall}
                          className="inline-flex items-center gap-2 px-4 py-2 min-h-[38px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold cursor-pointer shrink-0"
                        >
                          <Download className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Install Mac App</span>
                        </button>
                      )}
                    </div>
                    <ol className="text-xs text-slate-600 dark:text-slate-300 space-y-1 list-decimal list-inside">
                      <li>In Safari on macOS: click <strong>File → Add to Dock...</strong>. On Chrome/Edge: click the Install icon in the address bar.</li>
                      <li>On iPhone / iPad Safari: tap <strong>Share</strong> → <strong>Add to Home Screen</strong>.</li>
                    </ol>
                  </div>
                )}
              </div>

              {statusMessage && (
                <div className="px-4 py-3 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-xs font-medium text-cyan-800 dark:text-cyan-200">
                  {statusMessage}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
