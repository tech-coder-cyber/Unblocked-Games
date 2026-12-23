import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronDown,
  Crown,
  Gamepad2,
  History,
  MonitorDown,
  Music2,
  Newspaper,
  PlusCircle,
  Search,
  Settings2,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Star,
  UserCircle2,
  X,
} from 'lucide-react';
import AnimatedRecessLogo from './AnimatedRecessLogo.jsx';
import { AVATAR_PRESETS } from '../utils/firebase.js';

export default function Header({
  currentScreen,
  activeGameId,
  activeView,
  searchQuery,
  isDesktopMode = false,
  userProfile = null,
  authUser = null,
  isSiteOwner = false,
  totalApps = 0,
  favoritesCount = 0,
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
  const [moreOpen, setMoreOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const dropdownRef = useRef(null);
  const desktopInputRef = useRef(null);
  const mobileInputRef = useRef(null);

  const inCatalog = currentScreen === 'catalog' && !activeGameId;
  const inApps = currentScreen === 'apps' && !activeGameId;
  const inEmulator = currentScreen === 'emulator' && !activeGameId;
  const inProxy = currentScreen === 'proxy' && !activeGameId;
  const inMore =
    !activeGameId &&
    (currentScreen === 'misc-tools' ||
      (inCatalog && (activeView === 'favorites' || activeView === 'recent')));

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
    if (!moreOpen) return undefined;

    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setMoreOpen(false);
      }
    }

    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        setMoreOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [moreOpen]);

  const navLinkClass = (isActive) =>
    `relative text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 py-2 cursor-pointer ${
      isActive
        ? 'accent-nav-active font-semibold'
        : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
    }`;

  const renderActiveBar = (isActive) =>
    isActive ? (
      <motion.span
        layoutId="header-nav-indicator"
        transition={{ type: 'spring', stiffness: 460, damping: 36 }}
        className="absolute inset-x-0 -bottom-[1px] h-[2px] rounded-full accent-nav-bar"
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
    <header className="cinema-header sticky top-0 z-30 w-full bg-white/86 dark:bg-slate-950/84 border-b border-slate-200/80 dark:border-white/8 transition-colors duration-150">
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 h-14 sm:h-[60px] flex items-center justify-between gap-3 lg:gap-8">
        {/* Zone 1: Brand Lockup */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          onClick={() => {
            setMoreOpen(false);
            onSelectLanding();
          }}
          className="inline-flex items-center gap-2.5 font-display text-base sm:text-lg font-bold tracking-tight text-slate-950 dark:text-white whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-500 rounded-lg"
        >
          <AnimatedRecessLogo
            sizeClass="w-7 h-7 sm:w-8 sm:h-8"
            radiusClass="rounded-lg"
            innerRadiusClass="rounded-[6px]"
            iconClass="w-4 h-4"
            alt="Recess Arcade emblem"
          />
          <span>Recess Arcade</span>
        </motion.button>

        {/* Zone 2: Concise Primary Navigation (5 items max) */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-5 lg:gap-6">
          <button
            type="button"
            onClick={() => {
              setMoreOpen(false);
              onSelectAllGames();
            }}
            className={navLinkClass(inCatalog && activeView === 'catalog')}
          >
            <span>Games</span>
            {renderActiveBar(inCatalog && activeView === 'catalog')}
          </button>

          <button
            type="button"
            onClick={() => {
              setMoreOpen(false);
              onSelectApps?.();
            }}
            className={navLinkClass(inApps)}
          >
            <span>Apps</span>
            {renderActiveBar(inApps)}
          </button>

          <button
            type="button"
            onClick={() => {
              setMoreOpen(false);
              onSelectEmulator?.();
            }}
            className={navLinkClass(inEmulator)}
          >
            <span>Emulator</span>
            {renderActiveBar(inEmulator)}
          </button>

          <button
            type="button"
            onClick={() => {
              setMoreOpen(false);
              onSelectProxy();
            }}
            className={navLinkClass(inProxy)}
          >
            <span>Proxy</span>
            {renderActiveBar(inProxy)}
          </button>

          {/* More Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setMoreOpen((open) => !open)}
              aria-haspopup="menu"
              aria-expanded={moreOpen}
              className={`inline-flex items-center gap-1 ${navLinkClass(inMore)}`}
            >
              <span>More</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${moreOpen ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
              {renderActiveBar(inMore)}
            </button>

            <AnimatePresence>
              {moreOpen && (
                <motion.div
                  role="menu"
                  aria-label="More destinations and tools"
                  initial={{ opacity: 0, y: 6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.98 }}
                  transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute left-0 mt-3 w-64 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 shadow-xl py-1.5 z-50 origin-top-left"
                >
                  <div className="pb-1 mb-1 border-b border-slate-100 dark:border-white/8">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setMoreOpen(false);
                        onSelectView('favorites');
                      }}
                      className={`w-full px-3.5 py-2 flex items-center justify-between gap-3 text-left text-sm transition-colors cursor-pointer ${
                        inCatalog && activeView === 'favorites'
                          ? 'accent-soft-box font-semibold'
                          : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/80'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2.5">
                        <Star className="w-4 h-4 shrink-0 text-amber-500" aria-hidden="true" />
                        <span>Favorites</span>
                      </span>
                      <span className="text-xs tabular-nums text-slate-400">{favoritesCount}</span>
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setMoreOpen(false);
                        onSelectView('recent');
                      }}
                      className={`w-full px-3.5 py-2 flex items-center gap-2.5 text-left text-sm transition-colors cursor-pointer ${
                        inCatalog && activeView === 'recent'
                          ? 'accent-soft-box font-semibold'
                          : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/80'
                      }`}
                    >
                      <History className="w-4 h-4 shrink-0 accent-fg" aria-hidden="true" />
                      <span>Recently Played</span>
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setMoreOpen(false);
                        onSelectApps?.();
                      }}
                      className="sm:hidden w-full px-3.5 py-2 flex items-center justify-between gap-2.5 text-left text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/80 cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-2.5">
                        <Smartphone className="w-4 h-4 shrink-0 text-cyan-500" aria-hidden="true" />
                        <span>Apps</span>
                      </span>
                      <span className="text-xs tabular-nums text-slate-400">{totalApps}</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMoreOpen(false);
                      onSelectMiscTools('music');
                    }}
                    className="w-full px-3.5 py-2 flex items-center gap-2.5 text-left text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors cursor-pointer"
                  >
                    <Music2 className="w-4 h-4 shrink-0 text-violet-500 dark:text-violet-400" aria-hidden="true" />
                    <span>Music Player</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMoreOpen(false);
                      onSelectMiscTools('ai');
                    }}
                    className="w-full px-3.5 py-2 flex items-center gap-2.5 text-left text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4 shrink-0 text-fuchsia-500 dark:text-fuchsia-400" aria-hidden="true" />
                    <span>AI Guide</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMoreOpen(false);
                      onSelectMiscTools('request');
                    }}
                    className="w-full px-3.5 py-2 flex items-center gap-2.5 text-left text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors cursor-pointer"
                  >
                    <PlusCircle className="w-4 h-4 shrink-0 text-emerald-500 dark:text-emerald-400" aria-hidden="true" />
                    <span>Request a Game</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMoreOpen(false);
                      onSelectMiscTools('news');
                    }}
                    className="w-full px-3.5 py-2 flex items-center gap-2.5 text-left text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors cursor-pointer"
                  >
                    <Newspaper className="w-4 h-4 shrink-0 text-amber-500 dark:text-amber-400" aria-hidden="true" />
                    <span>News &amp; Updates</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMoreOpen(false);
                      onSelectMiscTools('tools');
                    }}
                    className="w-full px-3.5 py-2 flex items-center gap-2.5 text-left text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors cursor-pointer"
                  >
                    <SlidersHorizontal className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                    <span>Tab Cloak &amp; Utilities</span>
                  </button>

                  {!isDesktopMode && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setMoreOpen(false);
                        onOpenDesktopApp?.();
                      }}
                      className="w-full px-3.5 py-2 flex items-center gap-2.5 text-left text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors cursor-pointer border-t border-slate-100 dark:border-white/8 mt-1"
                    >
                      <MonitorDown className="w-4 h-4 shrink-0 text-sky-500" aria-hidden="true" />
                      <span>Get Desktop App</span>
                    </button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </nav>

        {/* Zone 3: Compact Search + Account + Settings */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={() => setMobileSearchOpen((open) => !open)}
            aria-label={mobileSearchOpen ? 'Close search bar' : 'Search games'}
            aria-expanded={mobileSearchOpen}
            className="sm:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/80 cursor-pointer transition-colors"
          >
            {mobileSearchOpen ? <X className="w-4 h-4" aria-hidden="true" /> : <Search className="w-4 h-4" aria-hidden="true" />}
          </motion.button>

          <div className="relative hidden sm:block w-44 lg:w-56 lg:focus-within:w-64 transition-[width] duration-200 ease-out">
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
              placeholder="Search... (/)"
              aria-label="Quick search games"
              className="w-full pl-8 pr-7 py-1.5 min-h-[36px] text-xs sm:text-sm rounded-lg bg-slate-100/90 dark:bg-slate-900/90 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/60 transition-colors"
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

          {isSiteOwner && onOpenAdminPanel && (
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => {
                setMoreOpen(false);
                onOpenAdminPanel();
              }}
              aria-label="Open Owner Admin Panel"
              title="Open Owner Admin Panel"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] text-xs font-bold rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden lg:inline">Admin</span>
            </motion.button>
          )}

          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              setMoreOpen(false);
              onOpenAccount?.();
            }}
            aria-label={userProfile?.username || 'Recess Arcade Account'}
            title={userProfile?.username || (authUser ? 'Finish account setup' : 'Account')}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] text-xs font-semibold rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/80 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            {userProfile ? (
              <span
                className={`w-5 h-5 rounded-md bg-gradient-to-br ${
                  (AVATAR_PRESETS.find((a) => a.id === userProfile.avatarId) || AVATAR_PRESETS[0]).bg
                } inline-flex items-center justify-center text-white shrink-0`}
                aria-hidden="true"
              >
                {isSiteOwner ? <Crown className="w-3 h-3" /> : <Gamepad2 className="w-3 h-3" />}
              </span>
            ) : (
              <UserCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
            <span className="hidden xl:inline max-w-[100px] truncate">
              {userProfile?.username || (authUser ? 'Setup' : 'Account')}
            </span>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              setMoreOpen(false);
              onOpenSettings();
            }}
            aria-label="Settings"
            title="Settings & Themes"
            className="inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 min-h-[36px] text-xs font-semibold rounded-lg accent-solid-btn whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500"
          >
            <Settings2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="hidden lg:inline">Settings</span>
          </motion.button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {mobileSearchOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="sm:hidden overflow-hidden border-t border-slate-200 dark:border-white/8 px-3.5 py-2.5 bg-white/95 dark:bg-slate-950/95"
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
                placeholder="Search games & apps..."
                aria-label="Search games on mobile"
                className="w-full pl-9 pr-8 py-2 min-h-[40px] text-sm rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/60"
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
