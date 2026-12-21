import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import {
  ArrowUp,
  Crown,
  Maximize2,
  Megaphone,
  Minimize2,
  Music2,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  SkipBack,
  SkipForward,
  X,
} from 'lucide-react';
import Header from './components/Header.jsx';
import HomeLanding from './components/HomeLanding.jsx';
import HeroSpotlight from './components/HeroSpotlight.jsx';
import GameGrid from './components/GameGrid.jsx';
import GamePlayer from './components/GamePlayer.jsx';
import AppsView from './components/AppsView.jsx';
import WebProxyView from './components/WebProxyView.jsx';
import EmulatorView from './components/EmulatorView.jsx';
import MiscToolsView from './components/MiscToolsView.jsx';
import SettingsModal from './components/SettingsModal.jsx';
import LegalModal from './components/LegalModal.jsx';
import DesktopAppModal from './components/DesktopAppModal.jsx';
import AccountModal from './components/AccountModal.jsx';
import AdminPanelModal from './components/AdminPanelModal.jsx';
import MobileNavBar from './components/MobileNavBar.jsx';
import Footer from './components/Footer.jsx';
import {
  DEFAULT_PROGRESS,
  applyTabCloak,
  applyTheme,
  applyUserPrefs,
  clearAllSiteData,
  getFavorites,
  getInitialCloak,
  getInitialTheme,
  getPlayerProgress,
  getPlaylists,
  getRecentGames,
  getUserPrefs,
  normalizePanicUrl,
  normalizePlayerProgress,
  recordPlayProgress,
  recordRecentGame,
  resetSettingsToDefault,
  sanitizePlaylists,
  saveFavorites,
  savePlayerProgress,
  savePlaylists,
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
  OWNER_DISPLAY_NAME,
  adminAddCustomGame,
  adminDeleteNewsPost,
  adminPublishNewsPost,
  adminRemoveGame,
  adminRestoreRemovedGame,
  adminUpdateSiteConfig,
  changeAccountPassword,
  createUserAccount,
  deleteUserAccount,
  fetchAllGameStats,
  fetchOnlinePlayersCount,
  fetchUserAccount,
  incrementGamePlayCount,
  registerWithUsername,
  requestPasswordReset,
  signInWithGoogle,
  signInWithUsername,
  signOutAccount,
  subscribeToAuth,
  subscribeToCustomGames,
  subscribeToNewsPosts,
  subscribeToRemovedGames,
  subscribeToSiteConfig,
  updateUserAccount,
  upsertPresenceHeartbeat,
} from './utils/firebase.js';
import {
  getSavedMusicLinks,
  parseMusicSource,
  saveMusicLinks,
} from './utils/musicParser.js';
import { matchesGameSearch } from './utils/search.js';
import {
  installGlobalArcadeSfx,
  playArcadeSfx,
  setSoundFxConfig,
} from './utils/soundFx.js';
import gamesCatalog from './catalog/gamesCatalog.js';

const SPOTLIGHT_PREFERRED_IDS = ['infinite-craft', 'super-mario-64', 'gta-3', 'drift-boss'];
const BUNDLED_GAMES = Array.isArray(gamesCatalog?.games) ? gamesCatalog.games : [];
const isAppEntry = (item) => String(item?.category || '').trim().toLowerCase() === 'social';

const DEFAULT_SITE_CONFIG = {
  ownerUid: '',
  maintenanceEnabled: false,
  maintenanceTitle: 'Recess Arcade Under Maintenance',
  maintenanceMessage: 'We are updating the arcade catalog and servers. Check back shortly.',
  announcementActive: false,
  announcementText: '',
  announcementTone: 'info',
  pinnedGameIds: [],
};

export default function App() {
  const [customGames, setCustomGames] = useState([]);
  const [removedGames, setRemovedGames] = useState([]);
  const [customNewsPosts, setCustomNewsPosts] = useState([]);
  const [siteConfig, setSiteConfig] = useState(DEFAULT_SITE_CONFIG);

  const [theme, setTheme] = useState(() => getInitialTheme());
  const [tabCloak, setTabCloak] = useState(() => getInitialCloak());
  const [prefs, setPrefs] = useState(() => getUserPrefs());
  const [favorites, setFavorites] = useState(() => getFavorites());
  const [recentList, setRecentList] = useState(() => getRecentGames());
  const [playlists, setPlaylists] = useState(() => getPlaylists());
  const [activePlaylistId, setActivePlaylistId] = useState(null);
  const [sortBy, setSortBy] = useState('az'); // 'az' | 'likes' | 'plays' | 'newest'
  const [playerProgress, setPlayerProgress] = useState(() => getPlayerProgress());
  const [onlineCount, setOnlineCount] = useState(0);

  const [currentScreen, setCurrentScreen] = useState(() =>
    prefs.startScreen === 'downloads' ? 'apps' : prefs.startScreen
  ); // 'home' | 'catalog' | 'apps' | 'proxy' | 'emulator' | 'misc-tools'
  const [miscTab, setMiscTab] = useState('music'); // 'music' | 'ai' | 'request' | 'news' | 'tools'
  const [activeGameId, setActiveGameId] = useState(null);
  const [selectedAppId, setSelectedAppId] = useState(null);
  const [activeView, setActiveView] = useState('catalog'); // 'catalog' | 'favorites' | 'recent'
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [desktopModalOpen, setDesktopModalOpen] = useState(false);
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [legalViewerTab, setLegalViewerTab] = useState(null); // 'terms' | 'privacy' | 'cookies' | 'community' | null
  const [legalAccepted, setLegalAccepted] = useState(() => hasAcceptedLegal());
  const [legalRecord, setLegalRecord] = useState(() => getLegalAcceptance());
  const [reloadSignal, setReloadSignal] = useState(0);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [proxyLaunchTarget, setProxyLaunchTarget] = useState(null);
  const [announcementDismissedText, setAnnouncementDismissedText] = useState('');
  const [undoRemovedToast, setUndoRemovedToast] = useState(null);
  const undoTimerRef = useRef(null);

  const installState = useDesktopInstall();

  // Firebase Account & Cloud Sync state
  const [authReady, setAuthReady] = useState(false);
  const [authUser, setAuthUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [accountBusy, setAccountBusy] = useState(false);
  const [accountError, setAccountError] = useState('');
  const [cloudSyncState, setCloudSyncState] = useState('idle'); // 'idle' | 'saving' | 'error'
  const skipNextCloudSyncRef = useRef(false);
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
  const [musicDockExpanded, setMusicDockExpanded] = useState(true);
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
    setSoundFxConfig({
      enabled: prefs.soundEffects,
      volume: prefs.soundVolume,
    });
  }, [prefs.soundEffects, prefs.soundVolume]);

  useEffect(() => {
    return installGlobalArcadeSfx();
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setShowScrollTop(window.scrollY > 480);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const triggerPanicRedirect = useRef(() => {});
  triggerPanicRedirect.current = () => {
    const safeUrl = normalizePanicUrl(prefs.panicUrl);
    try {
      window.onbeforeunload = null;
    } catch {
      // ignore
    }
    try {
      if (document.fullscreenElement || document.webkitFullscreenElement) {
        document.exitFullscreen?.().catch(() => {});
        document.webkitExitFullscreen?.();
      }
    } catch {
      // ignore
    }
    try {
      if (window.top && window.top !== window) {
        window.top.location.replace(safeUrl);
        return;
      }
    } catch {
      // ignore cross-origin top access
    }
    window.location.replace(safeUrl);
  };

  // Bulletproof Global Panic Key shortcut (Shift + P) — works even in search bars, forms, and inside games
  useEffect(() => {
    if (!prefs.panicEnabled) return undefined;

    let fired = false;
    function handlePanicKey(e) {
      if (fired) return;
      if (!e.shiftKey || e.ctrlKey || e.metaKey || e.altKey) return;
      const key = String(e.key || '');
      const isP = key === 'P' || key === 'p' || e.code === 'KeyP';
      if (!isP) return;
      fired = true;
      e.preventDefault();
      e.stopPropagation();
      if (typeof e.stopImmediatePropagation === 'function') {
        e.stopImmediatePropagation();
      }
      triggerPanicRedirect.current();
    }

    window.addEventListener('keydown', handlePanicKey, true);
    document.addEventListener('keydown', handlePanicKey, true);
    return () => {
      window.removeEventListener('keydown', handlePanicKey, true);
      document.removeEventListener('keydown', handlePanicKey, true);
    };
  }, [prefs.panicEnabled, prefs.panicUrl]);

  // Listen for launcher/proxy frames requesting Panic Escape (game/app stage handles its own inline embeds)
  useEffect(() => {
    function handleLauncherProxyMessage(event) {
      if (event?.data?.type === 'RECESS_PANIC' && prefs.panicEnabled) {
        triggerPanicRedirect.current();
        return;
      }
      if (
        event?.data?.type === 'RECESS_OPEN_IN_PROXY' &&
        typeof event.data.url === 'string' &&
        !activeGameId
      ) {
        setProxyLaunchTarget({
          url: event.data.url,
          viewMode: event.data.viewMode || 'viewport',
          nonce: Date.now(),
        });
        setCurrentScreen('proxy');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
    window.addEventListener('message', handleLauncherProxyMessage);
    return () => window.removeEventListener('message', handleLauncherProxyMessage);
  }, [prefs.panicEnabled, activeGameId]);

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
        skipNextCloudSyncRef.current = true;
        setUserProfile(profile);
        if (profile) {
          if (Array.isArray(profile.favorites) && profile.favorites.length > 0) {
            setFavorites((prev) => {
              const merged = Array.from(new Set([...prev, ...profile.favorites])).slice(0, 100);
              saveFavorites(merged);
              return merged;
            });
          }
          if (Array.isArray(profile.playlists) && profile.playlists.length > 0) {
            setPlaylists((prev) => {
              const cloudLists = sanitizePlaylists(profile.playlists);
              const mergedMap = new Map();
              for (const pl of [...prev, ...cloudLists]) {
                const existing = mergedMap.get(pl.id);
                if (existing) {
                  mergedMap.set(pl.id, {
                    ...existing,
                    name: pl.name || existing.name,
                    gameIds: Array.from(new Set([...existing.gameIds, ...pl.gameIds])).slice(0, 100),
                  });
                } else {
                  mergedMap.set(pl.id, pl);
                }
              }
              return savePlaylists(Array.from(mergedMap.values()).slice(0, 20));
            });
          }
          if (profile.theme === 'light' || profile.theme === 'dark') {
            setTheme(profile.theme);
          }
          setPrefs((prev) => {
            const patch = {};
            if (profile.accent) patch.accent = profile.accent;
            if (
              profile.visualQuality === 'low' ||
              profile.visualQuality === 'balanced' ||
              profile.visualQuality === 'high'
            ) {
              patch.visualQuality = profile.visualQuality;
            }
            if (typeof profile.soundEffects === 'boolean') {
              patch.soundEffects = profile.soundEffects;
            }
            if (typeof profile.soundVolume === 'number' && Number.isFinite(profile.soundVolume)) {
              patch.soundVolume = Math.min(1, Math.max(0, profile.soundVolume));
            }
            return Object.keys(patch).length ? saveUserPrefs({ ...prev, ...patch }) : prev;
          });
          const localProg = getPlayerProgress();
          const cloudProg = normalizePlayerProgress({
            streakDays: profile.streakDays,
            lastPlayDate: profile.lastPlayDate,
            xp: profile.xp,
            gamesPlayedCount: profile.gamesPlayedCount,
          });
          const useCloudStreak =
            (cloudProg.lastPlayDate && cloudProg.lastPlayDate > localProg.lastPlayDate) ||
            (cloudProg.lastPlayDate === localProg.lastPlayDate &&
              cloudProg.streakDays > localProg.streakDays);
          setPlayerProgress(
            savePlayerProgress({
              streakDays: useCloudStreak ? cloudProg.streakDays : localProg.streakDays,
              lastPlayDate: useCloudStreak ? cloudProg.lastPlayDate : localProg.lastPlayDate,
              xp: Math.max(localProg.xp, cloudProg.xp),
              gamesPlayedCount: Math.max(localProg.gamesPlayedCount, cloudProg.gamesPlayedCount),
            })
          );
        }
      } catch (err) {
        setAccountError(err?.message || 'Unable to load account profile.');
      } finally {
        setAuthReady(true);
      }
    });
    return () => unsubscribe();
  }, []);

  const hasUserProfile = Boolean(userProfile);

  // Debounced auto cloud backup for signed-in accounts
  useEffect(() => {
    if (!authUser?.uid || !hasUserProfile) return undefined;
    if (skipNextCloudSyncRef.current) {
      skipNextCloudSyncRef.current = false;
      return undefined;
    }

    const timer = setTimeout(async () => {
      setCloudSyncState('saving');
      try {
        await updateUserAccount(authUser.uid, {
          theme,
          accent: prefs.accent,
          visualQuality: prefs.visualQuality,
          soundEffects: prefs.soundEffects,
          soundVolume: prefs.soundVolume,
          favorites,
          recentGameIds: recentList.map((r) => r.id),
          playlists,
          streakDays: playerProgress.streakDays,
          lastPlayDate: playerProgress.lastPlayDate,
          xp: playerProgress.xp,
          gamesPlayedCount: playerProgress.gamesPlayedCount,
          termsVersion: LEGAL_VERSION,
        });
        setCloudSyncState('idle');
      } catch {
        setCloudSyncState('error');
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, [
    authUser?.uid,
    hasUserProfile,
    theme,
    prefs.accent,
    prefs.visualQuality,
    prefs.soundEffects,
    prefs.soundVolume,
    favorites,
    recentList,
    playlists,
    playerProgress,
  ]);

  // Live online presence heartbeat & player count polling (quota-friendly 3-min interval, visible tabs only)
  useEffect(() => {
    let active = true;

    const refreshCount = async () => {
      if (document.visibilityState !== 'visible') return;
      const count = await fetchOnlinePlayersCount();
      if (active) setOnlineCount(count);
    };

    const sendHeartbeat = async () => {
      if (document.visibilityState !== 'visible' || !authUser?.uid) return;
      await upsertPresenceHeartbeat(authUser.uid, activeGameId || '');
      if (active) refreshCount();
    };

    if (authUser?.uid) {
      sendHeartbeat();
    } else {
      refreshCount();
    }

    const interval = setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      if (authUser?.uid) {
        sendHeartbeat();
      } else {
        refreshCount();
      }
    }, 3 * 60 * 1000);

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        if (authUser?.uid) sendHeartbeat();
        else refreshCount();
      }
    };

    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      active = false;
      clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [authUser?.uid, activeGameId]);

  // Live subscriptions to Owner Site Config, Custom Games, Removed Games, and News Posts
  useEffect(() => {
    const unsubConfig = subscribeToSiteConfig((cfg) => {
      if (cfg) setSiteConfig(cfg);
    });
    const unsubCustom = subscribeToCustomGames((list) => {
      setCustomGames(list || []);
    });
    const unsubRemoved = subscribeToRemovedGames((list) => {
      setRemovedGames(list || []);
    });
    const unsubNews = subscribeToNewsPosts((list) => {
      setCustomNewsPosts(list || []);
    });

    return () => {
      unsubConfig();
      unsubCustom();
      unsubRemoved();
      unsubNews();
      if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
    };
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

  const removedGameIdsSet = useMemo(
    () => new Set(removedGames.map((r) => r.gameId)),
    [removedGames]
  );

  const allCatalogEntries = useMemo(() => {
    const merged = [];
    const seen = new Set();
    for (const g of [...BUNDLED_GAMES, ...customGames]) {
      if (!g?.id || seen.has(g.id) || removedGameIdsSet.has(g.id)) continue;
      seen.add(g.id);
      merged.push(g);
    }
    return merged;
  }, [customGames, removedGameIdsSet]);

  const games = useMemo(
    () => allCatalogEntries.filter((g) => !isAppEntry(g)),
    [allCatalogEntries]
  );

  const apps = useMemo(
    () => allCatalogEntries.filter((g) => isAppEntry(g)),
    [allCatalogEntries]
  );

  const isSiteOwner = Boolean(
    authUser?.uid &&
      userProfile?.role === 'owner' &&
      userProfile?.username === OWNER_DISPLAY_NAME &&
      siteConfig?.ownerUid === authUser.uid
  );

  const effectiveReducedMotion = Boolean(prefs.reducedMotion || prefs.visualQuality === 'low');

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

    const pinnedIds = Array.isArray(siteConfig?.pinnedGameIds) ? siteConfig.pinnedGameIds : [];
    for (const pinnedId of pinnedIds) {
      if (picks.length >= 5) break;
      add(games.find((g) => g.id === pinnedId));
    }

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
  }, [games, featuredGame, siteConfig?.pinnedGameIds]);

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

  const customGameIdsSet = useMemo(
    () => new Set(customGames.map((g) => g.id)),
    [customGames]
  );

  const filteredGames = useMemo(() => {
    let list = [...games];

    if (activeView === 'favorites') {
      list = list.filter((g) => favorites.includes(g.id));
    } else if (activeView === 'recent') {
      const recentSet = new Set(recentIds);
      list = list.filter((g) => recentSet.has(g.id));
    }

    if (activePlaylistId) {
      const targetPlaylist = playlists.find((pl) => pl.id === activePlaylistId);
      if (targetPlaylist) {
        const memberSet = new Set(targetPlaylist.gameIds);
        list = list.filter((g) => memberSet.has(g.id));
      }
    }

    if (activeCategory !== 'All') {
      list = list.filter((g) => g.category === activeCategory);
    }

    if (searchQuery.trim()) {
      list = list.filter((g) => matchesGameSearch(g, searchQuery));
    }

    if (sortBy === 'likes') {
      list.sort((a, b) => {
        const diff = (gameStatsMap[b.id]?.likesCount || 0) - (gameStatsMap[a.id]?.likesCount || 0);
        return diff !== 0 ? diff : a.title.localeCompare(b.title);
      });
    } else if (sortBy === 'plays') {
      list.sort((a, b) => {
        const diff = (gameStatsMap[b.id]?.playsCount || 0) - (gameStatsMap[a.id]?.playsCount || 0);
        return diff !== 0 ? diff : a.title.localeCompare(b.title);
      });
    } else if (sortBy === 'newest') {
      const indexMap = new Map(games.map((g, idx) => [g.id, idx]));
      list.sort((a, b) => {
        const aCustom = customGameIdsSet.has(a.id) ? 1 : 0;
        const bCustom = customGameIdsSet.has(b.id) ? 1 : 0;
        if (bCustom !== aCustom) return bCustom - aCustom;
        return (indexMap.get(b.id) || 0) - (indexMap.get(a.id) || 0);
      });
    } else {
      list.sort((a, b) => a.title.localeCompare(b.title));
    }
    return list;
  }, [
    games,
    customGameIdsSet,
    activeView,
    activePlaylistId,
    playlists,
    activeCategory,
    searchQuery,
    favorites,
    recentIds,
    sortBy,
    gameStatsMap,
  ]);

  const activeGame = useMemo(
    () => allCatalogEntries.find((g) => g.id === activeGameId) || null,
    [allCatalogEntries, activeGameId]
  );

  const handleUpdatePrefs = (patch) => {
    setPrefs((prev) => saveUserPrefs({ ...prev, ...patch }));
  };

  const handlePlayGame = (game) => {
    playArcadeSfx('launch', { explicit: true });
    setCurrentScreen(isAppEntry(game) ? 'apps' : 'catalog');
    setActiveGameId(game.id);
    setRecentList(recordRecentGame(game.id));
    setPlayerProgress(recordPlayProgress(15));
    setGameStatsMap((prev) => {
      const curr = prev[game.id] || {
        gameId: game.id,
        likesCount: 0,
        dislikesCount: 0,
        commentsCount: 0,
        playsCount: 0,
      };
      return {
        ...prev,
        [game.id]: { ...curr, playsCount: (curr.playsCount || 0) + 1 },
      };
    });
    if (authUser?.uid) {
      incrementGamePlayCount(game.id)
        .then((res) => {
          if (res) handleGameStatsChange(game.id, res);
        })
        .catch(() => {});
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRandomGame = () => {
    const pool = filteredGames.length > 0 ? filteredGames : games;
    if (!pool.length) return;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (pick) handlePlayGame(pick);
  };

  const handleCreatePlaylist = (name, initialGameId = null) => {
    const trimmed = String(name || '').trim().slice(0, 40);
    if (!trimmed) return null;
    const id = `pl-${Date.now().toString(36)}`;
    const nextEntry = {
      id,
      name: trimmed,
      gameIds: initialGameId ? [initialGameId] : [],
    };
    setPlaylists((prev) => savePlaylists([...prev, nextEntry]));
    playArcadeSfx('toggleOn', { explicit: true });
    return id;
  };

  const handleRenamePlaylist = (id, nextName) => {
    const trimmed = String(nextName || '').trim().slice(0, 40);
    if (!id || !trimmed) return;
    setPlaylists((prev) =>
      savePlaylists(prev.map((pl) => (pl.id === id ? { ...pl, name: trimmed } : pl)))
    );
  };

  const handleDeletePlaylist = (id) => {
    if (!id) return;
    setPlaylists((prev) => savePlaylists(prev.filter((pl) => pl.id !== id)));
    setActivePlaylistId((curr) => (curr === id ? null : curr));
    playArcadeSfx('toggleOff', { explicit: true });
  };

  const handleToggleGameInPlaylist = (playlistId, gameId) => {
    if (!playlistId || !gameId) return;
    setPlaylists((prev) =>
      savePlaylists(
        prev.map((pl) => {
          if (pl.id !== playlistId) return pl;
          const exists = pl.gameIds.includes(gameId);
          return {
            ...pl,
            gameIds: exists
              ? pl.gameIds.filter((id) => id !== gameId)
              : [...pl.gameIds, gameId].slice(0, 100),
          };
        })
      )
    );
    playArcadeSfx('click', { explicit: true });
  };

  const handleToggleFavorite = (gameId) => {
    const removing = favorites.includes(gameId);
    playArcadeSfx(removing ? 'toggleOff' : 'toggleOn', { explicit: true });
    setFavorites((prev) => {
      const next = prev.includes(gameId)
        ? prev.filter((id) => id !== gameId)
        : [...prev, gameId];
      saveFavorites(next);
      return next;
    });
  };

  const handleSelectLanding = () => {
    playArcadeSfx('nav', { explicit: true });
    setActiveGameId(null);
    setCurrentScreen('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectAllGames = () => {
    playArcadeSfx('nav', { explicit: true });
    setActiveGameId(null);
    setCurrentScreen('catalog');
    setActiveView('catalog');
    setActiveCategory('All');
    setSearchQuery('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectApps = (appId = null) => {
    playArcadeSfx('nav', { explicit: true });
    setActiveGameId(null);
    if (typeof appId === 'string' && appId) {
      setSelectedAppId(appId);
    }
    setCurrentScreen('apps');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectView = (view) => {
    playArcadeSfx('nav', { explicit: true });
    setActiveGameId(null);
    setCurrentScreen('catalog');
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectProxy = () => {
    playArcadeSfx('nav', { explicit: true });
    setProxyLaunchTarget(null);
    setActiveGameId(null);
    setCurrentScreen('proxy');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectEmulator = () => {
    playArcadeSfx('nav', { explicit: true });
    setActiveGameId(null);
    setCurrentScreen('emulator');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectMiscTools = (tab = 'tools') => {
    playArcadeSfx('nav', { explicit: true });
    setActiveGameId(null);
    if (tab === 'music' || tab === 'ai' || tab === 'request' || tab === 'news' || tab === 'tools') {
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
    onOpenDockPlayer: () => {
      setMusicDockExpanded(true);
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
    setActivePlaylistId(null);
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
    setPlaylists(savePlaylists([]));
    setActivePlaylistId(null);
    setPlayerProgress(savePlayerProgress(DEFAULT_PROGRESS));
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

  const handleSignInUsername = async ({ username, password, ownerPasscode }) => {
    setAccountBusy(true);
    setAccountError('');
    try {
      const result = await signInWithUsername({ username, password, ownerPasscode });
      if (result?.user) setAuthUser(result.user);
      if (result?.profile) setUserProfile(result.profile);
      return true;
    } catch (err) {
      setAccountError(err?.message || 'Sign-in failed. Check your username and password.');
      return false;
    } finally {
      setAccountBusy(false);
    }
  };

  const handleRegisterUsername = async ({
    username,
    password,
    optionalEmail,
    avatarId,
    ownerPasscode,
  }) => {
    setAccountBusy(true);
    setAccountError('');
    try {
      const result = await registerWithUsername({
        username,
        password,
        optionalEmail,
        avatarId,
        ownerPasscode,
        theme,
        accent: prefs.accent,
        favorites,
        recentGameIds: recentList.map((r) => r.id),
        termsVersion: LEGAL_VERSION,
      });
      if (result?.user) setAuthUser(result.user);
      if (result?.profile) setUserProfile(result.profile);
      return true;
    } catch (err) {
      setAccountError(err?.message || 'Could not create Recess Arcade account.');
      return false;
    } finally {
      setAccountBusy(false);
    }
  };

  const handleForgotPassword = async (identifier) => {
    setAccountBusy(true);
    setAccountError('');
    try {
      return await requestPasswordReset(identifier);
    } catch (err) {
      setAccountError(err?.message || 'Could not process password recovery request.');
      return null;
    } finally {
      setAccountBusy(false);
    }
  };

  const handleChangePassword = async (newPassword) => {
    setAccountBusy(true);
    setAccountError('');
    try {
      await changeAccountPassword(newPassword);
      return true;
    } catch (err) {
      setAccountError(err?.message || 'Could not update password.');
      return false;
    } finally {
      setAccountBusy(false);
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

  const handleCreateAccount = async ({ username, email, avatarId, ownerPasscode }) => {
    if (!authUser) return false;
    setAccountBusy(true);
    setAccountError('');
    try {
      const created = await createUserAccount(authUser.uid, {
        username,
        avatarId,
        email: email || authUser.email || '',
        ownerPasscode,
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

  const handleUpdateProfile = async ({ username, email, avatarId, ownerPasscode }) => {
    if (!authUser) return false;
    setAccountBusy(true);
    setAccountError('');
    try {
      const updated = await updateUserAccount(authUser.uid, {
        username,
        email,
        avatarId,
        ownerPasscode,
      });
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
    setCloudSyncState('saving');
    setAccountError('');
    try {
      const updated = await updateUserAccount(authUser.uid, {
        theme,
        accent: prefs.accent,
        visualQuality: prefs.visualQuality,
        soundEffects: prefs.soundEffects,
        soundVolume: prefs.soundVolume,
        favorites,
        recentGameIds: recentList.map((r) => r.id),
        playlists,
        streakDays: playerProgress.streakDays,
        lastPlayDate: playerProgress.lastPlayDate,
        xp: playerProgress.xp,
        gamesPlayedCount: playerProgress.gamesPlayedCount,
        termsVersion: LEGAL_VERSION,
      });
      if (updated) setUserProfile(updated);
      setCloudSyncState('idle');
      return true;
    } catch (err) {
      setCloudSyncState('error');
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
      setAdminModalOpen(false);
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
      setAdminModalOpen(false);
    } catch (err) {
      setAccountError(err?.message || 'Could not delete cloud account.');
    } finally {
      setAccountBusy(false);
    }
  };

  // Owner Admin handlers
  const handleUpdateSiteConfig = async (patch) => {
    if (!isSiteOwner || !authUser?.uid) throw new Error('Owner access required.');
    const next = await adminUpdateSiteConfig(authUser.uid, patch);
    if (next) setSiteConfig(next);
    return next;
  };

  const handleAddAdminGame = async (form) => {
    if (!isSiteOwner || !authUser?.uid) throw new Error('Owner access required.');
    return adminAddCustomGame(authUser.uid, form);
  };

  const handleRemoveAdminGame = async (game) => {
    if (!isSiteOwner || !authUser?.uid) throw new Error('Owner access required.');
    await adminRemoveGame(authUser.uid, game);
    if (activeGameId === game.id) {
      setActiveGameId(null);
    }
    setUndoRemovedToast({ gameId: game.id, title: game.title });
    if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
    undoTimerRef.current = setTimeout(() => {
      setUndoRemovedToast(null);
    }, 12000);
  };

  const handleRestoreAdminGame = async (gameId) => {
    if (!isSiteOwner || !authUser?.uid) throw new Error('Owner access required.');
    await adminRestoreRemovedGame(gameId);
    setUndoRemovedToast((prev) => (prev?.gameId === gameId ? null : prev));
  };

  const handlePublishNewsPost = async (form) => {
    if (!isSiteOwner || !authUser?.uid) throw new Error('Owner access required.');
    return adminPublishNewsPost(authUser.uid, form);
  };

  const handleDeleteNewsPost = async (postId) => {
    if (!isSiteOwner || !authUser?.uid) throw new Error('Owner access required.');
    return adminDeleteNewsPost(postId);
  };

  const scrollToCatalog = () => {
    const el = document.getElementById('game-catalog');
    if (el) el.scrollIntoView({ behavior: effectiveReducedMotion ? 'auto' : 'smooth' });
  };

  const viewTransitionKey = activeGame
    ? `player-${activeGame.id}`
    : currentScreen;

  const isEmbedDockActive = Boolean(
    activeTrack && (activeTrack.type === 'embed' || (musicForceEmbed && activeTrack.embedUrl))
  );

  const showMaintenanceGate = Boolean(legalAccepted && siteConfig?.maintenanceEnabled && !isSiteOwner);
  const showAnnouncement = Boolean(
    siteConfig?.announcementActive &&
      siteConfig?.announcementText?.trim() &&
      announcementDismissedText !== siteConfig.announcementText.trim()
  );

  const announcementToneClasses =
    siteConfig?.announcementTone === 'success'
      ? 'bg-emerald-500/12 border-emerald-500/35 text-emerald-700 dark:text-emerald-200'
      : siteConfig?.announcementTone === 'warning'
        ? 'bg-amber-500/14 border-amber-500/35 text-amber-800 dark:text-amber-200'
        : siteConfig?.announcementTone === 'alert'
          ? 'bg-rose-500/14 border-rose-500/35 text-rose-700 dark:text-rose-200'
          : 'bg-cyan-500/12 border-cyan-500/35 text-cyan-800 dark:text-cyan-200';

  return (
    <MotionConfig reducedMotion={effectiveReducedMotion ? 'always' : 'user'}>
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
          isSiteOwner={isSiteOwner}
          totalGames={totalGamesCount}
          totalApps={apps.length}
          totalCategories={Math.max(0, categories.length - 1)}
          favoritesCount={favorites.length}
          onlineCount={onlineCount}
          onSearchChange={handleHeaderSearchChange}
          onSelectLanding={handleSelectLanding}
          onSelectAllGames={handleSelectAllGames}
          onSelectApps={() => handleSelectApps()}
          onSelectView={handleSelectView}
          onSelectProxy={handleSelectProxy}
          onSelectEmulator={handleSelectEmulator}
          onSelectMiscTools={handleSelectMiscTools}
          onOpenAccount={() => {
            playArcadeSfx('open', { explicit: true });
            setAccountModalOpen(true);
          }}
          onOpenAdminPanel={() => {
            playArcadeSfx('open', { explicit: true });
            setAdminModalOpen(true);
          }}
          onOpenDesktopApp={() => {
            playArcadeSfx('open', { explicit: true });
            setDesktopModalOpen(true);
          }}
          onOpenSettings={() => {
            playArcadeSfx('open', { explicit: true });
            setSettingsOpen(true);
          }}
        />

        {/* Owner Maintenance Status Strip */}
        {siteConfig?.maintenanceEnabled && isSiteOwner && (
          <div className="bg-amber-500/15 border-b border-amber-500/35 px-4 py-2 text-xs text-amber-800 dark:text-amber-200">
            <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 font-semibold">
                <Crown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>
                  Maintenance Mode is ON — regular visitors see your maintenance notice while you have full Owner access.
                </span>
              </div>
              <button
                type="button"
                onClick={() => setAdminModalOpen(true)}
                className="px-2.5 py-1 rounded-md bg-amber-500 text-slate-950 font-bold text-[11px] hover:bg-amber-400 transition-colors cursor-pointer"
              >
                Open Admin Panel
              </button>
            </div>
          </div>
        )}

        {/* Global Owner Announcement Banner */}
        {showAnnouncement && !showMaintenanceGate && (
          <div className={`border-b px-4 py-2.5 text-xs ${announcementToneClasses}`}>
            <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 font-medium min-w-0">
                <Megaphone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate sm:whitespace-normal">{siteConfig.announcementText}</span>
              </div>
              <button
                type="button"
                onClick={() => setAnnouncementDismissedText(siteConfig.announcementText.trim())}
                aria-label="Dismiss announcement"
                className="p-1 rounded-md opacity-75 hover:opacity-100 cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        <main className={`flex-1 ${legalAccepted && !showMaintenanceGate ? 'pb-20 md:pb-0' : ''}`}>
          {showMaintenanceGate ? (
            <div className="min-h-[70vh] flex items-center justify-center px-4 py-12">
              <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 shadow-xl p-6 sm:p-8 text-center">
                <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-amber-500/15 border border-amber-500/35 flex items-center justify-center text-amber-500">
                  <ShieldAlert className="w-7 h-7" aria-hidden="true" />
                </div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-500/10 border border-amber-500/25 text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-300 mb-3">
                  Temporary Maintenance
                </div>
                <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                  {siteConfig.maintenanceTitle || 'Recess Arcade Under Maintenance'}
                </h1>
                <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {siteConfig.maintenanceMessage ||
                    'We are updating the arcade catalog and servers. Check back shortly.'}
                </p>
                <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setAccountModalOpen(true)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Crown className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                    <span>Owner Sign In</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={viewTransitionKey}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: effectiveReducedMotion ? 0 : 0.22, ease: [0.16, 1, 0.3, 1] }}
              >
                {activeGame ? (
                  <GamePlayer
                    game={activeGame}
                    isApp={isAppEntry(activeGame)}
                    allGames={isAppEntry(activeGame) ? apps : games}
                    theme={theme}
                    stageResolution={prefs.stageResolution}
                    spotlightGlow={prefs.spotlightGlow}
                    reducedMotion={effectiveReducedMotion}
                    isFavorite={favorites.includes(activeGame.id)}
                    playlists={playlists}
                    reloadSignal={reloadSignal}
                    authUser={authUser}
                    userProfile={userProfile}
                    isSiteOwner={isSiteOwner}
                    gameStats={gameStatsMap[activeGame.id]}
                    onBack={() => {
                      playArcadeSfx('close', { explicit: true });
                      setActiveGameId(null);
                    }}
                    onSelectGame={handlePlayGame}
                    onToggleFavorite={handleToggleFavorite}
                    onToggleGameInPlaylist={handleToggleGameInPlaylist}
                    onCreatePlaylist={handleCreatePlaylist}
                    onChangeStageResolution={(stageResolution) => handleUpdatePrefs({ stageResolution })}
                    onOpenAccount={() => setAccountModalOpen(true)}
                    onStatsChange={handleGameStatsChange}
                    panicEnabled={prefs.panicEnabled}
                    onTriggerPanic={() => triggerPanicRedirect.current()}
                  />
                ) : currentScreen === 'home' ? (
                  <HomeLanding
                    games={games}
                    apps={apps}
                    recentGames={recentGames}
                    showTopStrip={prefs.showTopStrip}
                    isDesktopMode={installState.isDesktopMode}
                    onlineCount={onlineCount}
                    reducedMotion={effectiveReducedMotion}
                    visualQuality={prefs.visualQuality}
                    onEnterCatalog={handleSelectAllGames}
                    onEnterApps={handleSelectApps}
                    onOpenDesktopApp={() => setDesktopModalOpen(true)}
                    onPlayGame={handlePlayGame}
                  />
                ) : currentScreen === 'apps' ? (
                  <AppsView
                    apps={apps}
                    favorites={favorites}
                    selectedAppId={selectedAppId}
                    reducedMotion={effectiveReducedMotion}
                    onSelectApp={handlePlayGame}
                    onToggleFavorite={handleToggleFavorite}
                    onBackToCatalog={handleSelectAllGames}
                  />
                ) : currentScreen === 'proxy' ? (
                  <WebProxyView
                    onBackToCatalog={handleSelectAllGames}
                    reducedMotion={effectiveReducedMotion}
                    initialTarget={proxyLaunchTarget}
                  />
                ) : currentScreen === 'emulator' ? (
                  <EmulatorView
                    onBackToCatalog={handleSelectAllGames}
                    reducedMotion={effectiveReducedMotion}
                    panicEnabled={prefs.panicEnabled}
                    onTriggerPanic={() => triggerPanicRedirect.current()}
                  />
                ) : currentScreen === 'misc-tools' ? (
                  <MiscToolsView
                    games={games}
                    customNewsPosts={customNewsPosts}
                    tabCloak={tabCloak}
                    activeTab={miscTab}
                    onChangeTab={setMiscTab}
                    onChangeCloak={setTabCloak}
                    onPlayGame={handlePlayGame}
                    onBackToCatalog={handleSelectAllGames}
                    onNavigate={(target) => {
                      if (target === 'catalog') handleSelectAllGames();
                      else if (target === 'apps' || target === 'downloads') handleSelectApps();
                      else if (target === 'proxy') handleSelectProxy();
                      else if (target === 'emulator') handleSelectEmulator();
                      else if (target === 'install') setDesktopModalOpen(true);
                      else if (target === 'account') setAccountModalOpen(true);
                      else if (target === 'settings') setSettingsOpen(true);
                      else if (target === 'home') handleSelectLanding();
                    }}
                    authUser={authUser}
                    userProfile={userProfile}
                    onOpenAccount={() => setAccountModalOpen(true)}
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
                        reducedMotion={effectiveReducedMotion}
                        appsCount={apps.length}
                        onPlayGame={handlePlayGame}
                        onBrowseAll={scrollToCatalog}
                        onOpenApps={() => handleSelectApps()}
                      />
                    )}
                    <GameGrid
                      games={filteredGames}
                      categories={categories}
                      activeCategory={activeCategory}
                      activeView={activeView}
                      gridDensity={prefs.gridDensity}
                      showDescriptions={prefs.showDescriptions}
                      visualQuality={prefs.visualQuality}
                      spotlightGlow={prefs.spotlightGlow}
                      reducedMotion={effectiveReducedMotion}
                      searchQuery={searchQuery}
                      favorites={favorites}
                      recentIds={recentIds}
                      playlists={playlists}
                      activePlaylistId={activePlaylistId}
                      sortBy={sortBy}
                      gameStatsMap={gameStatsMap}
                      onSelectCategory={setActiveCategory}
                      onSelectView={setActiveView}
                      onChangeSort={setSortBy}
                      onRandomGame={handleRandomGame}
                      onSelectPlaylist={setActivePlaylistId}
                      onCreatePlaylist={handleCreatePlaylist}
                      onRenamePlaylist={handleRenamePlaylist}
                      onDeletePlaylist={handleDeletePlaylist}
                      onToggleGameInPlaylist={handleToggleGameInPlaylist}
                      onChangeDensity={(density) => handleUpdatePrefs({ gridDensity: density })}
                      onResetFilters={handleResetFilters}
                      onPlayGame={handlePlayGame}
                      onToggleFavorite={handleToggleFavorite}
                    />
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          )}
        </main>

        {prefs.panicEnabled && (
          <button
            type="button"
            data-sfx="none"
            onClick={() => triggerPanicRedirect.current()}
            aria-label="Panic Escape (Shift + P)"
            title="Panic Escape (Shift + P)"
            className="fixed bottom-20 md:bottom-5 left-3.5 md:left-5 z-[9998] inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-full bg-rose-600/90 hover:bg-rose-500 text-white border border-rose-300/40 text-xs font-bold shadow-lg backdrop-blur-md cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400"
          >
            <ShieldAlert className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Panic</span>
          </button>
        )}

        <AnimatePresence>
          {showScrollTop && (currentScreen === 'catalog' || currentScreen === 'apps') && !activeGame && (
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
              className="fixed bottom-20 md:bottom-5 right-3.5 md:right-5 z-30 w-11 h-11 rounded-full bg-white/95 dark:bg-slate-900/95 cinema-header border border-slate-200 dark:border-slate-700/90 text-slate-700 dark:text-slate-100 shadow-lg hover:border-cyan-500/60 dark:hover:border-cyan-400/60 flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500"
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

        {/* Persistent Embedded Music Dock (Spotify, YouTube, SoundCloud, Apple Music, Audiomack)
            Mounted at root App level so music never stops when navigating to Games, Proxy, or another tab */}
        {isEmbedDockActive && activeTrack?.embedUrl && (
          <div
            className={`fixed bottom-20 md:bottom-4 left-3 md:left-4 z-35 rounded-2xl bg-white/96 dark:bg-slate-900/96 border border-slate-200 dark:border-slate-700/90 shadow-2xl overflow-hidden transition-all ${
              musicDockExpanded ? 'w-[calc(100vw-1.5rem)] max-w-[330px] sm:w-[356px]' : 'w-[260px] sm:w-[292px]'
            }`}
          >
            <div className="flex items-center justify-between gap-2 px-3 py-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-950/80">
              <button
                type="button"
                onClick={() => handleSelectMiscTools('music')}
                className="min-w-0 flex items-center gap-2 text-left flex-1 cursor-pointer"
                title="Open Music Deck"
              >
                <span className="w-6 h-6 rounded-md accent-soft-badge border flex items-center justify-center shrink-0">
                  <Music2 className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div className="text-[10px] font-bold uppercase tracking-wider accent-fg truncate">
                    {activeTrack.provider || 'Music Deck'} · Live
                  </div>
                  <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {activeTrack.title}
                  </div>
                </div>
              </button>

              <div className="flex items-center gap-1 shrink-0">
                {musicTracks.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleStepTrack(-1)}
                      aria-label="Previous track"
                      className="w-6 h-6 rounded-md inline-flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer"
                    >
                      <SkipBack className="w-3 h-3" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStepTrack(1)}
                      aria-label="Next track"
                      className="w-6 h-6 rounded-md inline-flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer"
                    >
                      <SkipForward className="w-3 h-3" aria-hidden="true" />
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setMusicDockExpanded((v) => !v)}
                  aria-label={musicDockExpanded ? 'Compact music dock' : 'Expand music dock'}
                  title={musicDockExpanded ? 'Compact' : 'Expand'}
                  className="w-6 h-6 rounded-md inline-flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer"
                >
                  {musicDockExpanded ? (
                    <Minimize2 className="w-3 h-3" aria-hidden="true" />
                  ) : (
                    <Maximize2 className="w-3 h-3" aria-hidden="true" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMusicForceEmbed(false);
                    setActiveTrackId(null);
                  }}
                  aria-label="Stop music player"
                  title="Close music player"
                  className="w-6 h-6 rounded-md inline-flex items-center justify-center text-slate-400 hover:text-rose-500 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="bg-black">
              <iframe
                key={`dock-${activeTrack.id}`}
                src={activeTrack.embedUrl}
                title={activeTrack.title}
                width="100%"
                height={musicDockExpanded ? 152 : 80}
                allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                loading="lazy"
                className="border-0 w-full block"
              />
            </div>
          </div>
        )}

        {/* Compact Now Playing Mini-Bar when audio file/stream is playing */}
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
                transition={{ duration: effectiveReducedMotion ? 0 : 0.18 }}
                className="fixed bottom-20 md:bottom-5 left-3 md:left-5 z-30 max-w-[calc(100vw-5rem)] sm:max-w-[300px] flex items-center gap-2.5 px-3 py-2 rounded-xl bg-white/95 dark:bg-slate-900/95 cinema-header border border-slate-200 dark:border-slate-700/90 shadow-xl"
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

        {/* Owner Quick-Undo Toast for Removed Games */}
        {undoRemovedToast && isSiteOwner && (
          <div className="fixed bottom-20 md:bottom-5 right-3.5 md:right-5 z-40 max-w-[calc(100vw-1.75rem)] sm:max-w-sm flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-900 text-white border border-amber-500/45 shadow-2xl">
            <div className="min-w-0 flex-1">
              <div className="text-xs font-bold text-amber-300">Game Removed</div>
              <div className="text-xs text-slate-200 truncate">
                {undoRemovedToast.title} hidden from catalog.
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleRestoreAdminGame(undoRemovedToast.gameId)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs cursor-pointer shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Undo</span>
            </button>
            <button
              type="button"
              onClick={() => setUndoRemovedToast(null)}
              aria-label="Dismiss toast"
              className="p-1 rounded-md text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        {!activeGame && !showMaintenanceGate && (
          <div className="pb-16 md:pb-0">
            <Footer
              isDesktopMode={installState.isDesktopMode}
              userProfile={userProfile}
              onOpenLegal={(tab) => setLegalViewerTab(tab || 'privacy')}
              onOpenDesktopApp={() => setDesktopModalOpen(true)}
              onOpenAccount={() => setAccountModalOpen(true)}
            />
          </div>
        )}

        {legalAccepted && !showMaintenanceGate && (
          <MobileNavBar
            currentScreen={currentScreen}
            activeGameId={activeGameId}
            activeView={activeView}
            isDesktopMode={installState.isDesktopMode}
            isSiteOwner={isSiteOwner}
            userProfile={userProfile}
            favoritesCount={favorites.length}
            recentCount={recentList.length}
            totalApps={apps.length}
            reducedMotion={effectiveReducedMotion}
            onSelectLanding={handleSelectLanding}
            onSelectAllGames={handleSelectAllGames}
            onSelectApps={() => handleSelectApps()}
            onSelectView={handleSelectView}
            onSelectProxy={handleSelectProxy}
            onSelectEmulator={handleSelectEmulator}
            onSelectMiscTools={handleSelectMiscTools}
            onOpenAccount={() => {
              playArcadeSfx('open', { explicit: true });
              setAccountModalOpen(true);
            }}
            onOpenAdminPanel={() => {
              playArcadeSfx('open', { explicit: true });
              setAdminModalOpen(true);
            }}
            onOpenDesktopApp={() => {
              playArcadeSfx('open', { explicit: true });
              setDesktopModalOpen(true);
            }}
            onOpenSettings={() => {
              playArcadeSfx('open', { explicit: true });
              setSettingsOpen(true);
            }}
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
          onClose={() => {
            playArcadeSfx('close', { explicit: true });
            setSettingsOpen(false);
          }}
        />

        <DesktopAppModal
          isOpen={desktopModalOpen}
          installState={installState}
          onClose={() => {
            playArcadeSfx('close', { explicit: true });
            setDesktopModalOpen(false);
          }}
        />

        <AccountModal
          isOpen={accountModalOpen}
          authReady={authReady}
          authUser={authUser}
          userProfile={userProfile}
          isSiteOwner={isSiteOwner}
          accountBusy={accountBusy}
          accountError={accountError}
          favoritesCount={favorites.length}
          recentCount={recentList.length}
          playlistsCount={playlists.length}
          playerProgress={playerProgress}
          cloudSyncState={cloudSyncState}
          onSignInUsername={handleSignInUsername}
          onRegisterUsername={handleRegisterUsername}
          onForgotPassword={handleForgotPassword}
          onChangePassword={handleChangePassword}
          onSignInGoogle={handleSignInGoogle}
          onCreateAccount={handleCreateAccount}
          onUpdateProfile={handleUpdateProfile}
          onSyncNow={handleSyncCloudAccount}
          onSignOut={handleSignOutAccount}
          onDeleteAccount={handleDeleteCloudAccount}
          onOpenAdminPanel={() => {
            playArcadeSfx('open', { explicit: true });
            setAccountModalOpen(false);
            setAdminModalOpen(true);
          }}
          onClose={() => {
            playArcadeSfx('close', { explicit: true });
            setAccountModalOpen(false);
          }}
        />

        {isSiteOwner && (
          <AdminPanelModal
            isOpen={adminModalOpen}
            siteConfig={siteConfig}
            activeGames={games}
            removedGames={removedGames}
            customNewsPosts={customNewsPosts}
            gameStatsMap={gameStatsMap}
            onUpdateSiteConfig={handleUpdateSiteConfig}
            onAddGame={handleAddAdminGame}
            onRemoveGame={handleRemoveAdminGame}
            onRestoreGame={handleRestoreAdminGame}
            onPublishNewsPost={handlePublishNewsPost}
            onDeleteNewsPost={handleDeleteNewsPost}
            onStatsChange={handleGameStatsChange}
            onClose={() => {
              playArcadeSfx('close', { explicit: true });
              setAdminModalOpen(false);
            }}
          />
        )}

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
