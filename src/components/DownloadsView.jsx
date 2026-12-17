import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  Download,
  ExternalLink,
  HardDriveDownload,
  AlertTriangle,
  Gamepad2,
  MonitorDown,
} from 'lucide-react';

function BoxArtFrame({ item, priority = false }) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [item?.thumbnail]);

  const fit = item?.imageFit || 'contain';
  const isPortrait = fit === 'portrait';
  const isCover = fit === 'cover';

  const containerSizeClass = isPortrait
    ? 'max-w-[270px] sm:max-w-[290px]'
    : isCover
      ? 'max-w-[460px]'
      : 'max-w-[320px] sm:max-w-[350px]';

  const aspectClass = isPortrait
    ? 'aspect-[3/4]'
    : isCover
      ? 'aspect-video'
      : 'aspect-square';

  if (imgError || !item?.thumbnail) {
    return (
      <div className={`${aspectClass} w-full ${containerSizeClass} mx-auto rounded-2xl bg-slate-800 border border-slate-700 flex flex-col items-center justify-center p-6 text-slate-300 shadow-2xl`}>
        <Gamepad2 className="w-12 h-12 mb-3 text-slate-400" aria-hidden="true" />
        <span className="font-display text-base font-bold text-center">{item?.title}</span>
      </div>
    );
  }

  return (
    <div className={`relative group mx-auto w-full ${containerSizeClass}`}>
      <div
        aria-hidden="true"
        className="absolute -inset-4 rounded-3xl opacity-45 blur-2xl pointer-events-none transition-opacity duration-300 group-hover:opacity-70"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, var(--accent-glow), transparent 72%)',
        }}
      />

      <div className={`relative ${aspectClass} w-full rounded-2xl overflow-hidden bg-slate-950 border border-white/15 card-cinema shadow-2xl flex items-center justify-center`}>
        {!isPortrait && !isCover && (
          <img
            src={item.thumbnail}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="cinema-blur-backdrop absolute inset-0 w-full h-full object-cover opacity-40 scale-115"
          />
        )}
        <img
          src={item.thumbnail}
          alt={`${item.title} cover art`}
          loading={priority ? 'eager' : 'lazy'}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className={`relative z-10 w-full h-full ${
            isPortrait || isCover ? 'object-cover' : 'object-contain p-3'
          } object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]`}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 z-20 pointer-events-none bg-gradient-to-tr from-black/25 via-transparent to-white/12"
        />
      </div>
    </div>
  );
}

export default function DownloadsView({
  downloads = [],
  selectedDownloadId = null,
  onSelectDownload,
  visualQuality = 'balanced',
  spotlightGlow = true,
  isDesktopMode = false,
  onOpenDesktopApp,
  onBackToCatalog,
}) {
  const [localSelectedId, setLocalSelectedId] = useState(
    () => selectedDownloadId || (downloads.find((d) => d.featured) || downloads[0])?.id || null
  );

  useEffect(() => {
    if (selectedDownloadId && downloads.some((d) => d.id === selectedDownloadId)) {
      setLocalSelectedId(selectedDownloadId);
    }
  }, [selectedDownloadId, downloads]);

  useEffect(() => {
    if (!downloads.length) return;
    if (!localSelectedId || !downloads.some((d) => d.id === localSelectedId)) {
      const preferred = downloads.find((d) => d.featured) || downloads[0];
      setLocalSelectedId(preferred.id);
    }
  }, [downloads, localSelectedId]);

  const handleChoosePackage = (id) => {
    setLocalSelectedId(id);
    onSelectDownload?.(id);
  };

  const activeItem = downloads.find((d) => d.id === localSelectedId) || downloads[0] || null;
  const showInteractiveEffects = visualQuality !== 'low' && spotlightGlow;

  return (
    <div className="pb-16">
      {/* Cinematic Box-Art Spotlight */}
      {activeItem && (
        <section className="relative overflow-hidden border-b border-slate-200 dark:border-slate-800/80">
          {/* Atmospheric Blurred Backdrop */}
          {visualQuality !== 'low' && activeItem.thumbnail && (
            <div
              className="absolute inset-0 pointer-events-none"
              aria-hidden="true"
            >
              <img
                src={activeItem.thumbnail}
                alt=""
                referrerPolicy="no-referrer"
                className="cinema-blur-backdrop w-full h-full object-cover opacity-15 dark:opacity-28 scale-115"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-slate-50/85 via-slate-50/92 to-slate-50 dark:from-slate-950/65 dark:via-slate-950/82 dark:to-slate-950" />
            </div>
          )}

          {showInteractiveEffects && (
            <div className="spotlight-cone absolute inset-0 pointer-events-none" aria-hidden="true" />
          )}

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
            {/* Showcase Top Header + Release Switcher Strip */}
            <div className="flex flex-col gap-4 pb-6 mb-8 border-b border-slate-200/70 dark:border-white/10">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <HardDriveDownload className="w-5 h-5 accent-fg shrink-0" aria-hidden="true" />
                  <div>
                    <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-50">
                      Downloadable Games
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      Standalone releases packaged for local desktop download &amp; play.
                    </p>
                  </div>
                </div>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={onBackToCatalog}
                  className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-xl bg-white/90 dark:bg-slate-900/90 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-semibold text-slate-800 dark:text-slate-100 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  <span>Browser Catalog</span>
                </motion.button>
              </div>

              {downloads.length > 1 && (
                <div
                  className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-0.5"
                  role="tablist"
                  aria-label="Switch downloadable spotlight"
                >
                  {downloads.map((item) => {
                    const selected = activeItem.id === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => handleChoosePackage(item.id)}
                        className={`relative px-3.5 py-2 min-h-[36px] rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                          selected
                            ? 'text-[var(--accent-solid-text)]'
                            : 'bg-white/75 dark:bg-slate-900/75 border border-slate-200/80 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800'
                        }`}
                      >
                        {selected && (
                          <motion.span
                            layoutId="download-release-pill"
                            transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                            className="absolute inset-0 rounded-xl accent-solid-btn shadow-xs"
                          />
                        )}
                        <span className="relative z-10">{item.title}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              {/* Left Editorial & Download Action */}
              <motion.div
                key={activeItem.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-7 flex flex-col justify-center"
              >
                <p className="text-xs font-semibold accent-fg tracking-wide mb-2">
                  Downloadable Spotlight · {activeItem.category}
                </p>
                <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.85rem] font-bold tracking-tight text-slate-900 dark:text-slate-50 leading-[1.08] text-balance">
                  {activeItem.title}
                </h1>
                <p className="mt-4 text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
                  {activeItem.description}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <span>{activeItem.platform}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeItem.players}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeItem.difficulty}</span>
                  <span aria-hidden="true">·</span>
                  <span className="accent-fg font-semibold">Hosted on {activeItem.hostLabel || 'External Mirror'}</span>
                </div>

                {activeItem.warning && (
                  <div className="mt-5 flex items-start gap-2.5 p-3.5 rounded-xl bg-amber-50/85 dark:bg-amber-950/30 border border-amber-300/70 dark:border-amber-500/30 max-w-xl">
                    <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
                    <p className="text-xs text-amber-900/90 dark:text-amber-200/90 leading-relaxed">
                      {activeItem.warning}
                    </p>
                  </div>
                )}

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <motion.a
                    whileTap={{ scale: 0.97 }}
                    href={activeItem.downloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2.5 px-6 py-3 min-h-[48px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-bold shadow-lg shadow-emerald-500/20 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                    <span>Download via {activeItem.hostLabel || 'Google Drive'}</span>
                    <ExternalLink className="w-3.5 h-3.5 opacity-80" aria-hidden="true" />
                  </motion.a>

                  <a
                    href="#download-setup"
                    className="inline-flex items-center px-5 py-3 min-h-[48px] rounded-xl bg-white/90 dark:bg-slate-900/90 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                  >
                    Setup &amp; Controls
                  </a>
                </div>
              </motion.div>

              {/* Right Adaptive Box-Art Frame */}
              <motion.div
                key={`art-${activeItem.id}`}
                initial={{ opacity: 0, scale: 0.96, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-5 flex justify-center"
              >
                <a
                  href={activeItem.downloadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Download ${activeItem.title}`}
                  className="block w-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-500 rounded-2xl"
                >
                  <BoxArtFrame item={activeItem} priority />
                </a>
              </motion.div>
            </div>
          </div>
        </section>
      )}

      {/* Recess Arcade Desktop App Card */}
      {!isDesktopMode && onOpenDesktopApp && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
          <div className="p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-cyan-950/60 text-white border border-cyan-500/30 card-cinema flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-400/35 text-cyan-300 flex items-center justify-center shrink-0">
                <MonitorDown className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-base sm:text-lg font-bold text-white">
                  Download Recess Arcade Desktop App
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
                  Works on Windows, Chromebook, Linux &amp; macOS — opens straight into Recess Arcade with no university decoy.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenDesktopApp}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[42px] rounded-xl accent-solid-btn text-xs sm:text-sm font-bold cursor-pointer shrink-0 whitespace-nowrap"
            >
              <MonitorDown className="w-4 h-4" aria-hidden="true" />
              <span>Install / Get Launcher</span>
            </button>
          </div>
        </section>
      )}

      {/* Setup Steps & Controls */}
      {activeItem && (
        <section
          id="download-setup"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 grid grid-cols-1 lg:grid-cols-12 gap-6"
        >
          <div className="lg:col-span-7 p-6 rounded-2xl bg-white dark:bg-slate-900/85 border border-slate-200 dark:border-slate-800 card-cinema">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-50">
              How to Download &amp; Launch {activeItem.title}
            </h2>
            <ol className="mt-4 space-y-3.5">
              {(activeItem.setupSteps || []).map((step, idx) => (
                <li key={idx} className="flex items-start gap-3.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  <span className="w-6 h-6 rounded-lg accent-soft-box border text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                    {idx + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="lg:col-span-5 p-6 rounded-2xl bg-white dark:bg-slate-900/85 border border-slate-200 dark:border-slate-800 card-cinema">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-50">
              Default Controls
            </h2>
            <ul className="mt-4 space-y-3">
              {(activeItem.controls || []).map((item) => (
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
        </section>
      )}

      {/* Additional Downloadable Releases Grid */}
      {downloads.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-50">
              Available Packages ({downloads.length})
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Requires local download &amp; extraction
            </span>
          </div>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {downloads.map((item) => {
              const isSelected = activeItem?.id === item.id;
              return (
                <article
                  key={item.id}
                  className={`card-interactive card-cinema group flex flex-col bg-white dark:bg-slate-900/95 border rounded-2xl overflow-hidden ${
                    isSelected
                      ? 'accent-border-panel'
                      : 'border-slate-200/90 dark:border-slate-800/90'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      handleChoosePackage(item.id);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    aria-label={`Inspect ${item.title}`}
                    className="relative aspect-[16/10] w-full overflow-hidden bg-slate-950 cursor-pointer block"
                  >
                    {item.thumbnail && (
                      item.imageFit === 'cover' ? (
                        <img
                          src={item.thumbnail}
                          alt={item.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                        />
                      ) : (
                        <>
                          <img
                            src={item.thumbnail}
                            alt=""
                            aria-hidden="true"
                            referrerPolicy="no-referrer"
                            className="cinema-blur-backdrop absolute inset-0 w-full h-full object-cover opacity-50 scale-115 transition-transform duration-300 group-hover:scale-120"
                          />
                          <div className="absolute inset-0 bg-slate-950/35" aria-hidden="true" />
                          <div className={`${item.imageFit === 'portrait' ? 'card-portrait-frame' : 'card-square-frame'} p-3`}>
                            <div className="w-full h-full rounded-xl overflow-hidden bg-slate-950 ring-1 ring-white/20 shadow-lg flex items-center justify-center">
                              <img
                                src={item.thumbnail}
                                alt={item.title}
                                referrerPolicy="no-referrer"
                                className={`w-full h-full ${item.imageFit === 'portrait' ? 'object-cover' : 'object-contain'} transition-transform duration-300 group-hover:scale-[1.04]`}
                              />
                            </div>
                          </div>
                        </>
                      )
                    )}
                  </button>

                  <div className="p-5 flex flex-col flex-1 gap-3">
                    <div>
                      <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-50 leading-snug">
                        {item.title}
                      </h3>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                        <span className="accent-fg font-semibold">{item.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.platform}</span>
                      </div>
                    </div>

                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2 flex-1">
                      {item.description}
                    </p>

                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center gap-2.5">
                      <motion.a
                        whileTap={{ scale: 0.97 }}
                        href={item.downloadUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[40px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-bold transition-colors whitespace-nowrap"
                      >
                        <Download className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Download</span>
                      </motion.a>

                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.97 }}
                        onClick={() => {
                          handleChoosePackage(item.id);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className={`px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                          isSelected
                            ? 'accent-soft-box border'
                            : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100'
                        }`}
                      >
                        {isSelected ? 'Spotlighted' : 'Spotlight'}
                      </motion.button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
