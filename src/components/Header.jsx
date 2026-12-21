import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Calendar,
  ChevronDown,
  Clock,
  Crown,
  Disc3,
  Gamepad2,
  Globe,
  Layers,
  Smartphone,
  MonitorDown,
  Music2,
  Newspaper,
  Search,
  Settings2,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Star,
  UserCircle2,
  History,
  PlusCircle,
  X,
} from 'lucide-react';
import AnimatedRecessLogo from './AnimatedRecessLogo.jsx';
import { AVATAR_PRESETS } from '../utils/firebase.js';

export default function Header({
  currentScreen,
  activeGameId,
  activeView,
  searchQuery,
  showTopStrip = true,
  isDesktopMode = false,
  userProfile = null,
  authUser = null,
  isSiteOwner = false,
  totalGames = 0,
  totalApps = 0,
  totalCategories = 0,
  favoritesCount = 0,
  onlineCount = 0,
  onSearchChange,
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
  const [miscOpen, setMiscOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const dropdownRef = useRef(null);
  const desktopInputRef = useRef(null);
  const mobileInputRef = useRef(null);

  const inCatalog = currentScreen === 'catalog' && !activeGameId;
  const inApps = currentScreen === 'apps' && !activeGameId;
  const inMisc =
    !activeGameId &&
    (currentScreen === 'proxy' || currentScreen === 'emulator' || currentScreen === 'misc-tools');

  useEffect(() => {
    if (!showTopStrip) return undefined;
    setNow(new Date());
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(timer);
  }, [showTopStrip]);

  useEffect(() => {
    if (mobileSearchOpen && mobileInputRef.current) {
      mobileInputRef.current.focus();
    }
  }, [mobileSearchOpen]);

  // Focus quick search on "/" hotkey outside text inputs
  useEffect(() => {
    function handleShortcut(e) {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) {
        return;
      }
      e.preventDefault();
      if (window.innerWidth < 640) {
        setMobileSearchOpen(true);
      } else {
        desktopInputRef.current?.focus();
      }
    }
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  useEffect(() => {
    if (!miscOpen) return;

    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setMiscOpen(false);
      }
    }

    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        setMiscOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [miscOpen]);

  const timeString = now.toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
  });

  const dateString = now.toLocaleDateString([], {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  const navLinkClass = (isActive) =>
    `relative text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 py-2 cursor-pointer ${
      isActive
        ? 'accent-nav-active font-semibold'
        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
    }`;

  const renderActiveBar = (isActive) =>
    isActive ? (
      <motion.span
        layoutId="header-nav-indicator"
        transition={{ type: 'spring', stiffness: 460, damping: 34 }}
        className="absolute inset-x-0 bottom-0 h-0.5 rounded-full accent-nav-bar"
      />
    ) : null;

  const handleSearchKeyDown = (e) => {
    if (e.key === 'Escape') {
      if (searchQuery) {
        onSearchChange('');
      } else {
        e.currentTarget.blur();
        setMobileSearchOpen(false);
      }
    }
  };

  return (
    <header className="cinema-header sticky top-0 z-30 w-full bg-white/88 dark:bg-slate-950/86 border-b border-slate-200 dark:border-slate-800/90 transition-colors duration-150">
      <AnimatePresence initial={false}>
        {showTopStrip && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="hidden sm:block overflow-hidden border-b border-slate-200/70 dark:border-slate-800/70 bg-slate-100/75 dark:bg-slate-900/65"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-7 flex items-center justify-between gap-4 text-[11px] text-slate-600 dark:text-slate-300">
              <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-100 tabular-nums whitespace-nowrap">
                  <Clock className="w-3 h-3 accent-fg shrink-0" aria-hidden="true" />
                  <span>{timeString}</span>
                </span>
                <span className="hidden sm:inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                  <Calendar className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span>{dateString}</span>
                </span>
                {onlineCount > 0 && (
                  <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-600 dark:text-emerald-400 whitespace-nowrap tabular-nums">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                    <span>{onlineCount} Online</span>
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3 sm:gap-4 shrink-0 tabular-nums">
                <button
                  type="button"
                  onClick={() => {
                    setMiscOpen(false);
                    onSelectAllGames();
                  }}
                  className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white transition-colors whitespace-nowrap cursor-pointer"
                  title="Browse all games"
                >
                  <Gamepad2 className="w-3 h-3 accent-fg shrink-0" aria-hidden="true" />
                  <span>{totalGames} Games</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMiscOpen(false);
                    onSelectApps?.();
                  }}
                  className="hidden sm:inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white transition-colors whitespace-nowrap cursor-pointer"
                  title="Browse social media apps"
                >
                  <Smartphone className="w-3 h-3 text-cyan-500 shrink-0" aria-hidden="true" />
                  <span>{totalApps} Apps</span>
                </button>

                <span className="hidden md:inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                  <Layers className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span>{totalCategories} Genres</span>
                </span>

                <button
                  type="button"
                  onClick={() => {
                    setMiscOpen(false);
                    onSelectView('favorites');
                  }}
                  className="hidden md:inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 hover:text-amber-500 dark:hover:text-amber-300 transition-colors whitespace-nowrap cursor-pointer"
                  title="View saved favorites"
                >
                  <Star className="w-3 h-3 text-amber-500 shrink-0" aria-hidden="true" />
                  <span>{favoritesCount} Saved</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2.5 sm:gap-6">
        {/* Zone 1: Single-line brand lockup with generated logo returns to Home */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          onClick={() => {
            setMiscOpen(false);
            onSelectLanding();
          }}
          className="inline-flex items-center gap-2 sm:gap-2.5 font-display text-base sm:text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-500 rounded-lg"
        >
          <AnimatedRecessLogo
            sizeClass="w-8 h-8"
            radiusClass="rounded-lg"
            innerRadiusClass="rounded-[6px]"
            iconClass="w-4 h-4"
            alt="Recess Arcade emblem"
          />
          <span>Recess Arcade</span>
        </motion.button>

        {/* Zone 2: Concise single-line navigation links + Misc. dropdown (md+; phones use MobileNavBar) */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-4 lg:gap-5">
          <button
            type="button"
            onClick={() => {
              setMiscOpen(false);
              onSelectAllGames();
            }}
            className={navLinkClass(inCatalog && activeView === 'catalog')}
          >
            <span>All Games</span>
            {renderActiveBar(inCatalog && activeView === 'catalog')}
          </button>

          <button
            type="button"
            onClick={() => {
              setMiscOpen(false);
              onSelectApps?.();
            }}
            className={`hidden sm:inline-flex items-center gap-1.5 ${navLinkClass(inApps)}`}
          >
            <span>Apps</span>
            {renderActiveBar(inApps)}
          </button>

          <button
            type="button"
            onClick={() => {
              setMiscOpen(false);
              onSelectView('favorites');
            }}
            className={`hidden md:inline-flex items-center ${navLinkClass(inCatalog && activeView === 'favorites')}`}
          >
            <span>Favorites</span>
            {renderActiveBar(inCatalog && activeView === 'favorites')}
          </button>

          <button
            type="button"
            onClick={() => {
              setMiscOpen(false);
              onSelectView('recent');
            }}
            className={`hidden lg:inline-flex items-center ${navLinkClass(inCatalog && activeView === 'recent')}`}
          >
            <span>Recent</span>
            {renderActiveBar(inCatalog && activeView === 'recent')}
          </button>

          {/* Misc. Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setMiscOpen((open) => !open)}
              aria-haspopup="menu"
              aria-expanded={miscOpen}
              className={`inline-flex items-center gap-1 ${navLinkClass(inMisc)}`}
            >
              <span>Misc.</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${miscOpen ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
              {renderActiveBar(inMisc)}
            </button>

            <AnimatePresence>
              {miscOpen && (
                <motion.div
                  role="menu"
                  aria-label="Miscellaneous tools"
                  initial={{ opacity: 0, y: 6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.97 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute right-0 sm:left-0 mt-2.5 w-64 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 accent-border-panel shadow-xl py-1.5 z-50 origin-top-right sm:origin-top-left"
                >
                  <div className="lg:hidden border-b border-slate-200 dark:border-slate-800 pb-1 mb-1">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setMiscOpen(false);
                        onSelectApps?.();
                      }}
                      className={`sm:hidden w-full px-3.5 py-2 flex items-center gap-3 text-left text-sm transition-colors cursor-pointer ${
                        inApps
                          ? 'accent-soft-box font-semibold'
                          : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Smartphone className="w-4 h-4 shrink-0 text-cyan-500" aria-hidden="true" />
                      <span>Apps ({totalApps})</span>
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setMiscOpen(false);
                        onSelectView('favorites');
                      }}
                      className={`md:hidden w-full px-3.5 py-2 flex items-center gap-3 text-left text-sm transition-colors cursor-pointer ${
                        inCatalog && activeView === 'favorites'
                          ? 'accent-soft-box font-semibold'
                          : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Star className="w-4 h-4 shrink-0 text-amber-500" aria-hidden="true" />
                      <span>Favorites ({favoritesCount})</span>
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setMiscOpen(false);
                        onSelectView('recent');
                      }}
                      className={`w-full px-3.5 py-2 flex items-center gap-3 text-left text-sm transition-colors cursor-pointer ${
                        inCatalog && activeView === 'recent'
                          ? 'accent-soft-box font-semibold'
                          : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <History className="w-4 h-4 shrink-0 accent-fg" aria-hidden="true" />
                      <span>Recently Played</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMiscOpen(false);
                      onSelectProxy();
                    }}
                    className={`w-full px-3.5 py-2.5 flex items-center gap-3 text-left text-sm transition-colors cursor-pointer ${
                      currentScreen === 'proxy' && !activeGameId
                        ? 'accent-soft-box font-semibold'
                        : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Globe className="w-4 h-4 shrink-0 accent-fg" aria-hidden="true" />
                    <div>
                      <div>Web Proxy</div>
                      <div className="text-[11px] font-normal text-slate-500 dark:text-slate-400">
                        Reader &amp; Live Viewport
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMiscOpen(false);
                      onSelectEmulator?.();
                    }}
                    className={`w-full px-3.5 py-2.5 flex items-center gap-3 text-left text-sm transition-colors cursor-pointer ${
                      currentScreen === 'emulator' && !activeGameId
                        ? 'accent-soft-box font-semibold'
                        : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Disc3 className="w-4 h-4 shrink-0 text-emerald-500 dark:text-emerald-400" aria-hidden="true" />
                    <div>
                      <div>Console Emulator</div>
                      <div className="text-[11px] font-normal text-slate-500 dark:text-slate-400">
                        Xbox, PlayStation, Nintendo &amp; Sega
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMiscOpen(false);
                      onSelectMiscTools('music');
                    }}
                    className="w-full px-3.5 py-2.5 flex items-center gap-3 text-left text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    <Music2 className="w-4 h-4 shrink-0 text-violet-500 dark:text-violet-400" aria-hidden="true" />
                    <div>
                      <div>Music Player</div>
                      <div className="text-[11px] font-normal text-slate-500 dark:text-slate-400">
                        Audio Files, Spotify &amp; YouTube
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMiscOpen(false);
                      onSelectMiscTools('ai');
                    }}
                    className="w-full px-3.5 py-2.5 flex items-center gap-3 text-left text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4 shrink-0 text-fuchsia-500 dark:text-fuchsia-400" aria-hidden="true" />
                    <div>
                      <div>AI Guide</div>
                      <div className="text-[11px] font-normal text-slate-500 dark:text-slate-400">
                        Site Help · Pick Your Style
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMiscOpen(false);
                      onSelectMiscTools('request');
                    }}
                    className="w-full px-3.5 py-2.5 flex items-center gap-3 text-left text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    <PlusCircle className="w-4 h-4 shrink-0 text-emerald-500 dark:text-emerald-400" aria-hidden="true" />
                    <div>
                      <div>Request a Game</div>
                      <div className="text-[11px] font-normal text-slate-500 dark:text-slate-400">
                        Suggest New Titles
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMiscOpen(false);
                      onSelectMiscTools('news');
                    }}
                    className="w-full px-3.5 py-2.5 flex items-center gap-3 text-left text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    <Newspaper className="w-4 h-4 shrink-0 text-amber-500 dark:text-amber-400" aria-hidden="true" />
                    <div>
                      <div>News &amp; Updates</div>
                      <div className="text-[11px] font-normal text-slate-500 dark:text-slate-400">
                        Latest Features &amp; Releases
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMiscOpen(false);
                      onSelectMiscTools('tools');
                    }}
                    className={`w-full px-3.5 py-2.5 flex items-center gap-3 text-left text-sm transition-colors cursor-pointer ${
                      currentScreen === 'misc-tools' && !activeGameId
                        ? 'accent-soft-box font-semibold'
                        : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <SlidersHorizontal
                      className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                      aria-hidden="true"
                    />
                    <div>
                      <div>Arcade Utilities</div>
                      <div className="text-[11px] font-normal text-slate-500 dark:text-slate-400">
                        Tab Cloak &amp; Quick Launch
                      </div>
                    </div>
                  </button>

                  {!isDesktopMode && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setMiscOpen(false);
                        onOpenDesktopApp?.();
                      }}
                      className="w-full px-3.5 py-2.5 flex items-center gap-3 text-left text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer border-t border-slate-100 dark:border-slate-800 mt-1"
                    >
                      <MonitorDown className="w-4 h-4 shrink-0 text-sky-500" aria-hidden="true" />
                      <div>
                        <div>Get Desktop App</div>
                        <div className="text-[11px] font-normal text-slate-500 dark:text-slate-400">
                          Win, Chromebook &amp; Linux (No Decoy)
                        </div>
                      </div>
                    </button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </nav>

        {/* Zone 3: Quick Search Bar + Mobile Search Toggle + Settings */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={() => setMobileSearchOpen((open) => !open)}
            aria-label={mobileSearchOpen ? 'Close search bar' : 'Search games'}
            aria-expanded={mobileSearchOpen}
            className="sm:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer transition-colors"
          >
            {mobileSearchOpen ? <X className="w-4 h-4" aria-hidden="true" /> : <Search className="w-4 h-4" aria-hidden="true" />}
          </motion.button>

          <div className="relative hidden sm:block w-40 lg:w-52 lg:focus-within:w-64 transition-[width] duration-200 ease-out">
            <Search
              className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              ref={desktopInputRef}
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              onKeyDown={handleSearchKeyDown}
              placeholder="Search games... (/)"
              aria-label="Quick search games"
              className="w-full pl-8 pr-7 py-1.5 min-h-[38px] text-xs sm:text-sm rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear quick search"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          {!isDesktopMode && (
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => {
                setMiscOpen(false);
                onOpenDesktopApp?.();
              }}
              title="Download Recess Arcade Desktop App (No University Decoy)"
              aria-label="Download Desktop App"
              className="hidden xl:inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] text-xs font-semibold rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-800 hover:bg-slate-200/70 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              <MonitorDown className="w-3.5 h-3.5 accent-fg shrink-0" aria-hidden="true" />
              <span>Desktop App</span>
            </motion.button>
          )}

          {isSiteOwner && onOpenAdminPanel && (
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => {
                setMiscOpen(false);
                onOpenAdminPanel();
              }}
              aria-label="Open Owner Admin Panel"
              title="Open Owner Admin Panel"
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] text-xs sm:text-sm font-bold rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 whitespace-nowrap shrink-0 cursor-pointer transition-colors shadow-xs"
            >
              <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Admin</span>
            </motion.button>
          )}

          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={() => {
              setMiscOpen(false);
              onOpenAccount?.();
            }}
            aria-label="Recess Arcade Account"
            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] text-xs sm:text-sm font-semibold rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-800 hover:bg-slate-200/70 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            {userProfile ? (
              <span
                className={`w-4 h-4 rounded-md bg-gradient-to-br ${
                  (AVATAR_PRESETS.find((a) => a.id === userProfile.avatarId) || AVATAR_PRESETS[0]).bg
                } inline-flex items-center justify-center text-white shrink-0`}
                aria-hidden="true"
              >
                {isSiteOwner ? <Crown className="w-2.5 h-2.5" /> : <Gamepad2 className="w-2.5 h-2.5" />}
              </span>
            ) : (
              <UserCircle2 className="w-4 h-4 shrink-0 text-slate-600 dark:text-slate-300" aria-hidden="true" />
            )}
            <span className="hidden md:inline max-w-[115px] truncate">
              {userProfile?.username || (authUser ? 'Finish Setup' : 'Account')}
            </span>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={() => {
              setMiscOpen(false);
              onOpenSettings();
            }}
            className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 min-h-[38px] text-xs sm:text-sm font-semibold rounded-lg accent-solid-btn whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500"
          >
            <Settings2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Settings</span>
          </motion.button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {mobileSearchOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="sm:hidden overflow-hidden border-t border-slate-200 dark:border-slate-800 px-4 py-2.5 bg-white/95 dark:bg-slate-950/95"
          >
            <div className="relative">
              <Search
                className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                ref={mobileInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                onKeyDown={handleSearchKeyDown}
                placeholder="Search all games..."
                aria-label="Search games on mobile"
                className="w-full pl-9 pr-8 py-2 min-h-[40px] text-sm rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear mobile search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
