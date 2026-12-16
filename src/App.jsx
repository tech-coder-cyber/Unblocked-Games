import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { ArrowUp, Music2, Pause, Play, X } from 'lucide-react';
import Header from './components/Header.jsx';
import HomeLanding from './components/HomeLanding.jsx';
import HeroSpotlight from './components/HeroSpotlight.jsx';
import GameGrid from './components/GameGrid.jsx';
import GamePlayer from './components/GamePlayer.jsx';
import DownloadsView from './components/DownloadsView.jsx';
import WebProxyView from './components/WebProxyView.jsx';
import MiscToolsView from './components/MiscToolsView.jsx';
import SettingsModal from './components/SettingsModal.jsx';
import LegalModal from './components/LegalModal.jsx';
import DesktopAppModal from './components/DesktopAppModal.jsx';
import AccountModal from './components/AccountModal.jsx';
import Footer from './components/Footer.jsx';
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
  resetSettingsToDefault,
  saveFavorites,
  saveUserPrefs,
  importAllSiteData,
} from './utils/storage.js';
import {
  LEGAL_VERSION,
  acceptLegalTerms,
  getLegalAcceptance,
  hasAcceptedLegal,
} from './utils/legal.js';
import { useDesktopInstall } from './utils/desktopApp.js';
import {
  createUserAccount,
  deleteUserAccount,
  fetchAllGameStats,
  fetchUserAccount,
  signInWithGoogle,
  signOutAccount,
  subscribeToAuth,
  updateUserAccount,
} from './utils/firebase.js';
import {
  getSavedMusicLinks,
  parseMusicSource,
  saveMusicLinks,
} from './utils/musicParser.js';
import { matchesGameSearch } from './utils/search.js';
import gamesCatalog from './catalog/gamesCatalog.js';
import downloadsCatalog from './catalog/downloadsCatalog.js';

const SPOTLIGHT_PREFERRED_IDS = ['infinite-craft', 'super-mario-64', 'gta-3', 'drift-boss'];
const BUNDLED_GAMES = Array.isArray(gamesCatalog?.games) ? gamesCatalog.games : [];
const BUNDLED_DOWNLOADS = Array.isArray(downloadsCatalog?.downloads) ? downloadsCatalog.downloads : [];

export default function App() {
  const [games] = useState(BUNDLED_GAMES);
  const [downloads] = useState(BUNDLED_DOWNLOADS);

  const [theme, setTheme] = useState(() => getInitialTheme());
  const [tabCloak, setTabCloak] = useState(() => getInitialCloak());
  const [prefs, setPrefs] = useState(() => getUserPrefs());
  const [favorites, setFavorites] = useState(() => getFavorites());
  const [recentList, setRecentList] = useState(() => getRecentGames());

  const [currentScreen, setCurrentScreen] = useState(() => prefs.startScreen); // 'home' | 'catalog' | 'downloads' | 'proxy' | 'misc-tools'
  const [miscTab, setMiscTab] = useState('music'); // 'music' | 'news' | 'tools'
  const [activeGameId, setActiveGameId] = useState(null);
  const [selectedDownloadId, setSelectedDownloadId] = useState(null);
  const [activeView, setActiveView] = useState('catalog'); // 'catalog' | 'favorites' | 'recent'
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [desktopModalOpen, setDesktopModalOpen] = useState(false);
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [legalViewerTab, setLegalViewerTab] = useState(null); // 'terms' | 'privacy' | 'cookies' | 'community' | null
  const [legalAccepted, setLegalAccepted] = useState(() => hasAcceptedLegal());
  const [legalRecord, setLegalRecord] = useState(() => getLegalAcceptance());
  const [reloadSignal, setReloadSignal] = useState(0);
  const [showScrollTop, setShowScrollTop] = useState(false);

  const installState = useDesktopInstall();

  // Firebase Account & Cloud Sync state
  const [authReady, setAuthReady] = useState(false);
  const [authUser, setAuthUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [accountBusy, setAccountBusy] = useState(false);
  const [accountError, setAccountError] = useState('');
  const [gameStatsMap, setGameStatsMap] = useState({});

  // Persistent Music Player state
  const audioRef = useRef(null);
  const [musicTracks, setMusicTracks] = useState(() => getSavedMusicLinks());
  const [activeTrackId, setActiveTrackId] = useState(() => getSavedMusicLinks()[0]?.id || null);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [musicProgress, setMusicProgress] = useState(0);
  const [musicDuration, setMusicDuration] = useState(0);
  const [musicVolume, setMusicVolume] = useState(0.85);
  const [musicMuted, setMusicMuted] = useState(false);
  const [musicLoop, setMusicLoop] = useState(false);
  const [musicForceEmbed, setMusicForceEmbed] = useState(false);
  const [musicError, setMusicError] = useState('');

  const activeTrack = useMemo(
    () => musicTracks.find((t) => t.id === activeTrackId) || null,
    [musicTracks, activeTrackId]
  );

  useEffect(() => {
    saveMusicLinks(musicTracks);
  }, [musicTracks]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = musicMuted ? 0 : musicVolume;
  }, [musicVolume, musicMuted]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.loop = musicLoop;
  }, [musicLoop]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    setMusicError('');
    setMusicProgress(0);
    setMusicDuration(0);

    if (!activeTrack || activeTrack.type !== 'audio' || musicForceEmbed) {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
      setMusicPlaying(false);
      return;
    }

    audio.src = activeTrack.audioUrl;
    audio.load();
    audio
      .play()
      .then(() => setMusicPlaying(true))
      .catch(() => setMusicPlaying(false));
  }, [activeTrack, musicForceEmbed]);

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

  // Firebase Auth listener + initial profile fetch
  useEffect(() => {
    const unsubscribe = subscribeToAuth(async (user) => {
      setAuthUser(user);
      setAccountError('');
      if (!user) {
        setUserProfile(null);
        setAuthReady(true);
        return;
      }
      try {
        const profile = await fetchUserAccount(user.uid);
        setUserProfile(profile);
        if (profile) {
          if (Array.isArray(profile.favorites) && profile.favorites.length > 0) {
            setFavorites((prev) => {
              const merged = Array.from(new Set([...prev, ...profile.favorites])).slice(0, 100);
              saveFavorites(merged);
              return merged;
            });
          }
          if (profile.theme === 'light' || profile.theme === 'dark') {
            setTheme(profile.theme);
          }
          if (profile.accent) {
            setPrefs((prev) => saveUserPrefs({ ...prev, accent: profile.accent }));
          }
        }
      } catch (err) {
        setAccountError(err?.message || 'Unable to load account profile.');
      } finally {
        setAuthReady(true);
      }
    });
    return () => unsubscribe();
  }, []);

  // Load global community likes/dislikes/comments counts for catalog cards
  useEffect(() => {
    let active = true;
    fetchAllGameStats()
      .then((map) => {
        if (active && map) setGameStatsMap(map);
      })
      .catch(() => {
        // Logged via handleFirestoreError
      });
    return () => {
      active = false;
    };
  }, []);

  const handleGameStatsChange = (gameId, nextStats) => {
    if (!gameId || !nextStats) return;
    setGameStatsMap((prev) => ({
      ...prev,
      [gameId]: nextStats,
    }));
  };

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

  const handleSelectMiscTools = (tab = 'tools') => {
    setActiveGameId(null);
    if (tab === 'music' || tab === 'news' || tab === 'tools') {
      setMiscTab(tab);
    }
    setCurrentScreen('misc-tools');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddMusicFiles = (fileList) => {
    const files = Array.from(fileList || []).filter((f) => f && f.size > 0);
    if (!files.length) return;
    const added = files.map((file, idx) => ({
      id: `local-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 7)}`,
      type: 'audio',
      provider: 'Uploaded File',
      title: file.name.replace(/\.[^/.]+$/, '') || file.name,
      audioUrl: URL.createObjectURL(file),
      isLocalFile: true,
    }));
    setMusicTracks((prev) => [...prev, ...added]);
    setMusicForceEmbed(false);
    setActiveTrackId(added[0].id);
  };

  const handleAddMusicLink = (rawUrl, customTitle = '') => {
    try {
      const parsed = parseMusicSource(rawUrl, customTitle);
      setMusicError('');
      setMusicForceEmbed(false);
      setMusicTracks((prev) => {
        const filtered = prev.filter((t) => t.id !== parsed.id);
        return [parsed, ...filtered];
      });
      setActiveTrackId(parsed.id);
      return true;
    } catch (err) {
      setMusicError(err?.message || 'Unable to load music link.');
      return false;
    }
  };

  const handleRemoveTrack = (id) => {
    setMusicTracks((prev) => {
      const target = prev.find((t) => t.id === id);
      if (target?.isLocalFile && target.audioUrl) {
        URL.revokeObjectURL(target.audioUrl);
      }
      const next = prev.filter((t) => t.id !== id);
      if (activeTrackId === id) {
        setActiveTrackId(next[0]?.id || null);
      }
      return next;
    });
  };

  const handleClearTracks = () => {
    musicTracks.forEach((t) => {
      if (t.isLocalFile && t.audioUrl) URL.revokeObjectURL(t.audioUrl);
    });
    setMusicTracks([]);
    setActiveTrackId(null);
    setMusicError('');
  };

  const handleStepTrack = (delta) => {
    if (musicTracks.length < 2) return;
    const idx = musicTracks.findIndex((t) => t.id === activeTrackId);
    const nextIdx = (idx + delta + musicTracks.length) % musicTracks.length;
    setMusicForceEmbed(false);
    setActiveTrackId(musicTracks[nextIdx].id);
  };

  const handleToggleMusicPlay = () => {
    const audio = audioRef.current;
    if (!audio || !activeTrack || activeTrack.type !== 'audio' || musicForceEmbed) return;
    if (audio.paused) {
      audio.play().then(() => setMusicPlaying(true)).catch(() => {});
    } else {
      audio.pause();
      setMusicPlaying(false);
    }
  };

  const musicState = {
    tracks: musicTracks,
    activeTrack,
    isPlaying: musicPlaying,
    progress: musicProgress,
    duration: musicDuration,
    volume: musicVolume,
    muted: musicMuted,
    loop: musicLoop,
    forceEmbed: musicForceEmbed,
    error: musicError,
    onAddFiles: handleAddMusicFiles,
    onAddLink: handleAddMusicLink,
    onSelectTrack: (id) => {
      setMusicError('');
      setMusicForceEmbed(false);
      setActiveTrackId(id);
    },
    onRemoveTrack: handleRemoveTrack,
    onClearTracks: handleClearTracks,
    onTogglePlay: handleToggleMusicPlay,
    onSeek: (sec) => {
      if (audioRef.current) {
        audioRef.current.currentTime = sec;
        setMusicProgress(sec);
      }
    },
    onChangeVolume: (val) => {
      setMusicVolume(val);
      if (val > 0 && musicMuted) setMusicMuted(false);
    },
    onToggleMute: () => setMusicMuted((m) => !m),
    onToggleLoop: () => setMusicLoop((l) => !l),
    onPrevTrack: () => handleStepTrack(-1),
    onNextTrack: () => handleStepTrack(1),
    onToggleForceEmbed: () => {
      setMusicError('');
      setMusicForceEmbed((v) => !v);
    },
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

  const handleResetSettings = () => {
    const defaults = resetSettingsToDefault();
    setTheme(defaults.theme);
    setTabCloak(defaults.tabCloak);
    setPrefs(defaults.prefs);
    setReloadSignal((s) => s + 1);
  };

  const handleClearSiteData = () => {
    const { theme: resetTheme, prefs: resetPrefs } = clearAllSiteData();
    setTheme(resetTheme);
    setPrefs(resetPrefs);
    setTabCloak('default');
    setFavorites([]);
    setRecentList([]);
    setLegalAccepted(false);
    setLegalRecord(null);
    handleClearTracks();
    setReloadSignal((s) => s + 1);
  };

  const handleAcceptLegal = async () => {
    const rec = acceptLegalTerms();
    setLegalRecord(rec);
    setLegalAccepted(true);
    if (authUser && userProfile) {
      try {
        await updateUserAccount(authUser.uid, { termsVersion: LEGAL_VERSION });
      } catch {
        // Local acceptance already persisted
      }
    }
  };

  const handleSignInGoogle = async () => {
    setAccountBusy(true);
    setAccountError('');
    try {
      await signInWithGoogle();
    } catch (err) {
      setAccountError(err?.message || 'Google sign-in was cancelled or blocked.');
    } finally {
      setAccountBusy(false);
    }
  };

  const handleCreateAccount = async ({ username, avatarId }) => {
    if (!authUser) return false;
    setAccountBusy(true);
    setAccountError('');
    try {
      const created = await createUserAccount(authUser.uid, {
        username,
        avatarId,
        email: authUser.email || '',
        theme,
        accent: prefs.accent,
        favorites,
        recentGameIds: recentList.map((r) => r.id),
        termsVersion: LEGAL_VERSION,
      });
      setUserProfile(created);
      return true;
    } catch (err) {
      setAccountError(err?.message || 'Could not create Recess Arcade account.');
      return false;
    } finally {
      setAccountBusy(false);
    }
  };

  const handleUpdateProfile = async ({ username, avatarId }) => {
    if (!authUser) return false;
    setAccountBusy(true);
    setAccountError('');
    try {
      const updated = await updateUserAccount(authUser.uid, { username, avatarId });
      if (updated) setUserProfile(updated);
      return true;
    } catch (err) {
      setAccountError(err?.message || 'Could not update profile.');
      return false;
    } finally {
      setAccountBusy(false);
    }
  };

  const handleSyncCloudAccount = async () => {
    if (!authUser || !userProfile) return false;
    setAccountBusy(true);
    setAccountError('');
    try {
      const updated = await updateUserAccount(authUser.uid, {
        theme,
        accent: prefs.accent,
        favorites,
        recentGameIds: recentList.map((r) => r.id),
        termsVersion: LEGAL_VERSION,
      });
      if (updated) setUserProfile(updated);
      return true;
    } catch (err) {
      setAccountError(err?.message || 'Cloud sync failed.');
      return false;
    } finally {
      setAccountBusy(false);
    }
  };

  const handleSignOutAccount = async () => {
    setAccountBusy(true);
    setAccountError('');
    try {
      await signOutAccount();
      setUserProfile(null);
    } catch (err) {
      setAccountError(err?.message || 'Could not sign out.');
    } finally {
      setAccountBusy(false);
    }
  };

  const handleDeleteCloudAccount = async () => {
    if (!authUser) return;
    setAccountBusy(true);
    setAccountError('');
    try {
      await deleteUserAccount(authUser.uid);
      await signOutAccount();
      setUserProfile(null);
    } catch (err) {
      setAccountError(err?.message || 'Could not delete cloud account.');
    } finally {
      setAccountBusy(false);
    }
  };

  const scrollToCatalog = () => {
    const el = document.getElementById('game-catalog');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const viewTransitionKey = activeGame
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
          isDesktopMode={installState.isDesktopMode}
          userProfile={userProfile}
          authUser={authUser}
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
          onOpenAccount={() => setAccountModalOpen(true)}
          onOpenDesktopApp={() => setDesktopModalOpen(true)}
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
              {activeGame ? (
                <GamePlayer
                  game={activeGame}
                  allGames={games}
                  theme={theme}
                  stageResolution={prefs.stageResolution}
                  spotlightGlow={prefs.spotlightGlow}
                  reducedMotion={prefs.reducedMotion}
                  isFavorite={favorites.includes(activeGame.id)}
                  reloadSignal={reloadSignal}
                  authUser={authUser}
                  userProfile={userProfile}
                  gameStats={gameStatsMap[activeGame.id]}
                  onBack={() => setActiveGameId(null)}
                  onSelectGame={handlePlayGame}
                  onToggleFavorite={handleToggleFavorite}
                  onChangeStageResolution={(stageResolution) => handleUpdatePrefs({ stageResolution })}
                  onOpenAccount={() => setAccountModalOpen(true)}
                  onStatsChange={handleGameStatsChange}
                />
              ) : currentScreen === 'home' ? (
                <HomeLanding
                  games={games}
                  downloads={downloads}
                  recentGames={recentGames}
                  showTopStrip={prefs.showTopStrip}
                  isDesktopMode={installState.isDesktopMode}
                  reducedMotion={prefs.reducedMotion}
                  visualQuality={prefs.visualQuality}
                  onEnterCatalog={handleSelectAllGames}
                  onEnterDownloads={handleSelectDownloads}
                  onOpenDesktopApp={() => setDesktopModalOpen(true)}
                  onPlayGame={handlePlayGame}
                />
              ) : currentScreen === 'downloads' ? (
                <DownloadsView
                  downloads={downloads}
                  selectedDownloadId={selectedDownloadId}
                  onSelectDownload={setSelectedDownloadId}
                  visualQuality={prefs.visualQuality}
                  spotlightGlow={prefs.spotlightGlow}
                  isDesktopMode={installState.isDesktopMode}
                  onOpenDesktopApp={() => setDesktopModalOpen(true)}
                  onBackToCatalog={handleSelectAllGames}
                />
              ) : currentScreen === 'proxy' ? (
                <WebProxyView
                  onBackToCatalog={handleSelectAllGames}
                  reducedMotion={prefs.reducedMotion}
                />
              ) : currentScreen === 'misc-tools' ? (
                <MiscToolsView
                  games={games}
                  tabCloak={tabCloak}
                  activeTab={miscTab}
                  onChangeTab={setMiscTab}
                  onChangeCloak={setTabCloak}
                  onPlayGame={handlePlayGame}
                  onBackToCatalog={handleSelectAllGames}
                  musicState={musicState}
                />
              ) : (
                <div className="pb-12">
                  {activeView === 'catalog' && activeCategory === 'All' && !searchQuery && (
                    <HeroSpotlight
                      featuredGame={featuredGame}
                      spotlightGames={spotlightGames}
                      visualQuality={prefs.visualQuality}
                      spotlightGlow={prefs.spotlightGlow}
                      reducedMotion={prefs.reducedMotion}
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
                    visualQuality={prefs.visualQuality}
                    spotlightGlow={prefs.spotlightGlow}
                    reducedMotion={prefs.reducedMotion}
                    searchQuery={searchQuery}
                    favorites={favorites}
                    recentIds={recentIds}
                    gameStatsMap={gameStatsMap}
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

        {/* Persistent hidden audio element so files/streams play across screens */}
        <audio
          ref={audioRef}
          onTimeUpdate={() => setMusicProgress(audioRef.current?.currentTime || 0)}
          onLoadedMetadata={() => setMusicDuration(audioRef.current?.duration || 0)}
          onPlay={() => setMusicPlaying(true)}
          onPause={() => setMusicPlaying(false)}
          onEnded={() => {
            if (!musicLoop && musicTracks.length > 1) {
              handleStepTrack(1);
            } else if (!musicLoop) {
              setMusicPlaying(false);
            }
          }}
          onError={() => {
            setMusicPlaying(false);
            setMusicError(
              activeTrack?.embedUrl
                ? 'Could not stream directly as raw audio. Click "Try Web Embed" to load it as an interactive web player.'
                : 'Unable to play this audio source.'
            );
          }}
        />

        {/* Compact Now Playing Mini-Bar when audio is playing outside the Music tab */}
        <AnimatePresence>
          {activeTrack &&
            activeTrack.type === 'audio' &&
            !musicForceEmbed &&
            musicPlaying &&
            !(currentScreen === 'misc-tools' && miscTab === 'music' && !activeGame) && (
              <motion.div
                key="mini-music-bar"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 12 }}
                transition={{ duration: 0.18 }}
                className="fixed bottom-5 left-5 z-30 max-w-[300px] flex items-center gap-2.5 px-3 py-2 rounded-xl bg-white/95 dark:bg-slate-900/95 cinema-header border border-slate-200 dark:border-slate-700/90 shadow-xl"
              >
                <button
                  type="button"
                  onClick={handleToggleMusicPlay}
                  aria-label={musicPlaying ? 'Pause music' : 'Play music'}
                  className="w-8 h-8 rounded-lg accent-solid-btn flex items-center justify-center shrink-0 cursor-pointer"
                >
                  {musicPlaying ? (
                    <Pause className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                  ) : (
                    <Play className="w-3.5 h-3.5 fill-current ml-0.5" aria-hidden="true" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectMiscTools('music')}
                  className="min-w-0 text-left flex-1 cursor-pointer"
                >
                  <div className="flex items-center gap-1 text-[10px] font-semibold accent-fg">
                    <Music2 className="w-3 h-3" aria-hidden="true" />
                    <span>Now Playing</span>
                  </div>
                  <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {activeTrack.title}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    audioRef.current?.pause();
                    setMusicPlaying(false);
                  }}
                  aria-label="Stop music"
                  className="w-7 h-7 rounded-lg inline-flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer shrink-0"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </motion.div>
            )}
        </AnimatePresence>

        {!activeGame && (
          <Footer
            isDesktopMode={installState.isDesktopMode}
            userProfile={userProfile}
            onOpenLegal={(tab) => setLegalViewerTab(tab || 'privacy')}
            onOpenDesktopApp={() => setDesktopModalOpen(true)}
            onOpenAccount={() => setAccountModalOpen(true)}
          />
        )}

        <SettingsModal
          isOpen={settingsOpen}
          theme={theme}
          prefs={prefs}
          tabCloak={tabCloak}
          onChangeTheme={setTheme}
          onUpdatePrefs={handleUpdatePrefs}
          onChangeCloak={setTabCloak}
          onImportSiteData={handleImportSiteData}
          onResetSettings={handleResetSettings}
          onClearSiteData={handleClearSiteData}
          onOpenLegal={(tab) => setLegalViewerTab(tab || 'privacy')}
          onOpenDesktopApp={() => setDesktopModalOpen(true)}
          onClose={() => setSettingsOpen(false)}
        />

        <DesktopAppModal
          isOpen={desktopModalOpen}
          installState={installState}
          onClose={() => setDesktopModalOpen(false)}
        />

        <AccountModal
          isOpen={accountModalOpen}
          authReady={authReady}
          authUser={authUser}
          userProfile={userProfile}
          accountBusy={accountBusy}
          accountError={accountError}
          favoritesCount={favorites.length}
          recentCount={recentList.length}
          onSignInGoogle={handleSignInGoogle}
          onCreateAccount={handleCreateAccount}
          onUpdateProfile={handleUpdateProfile}
          onSyncNow={handleSyncCloudAccount}
          onSignOut={handleSignOutAccount}
          onDeleteAccount={handleDeleteCloudAccount}
          onClose={() => setAccountModalOpen(false)}
        />

        {/* Mandatory Blocking Legal Gate (only shown until accepted) */}
        <LegalModal
          isOpen={!legalAccepted}
          mode="gate"
          initialTab="terms"
          onAccept={handleAcceptLegal}
        />

        {/* On-Demand Legal Policy Viewer (footer / settings) */}
        <LegalModal
          isOpen={Boolean(legalAccepted && legalViewerTab)}
          mode="viewer"
          initialTab={legalViewerTab || 'privacy'}
          acceptedRecord={legalRecord}
          onClose={() => setLegalViewerTab(null)}
        />
      </div>
    </MotionConfig>
  );
}
