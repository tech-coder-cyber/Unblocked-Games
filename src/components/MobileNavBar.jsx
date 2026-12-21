import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Crown,
  Disc3,
  Gamepad2,
  Globe,
  Smartphone,
  History,
  Home,
  Menu,
  MonitorDown,
  Music2,
  Newspaper,
  Settings2,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Star,
  UserCircle2,
  X,
} from 'lucide-react';

export default function MobileNavBar({
  currentScreen,
  activeGameId,
  activeView,
  isDesktopMode = false,
  isSiteOwner = false,
  userProfile = null,
  favoritesCount = 0,
  recentCount = 0,
  totalApps = 0,
  reducedMotion = false,
  onSelectLanding,
  onSelectAllGames,
  onSelectApps,
  onSelectView,
  onSelectProxy,
  onSelectEmulator,
  onSelectMiscTools,
  onOpenAccount,
  onOpenAdminPanel,
  onOpenDesktopApp,
  onOpenSettings,
}) {
  const [moreOpen, setMoreOpen] = useState(false);

  useEffect(() => {
    if (!moreOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setMoreOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [moreOpen]);

  const inHome = currentScreen === 'home' && !activeGameId;
  const inCatalog = (currentScreen === 'catalog' && activeView === 'catalog') || Boolean(activeGameId);
  const inProxy = currentScreen === 'proxy' && !activeGameId;
  const inApps = currentScreen === 'apps' && !activeGameId;
  const inMoreActive =
    !activeGameId &&
    (currentScreen === 'emulator' ||
      currentScreen === 'misc-tools' ||
      (currentScreen === 'catalog' && (activeView === 'favorites' || activeView === 'recent')));

  const triggerAndClose = (fn) => {
    setMoreOpen(false);
    fn?.();
  };

  const tabClass = (active) =>
    `relative flex-1 flex flex-col items-center justify-center gap-0.5 min-h-[52px] py-1.5 rounded-xl transition-colors cursor-pointer select-none ${
      active
        ? 'accent-fg font-bold'
        : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 font-medium'
    }`;

  return (
    <>
      {/* Slide-up More Action Sheet */}
      <AnimatePresence>
        {moreOpen && (
          <div className="md:hidden fixed inset-0 z-50 flex flex-col justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reducedMotion ? 0 : 0.18 }}
              onClick={() => setMoreOpen(false)}
              aria-hidden="true"
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-[2px]"
            />

            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Mobile navigation menu"
              initial={reducedMotion ? false : { y: '100%' }}
              animate={{ y: 0 }}
              exit={reducedMotion ? undefined : { y: '100%' }}
              transition={{ type: 'spring', stiffness: 420, damping: 36 }}
              className="relative z-10 rounded-t-3xl bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 shadow-2xl px-4 pt-2.5 pb-[calc(1rem+env(safe-area-inset-bottom))] max-h-[82vh] overflow-y-auto"
            >
              {/* Drag Handle */}
              <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-700 mx-auto mb-3" />

              <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                    Arcade Menu
                  </h2>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Quick shortcuts, media &amp; account tools
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setMoreOpen(false)}
                  aria-label="Close mobile menu"
                  className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-3.5 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => triggerAndClose(() => onSelectView('favorites'))}
                  className="flex items-center gap-3 p-3.5 min-h-[54px] rounded-2xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 text-left cursor-pointer active:scale-[0.98] transition-transform"
                >
                  <Star className="w-5 h-5 text-amber-500 shrink-0" aria-hidden="true" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 dark:text-white truncate">Favorites</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                      {favoritesCount} saved
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => triggerAndClose(() => onSelectView('recent'))}
                  className="flex items-center gap-3 p-3.5 min-h-[54px] rounded-2xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 text-left cursor-pointer active:scale-[0.98] transition-transform"
                >
                  <History className="w-5 h-5 accent-fg shrink-0" aria-hidden="true" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 dark:text-white truncate">Recent</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                      {recentCount} played
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => triggerAndClose(() => onSelectMiscTools('music'))}
                  className="flex items-center gap-3 p-3.5 min-h-[54px] rounded-2xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 text-left cursor-pointer active:scale-[0.98] transition-transform"
                >
                  <Music2 className="w-5 h-5 text-violet-500 shrink-0" aria-hidden="true" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 dark:text-white truncate">Music Deck</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">Background audio</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => triggerAndClose(() => onSelectEmulator?.())}
                  className={`col-span-2 flex items-center gap-3 p-3.5 min-h-[54px] rounded-2xl border text-left cursor-pointer active:scale-[0.98] transition-transform ${
                    currentScreen === 'emulator' && !activeGameId
                      ? 'bg-emerald-500/18 border-emerald-500/50'
                      : 'bg-emerald-500/10 border-emerald-500/30'
                  }`}
                >
                  <Disc3 className="w-5 h-5 text-emerald-500 shrink-0" aria-hidden="true" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 dark:text-white truncate">Console Emulator</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      PlayStation, Xbox 360 / One / Series, Nintendo &amp; Sega
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => triggerAndClose(() => onSelectMiscTools('ai'))}
                  className="col-span-2 flex items-center gap-3 p-3.5 min-h-[54px] rounded-2xl bg-fuchsia-500/10 border border-fuchsia-500/30 text-left cursor-pointer active:scale-[0.98] transition-transform"
                >
                  <Sparkles className="w-5 h-5 text-fuchsia-500 shrink-0" aria-hidden="true" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 dark:text-white truncate">AI Guide</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">Ask how to navigate · Pick classic, slang &amp; more</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => triggerAndClose(() => onSelectMiscTools('news'))}
                  className="flex items-center gap-3 p-3.5 min-h-[54px] rounded-2xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 text-left cursor-pointer active:scale-[0.98] transition-transform"
                >
                  <Newspaper className="w-5 h-5 text-amber-500 shrink-0" aria-hidden="true" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 dark:text-white truncate">News</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">Updates &amp; drops</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => triggerAndClose(() => onSelectMiscTools('tools'))}
                  className="flex items-center gap-3 p-3.5 min-h-[54px] rounded-2xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 text-left cursor-pointer active:scale-[0.98] transition-transform"
                >
                  <SlidersHorizontal className="w-5 h-5 text-emerald-500 shrink-0" aria-hidden="true" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 dark:text-white truncate">Utilities</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">Cloak &amp; launchers</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => triggerAndClose(onOpenAccount)}
                  className="flex items-center gap-3 p-3.5 min-h-[54px] rounded-2xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 text-left cursor-pointer active:scale-[0.98] transition-transform"
                >
                  {isSiteOwner ? (
                    <Crown className="w-5 h-5 text-amber-500 shrink-0" aria-hidden="true" />
                  ) : (
                    <UserCircle2 className="w-5 h-5 text-sky-500 shrink-0" aria-hidden="true" />
                  )}
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {userProfile?.username || 'Account'}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {userProfile ? 'Profile & Sync' : 'Sign in / Register'}
                    </div>
                  </div>
                </button>

                {!isDesktopMode && (
                  <button
                    type="button"
                    onClick={() => triggerAndClose(onOpenDesktopApp)}
                    className="flex items-center gap-3 p-3.5 min-h-[54px] rounded-2xl bg-emerald-500/12 border border-emerald-500/30 text-left cursor-pointer active:scale-[0.98] transition-transform"
                  >
                    <MonitorDown className="w-5 h-5 text-emerald-500 shrink-0" aria-hidden="true" />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 dark:text-white truncate">Mobile Version</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">Add to Home Screen</div>
                    </div>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => triggerAndClose(onOpenSettings)}
                  className="flex items-center gap-3 p-3.5 min-h-[54px] rounded-2xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 text-left cursor-pointer active:scale-[0.98] transition-transform"
                >
                  <Settings2 className="w-5 h-5 accent-fg shrink-0" aria-hidden="true" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 dark:text-white truncate">Settings</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">Low FPS, theme</div>
                  </div>
                </button>

                {isSiteOwner && onOpenAdminPanel && (
                  <button
                    type="button"
                    onClick={() => triggerAndClose(onOpenAdminPanel)}
                    className="col-span-2 flex items-center justify-center gap-2.5 p-3.5 min-h-[48px] rounded-2xl bg-amber-500 text-slate-950 font-bold text-xs cursor-pointer active:scale-[0.98] transition-transform"
                  >
                    <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Open Owner Admin Panel</span>
                  </button>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Fixed Thumb-Zone Bottom Tab Bar */}
      <nav
        aria-label="Mobile bottom navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 cinema-header bg-white/94 dark:bg-slate-950/94 border-t border-slate-200 dark:border-slate-800/90 px-1.5 pt-1 pb-[max(0.25rem,env(safe-area-inset-bottom))]"
      >
        <div className="flex items-center justify-around gap-1 max-w-lg mx-auto">
          <button
            type="button"
            onClick={() => triggerAndClose(onSelectLanding)}
            aria-current={inHome ? 'page' : undefined}
            className={tabClass(inHome)}
          >
            <Home className="w-5 h-5" aria-hidden="true" />
            <span className="text-[10px] leading-none">Home</span>
          </button>

          <button
            type="button"
            onClick={() => triggerAndClose(onSelectAllGames)}
            aria-current={inCatalog ? 'page' : undefined}
            className={tabClass(inCatalog)}
          >
            <Gamepad2 className="w-5 h-5" aria-hidden="true" />
            <span className="text-[10px] leading-none">Games</span>
          </button>

          <button
            type="button"
            onClick={() => triggerAndClose(onSelectProxy)}
            aria-current={inProxy ? 'page' : undefined}
            className={tabClass(inProxy)}
          >
            <Globe className="w-5 h-5" aria-hidden="true" />
            <span className="text-[10px] leading-none">Proxy</span>
          </button>

          <button
            type="button"
            onClick={() => triggerAndClose(() => onSelectApps?.())}
            aria-current={inApps ? 'page' : undefined}
            className={tabClass(inApps)}
          >
            <Smartphone className="w-5 h-5" aria-hidden="true" />
            <span className="text-[10px] leading-none">
              {totalApps > 0 ? `Apps (${totalApps})` : 'Apps'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMoreOpen((v) => !v)}
            aria-expanded={moreOpen}
            className={tabClass(moreOpen || inMoreActive)}
          >
            <Menu className="w-5 h-5" aria-hidden="true" />
            <span className="text-[10px] leading-none">More</span>
          </button>
        </div>
      </nav>
    </>
  );
}
