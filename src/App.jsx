import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { ArrowUp } from 'lucide-react';
import Header from './components/Header.jsx';
import HomeLanding from './components/HomeLanding.jsx';
import HeroSpotlight from './components/HeroSpotlight.jsx';
import GameGrid from './components/GameGrid.jsx';
import GamePlayer from './components/GamePlayer.jsx';
import DownloadsView from './components/DownloadsView.jsx';
import WebProxyView from './components/WebProxyView.jsx';
import MiscToolsView from './components/MiscToolsView.jsx';
import SettingsModal from './components/SettingsModal.jsx';
import {
  applyTabCloak,
  applyTheme,
  applyUserPrefs,
  clearAllSiteData,
  getFavorites,
  getInitialCloak,
  getInitialTheme,
  getRecentGames,
  getUserPrefs,
  normalizePanicUrl,
  recordRecentGame,
  saveFavorites,
  saveUserPrefs,
  importAllSiteData,
} from './utils/storage.js';
import { matchesGameSearch } from './utils/search.js';

const SPOTLIGHT_PREFERRED_IDS = ['infinite-craft', 'super-mario-64', 'gta-3', 'drift-boss'];

export default function App() {
  const [games, setGames] = useState([]);
  const [downloads, setDownloads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [theme, setTheme] = useState(() => getInitialTheme());
  const [tabCloak, setTabCloak] = useState(() => getInitialCloak());
  const [prefs, setPrefs] = useState(() => getUserPrefs());
  const [favorites, setFavorites] = useState(() => getFavorites());
  const [recentList, setRecentList] = useState(() => getRecentGames());

  const [currentScreen, setCurrentScreen] = useState(() => prefs.startScreen); // 'home' | 'catalog' | 'downloads' | 'proxy' | 'misc-tools'
  const [activeGameId, setActiveGameId] = useState(null);
  const [selectedDownloadId, setSelectedDownloadId] = useState(null);
  const [activeView, setActiveView] = useState('catalog'); // 'catalog' | 'favorites' | 'recent'
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [reloadSignal, setReloadSignal] = useState(0);
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    applyTabCloak(tabCloak);
  }, [tabCloak]);

  useEffect(() => {
    applyUserPrefs(prefs);
  }, [prefs]);

  useEffect(() => {
    const onScroll = () => {
      setShowScrollTop(window.scrollY > 480);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Global Panic Key shortcut (Shift + P outside text inputs)
  useEffect(() => {
    if (!prefs.panicEnabled) return undefined;

    function handlePanicKey(e) {
      if (!e.shiftKey || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key !== 'P' && e.key !== 'p') return;
      const target = e.target;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) {
        return;
      }
      e.preventDefault();
      window.location.replace(normalizePanicUrl(prefs.panicUrl));
    }

    window.addEventListener('keydown', handlePanicKey);
    return () => window.removeEventListener('keydown', handlePanicKey);
  }, [prefs.panicEnabled, prefs.panicUrl]);

  useEffect(() => {
    let cancelled = false;

    async function fetchCatalog() {
      try {
        setLoading(true);
        setLoadError('');
        const [gamesRes, downloadsRes] = await Promise.all([
          fetch('./data/games.json', { cache: 'no-store' }),
          fetch('./data/downloads.json', { cache: 'no-store' }).catch(() => null),
        ]);

        if (!gamesRes.ok) {
          throw new Error(`Failed to load catalog (${gamesRes.status})`);
        }

        const data = await gamesRes.json();
        const downloadsData =
          downloadsRes && downloadsRes.ok ? await downloadsRes.json().catch(() => ({})) : {};

        if (!cancelled) {
          setGames(Array.isArray(data.games) ? data.games : []);
          setDownloads(Array.isArray(downloadsData.downloads) ? downloadsData.downloads : []);
        }
      } catch (err) {
        if (!cancelled) {
          setLoadError(err?.message || 'Unable to load games.json');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchCatalog();
    return () => {
      cancelled = true;
    };
  }, []);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(games.map((g) => g.category).filter(Boolean))).sort((a, b) =>
      a.localeCompare(b)
    );
    return ['All', ...unique];
  }, [games]);

  // Ensure stale or removed categories reset automatically to All
  useEffect(() => {
    if (activeCategory !== 'All' && categories.length > 1 && !categories.includes(activeCategory)) {
      setActiveCategory('All');
    }
  }, [categories, activeCategory]);

  const featuredGame = useMemo(() => {
    return games.find((g) => g.featured) || games[0] || null;
  }, [games]);

  const spotlightGames = useMemo(() => {
    if (!games.length) return [];
    const picks = [];
    const seen = new Set();

    const add = (game) => {
      if (game && !seen.has(game.id)) {
        seen.add(game.id);
        picks.push(game);
      }
    };

    add(featuredGame);
    for (const id of SPOTLIGHT_PREFERRED_IDS) {
      if (picks.length >= 5) break;
      add(games.find((g) => g.id === id));
    }
    for (const game of games) {
      if (picks.length >= 5) break;
      if (game.thumbnail) add(game);
    }

    return picks;
  }, [games, featuredGame]);

  const recentIds = useMemo(() => recentList.map((r) => r.id), [recentList]);

  const recentGames = useMemo(() => {
    const map = new Map(games.map((g) => [g.id, g]));
    return recentList.map((entry) => map.get(entry.id)).filter(Boolean);
  }, [games, recentList]);

  const totalGamesCount = useMemo(
    () =>
      games.reduce(
        (sum, game) => sum + (Array.isArray(game.versions) && game.versions.length > 0 ? game.versions.length : 1),
        0
      ),
    [games]
  );

  const filteredGames = useMemo(() => {
    let list = [...games];

    if (activeView === 'favorites') {
      list = list.filter((g) => favorites.includes(g.id));
    } else if (activeView === 'recent') {
      const recentSet = new Set(recentIds);
      list = list.filter((g) => recentSet.has(g.id));
    }

    if (activeCategory !== 'All') {
      list = list.filter((g) => g.category === activeCategory);
    }

    if (searchQuery.trim()) {
      list = list.filter((g) => matchesGameSearch(g, searchQuery));
    }

    list.sort((a, b) => a.title.localeCompare(b.title));
    return list;
  }, [games, activeView, activeCategory, searchQuery, favorites, recentIds]);

  const filteredDownloads = useMemo(() => {
    let list = [...downloads];
    if (activeView !== 'catalog') {
      return [];
    }
    if (activeCategory !== 'All') {
      list = list.filter((d) => d.category === activeCategory);
    }
    if (searchQuery.trim()) {
      list = list.filter((d) => matchesGameSearch(d, searchQuery));
    }
    list.sort((a, b) => a.title.localeCompare(b.title));
    return list;
  }, [downloads, activeView, activeCategory, searchQuery]);

  const activeGame = useMemo(
    () => games.find((g) => g.id === activeGameId) || null,
    [games, activeGameId]
  );

  const handleUpdatePrefs = (patch) => {
    setPrefs((prev) => saveUserPrefs({ ...prev, ...patch }));
  };

  const handlePlayGame = (game) => {
    setCurrentScreen('catalog');
    setActiveGameId(game.id);
    setRecentList(recordRecentGame(game.id));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleFavorite = (gameId) => {
    setFavorites((prev) => {
      const next = prev.includes(gameId)
        ? prev.filter((id) => id !== gameId)
        : [...prev, gameId];
      saveFavorites(next);
      return next;
    });
  };

  const handleSelectLanding = () => {
    setActiveGameId(null);
    setCurrentScreen('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectAllGames = () => {
    setActiveGameId(null);
    setCurrentScreen('catalog');
    setActiveView('catalog');
    setActiveCategory('All');
    setSearchQuery('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectDownloads = (downloadId = null) => {
    setActiveGameId(null);
    if (typeof downloadId === 'string' && downloadId) {
      setSelectedDownloadId(downloadId);
    }
    setCurrentScreen('downloads');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectView = (view) => {
    setActiveGameId(null);
    setCurrentScreen('catalog');
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectProxy = () => {
    setActiveGameId(null);
    setCurrentScreen('proxy');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectMiscTools = () => {
    setActiveGameId(null);
    setCurrentScreen('misc-tools');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleHeaderSearchChange = (value) => {
    setSearchQuery(value);
    if (value.trim()) {
      setActiveGameId(null);
      setCurrentScreen('catalog');
      setActiveView('catalog');
    }
  };

  const handleResetFilters = () => {
    setActiveView('catalog');
    setActiveCategory('All');
    setSearchQuery('');
  };

  const handleImportSiteData = (raw) => {
    const restored = importAllSiteData(raw);
    setTheme(restored.theme);
    setTabCloak(restored.tabCloak);
    setPrefs(restored.prefs);
    setFavorites(restored.favorites);
    setRecentList(restored.recent);
    setReloadSignal((s) => s + 1);
  };

  const handleClearSiteData = () => {
    const { theme: resetTheme, prefs: resetPrefs } = clearAllSiteData();
    setTheme(resetTheme);
    setPrefs(resetPrefs);
    setTabCloak('default');
    setFavorites([]);
    setRecentList([]);
    setReloadSignal((s) => s + 1);
  };

  const scrollToCatalog = () => {
    const el = document.getElementById('game-catalog');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const viewTransitionKey = loading
    ? 'loading'
    : loadError
      ? 'error'
      : activeGame
        ? `player-${activeGame.id}`
        : currentScreen;

  return (
    <MotionConfig reducedMotion={prefs.reducedMotion ? 'always' : 'user'}>
      <div
        id="top"
        className="app-canvas min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200"
      >
        <Header
          currentScreen={currentScreen}
          activeGameId={activeGameId}
          activeView={activeView}
          searchQuery={searchQuery}
          showTopStrip={prefs.showTopStrip}
          totalGames={totalGamesCount}
          totalDownloads={downloads.length}
          totalCategories={Math.max(0, categories.length - 1)}
          favoritesCount={favorites.length}
          onSearchChange={handleHeaderSearchChange}
          onSelectLanding={handleSelectLanding}
          onSelectAllGames={handleSelectAllGames}
          onSelectDownloads={() => handleSelectDownloads()}
          onSelectView={handleSelectView}
          onSelectProxy={handleSelectProxy}
          onSelectMiscTools={handleSelectMiscTools}
          onOpenSettings={() => setSettingsOpen(true)}
        />

        <main className="flex-1">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={viewTransitionKey}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            >
              {loading ? (
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
                  <div
                    className="w-7 h-7 mx-auto mb-3 rounded-full border-2 border-slate-300 dark:border-slate-700 border-t-cyan-500 animate-spin"
                    aria-hidden="true"
                  />
                  <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
                    Loading game catalog...
                  </p>
                </div>
              ) : loadError ? (
                <div className="max-w-xl mx-auto px-4 py-20 text-center">
                  <h1 className="font-display text-xl font-bold text-slate-900 dark:text-slate-50">
                    Unable to load games catalog
                  </h1>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{loadError}</p>
                  <button
                    type="button"
                    onClick={() => window.location.reload()}
                    className="mt-4 px-4 py-2 rounded-lg accent-solid-btn text-sm font-bold cursor-pointer"
                  >
                    Retry
                  </button>
                </div>
              ) : activeGame ? (
                <GamePlayer
                  game={activeGame}
                  allGames={games}
                  theme={theme}
                  stageResolution={prefs.stageResolution}
                  isFavorite={favorites.includes(activeGame.id)}
                  reloadSignal={reloadSignal}
                  onBack={() => setActiveGameId(null)}
                  onSelectGame={handlePlayGame}
                  onToggleFavorite={handleToggleFavorite}
                  onChangeStageResolution={(stageResolution) => handleUpdatePrefs({ stageResolution })}
                />
              ) : currentScreen === 'home' ? (
                <HomeLanding
                  games={games}
                  downloads={downloads}
                  recentGames={recentGames}
                  showTopStrip={prefs.showTopStrip}
                  reducedMotion={prefs.reducedMotion}
                  visualQuality={prefs.visualQuality}
                  onEnterCatalog={handleSelectAllGames}
                  onEnterDownloads={handleSelectDownloads}
                  onPlayGame={handlePlayGame}
                />
              ) : currentScreen === 'downloads' ? (
                <DownloadsView
                  downloads={downloads}
                  selectedDownloadId={selectedDownloadId}
                  onSelectDownload={setSelectedDownloadId}
                  visualQuality={prefs.visualQuality}
                  spotlightGlow={prefs.spotlightGlow}
                  onBackToCatalog={handleSelectAllGames}
                />
              ) : currentScreen === 'proxy' ? (
                <WebProxyView onBackToCatalog={handleSelectAllGames} />
              ) : currentScreen === 'misc-tools' ? (
                <MiscToolsView
                  games={games}
                  tabCloak={tabCloak}
                  onChangeCloak={setTabCloak}
                  onPlayGame={handlePlayGame}
                  onBackToCatalog={handleSelectAllGames}
                />
              ) : (
                <div className="pb-12">
                  {activeView === 'catalog' && activeCategory === 'All' && !searchQuery && (
                    <HeroSpotlight
                      featuredGame={featuredGame}
                      spotlightGames={spotlightGames}
                      visualQuality={prefs.visualQuality}
                      spotlightGlow={prefs.spotlightGlow}
                      downloadsCount={downloads.length}
                      onPlayGame={handlePlayGame}
                      onBrowseAll={scrollToCatalog}
                      onOpenDownloads={() => handleSelectDownloads()}
                    />
                  )}
                  <GameGrid
                    games={filteredGames}
                    downloads={filteredDownloads}
                    categories={categories}
                    activeCategory={activeCategory}
                    activeView={activeView}
                    gridDensity={prefs.gridDensity}
                    showDescriptions={prefs.showDescriptions}
                    searchQuery={searchQuery}
                    favorites={favorites}
                    recentIds={recentIds}
                    onSelectCategory={setActiveCategory}
                    onSelectView={setActiveView}
                    onChangeDensity={(density) => handleUpdatePrefs({ gridDensity: density })}
                    onResetFilters={handleResetFilters}
                    onPlayGame={handlePlayGame}
                    onToggleFavorite={handleToggleFavorite}
                    onOpenDownloads={handleSelectDownloads}
                  />
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        <AnimatePresence>
          {showScrollTop && (currentScreen === 'catalog' || currentScreen === 'downloads') && !activeGame && (
            <motion.button
              key="scroll-to-top"
              type="button"
              initial={{ opacity: 0, scale: 0.9, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 12 }}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.94 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              aria-label="Scroll back to top"
              title="Back to top"
              className="fixed bottom-5 right-5 z-30 w-11 h-11 rounded-full bg-white/95 dark:bg-slate-900/95 cinema-header border border-slate-200 dark:border-slate-700/90 text-slate-700 dark:text-slate-100 shadow-lg hover:border-cyan-500/60 dark:hover:border-cyan-400/60 flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500"
            >
              <ArrowUp className="w-4 h-4" aria-hidden="true" />
            </motion.button>
          )}
        </AnimatePresence>

        <SettingsModal
          isOpen={settingsOpen}
          theme={theme}
          prefs={prefs}
          tabCloak={tabCloak}
          onChangeTheme={setTheme}
          onUpdatePrefs={handleUpdatePrefs}
          onChangeCloak={setTabCloak}
          onImportSiteData={handleImportSiteData}
          onClearSiteData={handleClearSiteData}
          onClose={() => setSettingsOpen(false)}
        />
      </div>
    </MotionConfig>
  );
}
