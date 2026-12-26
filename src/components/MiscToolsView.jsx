import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  EyeOff,
  Check,
  Play,
  Pause,
  Music2,
  Newspaper,
  SlidersHorizontal,
  Upload,
  Link2,
  Trash2,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Repeat,
  Repeat1,
  Shuffle,
  Gauge,
  ExternalLink,
  MonitorPlay,
  AlertCircle,
  Sparkles,
  PlusCircle,
  Send,
} from 'lucide-react';
import { TAB_CLOAK_PRESETS } from '../utils/storage.js';
import { formatAudioTime } from '../utils/musicParser.js';
import { submitGameRequest } from '../utils/firebase.js';
import SiteAiGuide from './SiteAiGuide.jsx';

const MISC_TABS = [
  { id: 'music', label: 'Music Player', icon: Music2 },
  { id: 'ai', label: 'AI Guide', icon: Sparkles },
  { id: 'request', label: 'Request Game', icon: PlusCircle },
  { id: 'news', label: 'News & Updates', icon: Newspaper },
  { id: 'tools', label: 'Tab Cloak & Launch', icon: SlidersHorizontal },
];

const NEWS_UPDATES = [
  {
    id: 'upd-2026-12-23',
    date: 'Dec 23, 2026',
    area: 'Major Release',
    title: 'Cinema Hub Redesign, GTA IV & V, Console Emulator & Auto-Backups',
    summary:
      'Refreshed the storefront with a tighter cinematic gaming hub design, added GTA IV & GTA V, launched the multi-console Emulator, and upgraded game launchers with automatic block detection.',
    items: [
      'Added Grand Theft Auto V (playgta5.com) and Grand Theft Auto IV (gta4.fiveplay.lol) with dedicated launchers and custom cover art.',
      'Removed cluttered manual backup buttons across launchers — blocked games now notify you and switch to backup sources automatically, with a clean Try Again prompt if all sources are blocked.',
      'Introduced the custom Console Emulator (PlayStation, Xbox, Xbox 360, Xbox One, Nintendo, and more) alongside dedicated game-style fullscreen stages for Apps.',
      'Redesigned the Home landing, Header, Emulator, Proxy, and Game Player views with tighter spacing, refined contrast, and an animated Recess Arcade logo.',
      'Simplified Owner account login so a single password signs straight into the owner account.',
    ],
  },
  {
    id: 'upd-2026-12-16-c',
    date: 'Dec 16, 2026',
    area: 'Accounts, Legal & Desktop',
    title: 'Recess Arcade Accounts, Desktop App & Legal Agreement Gate',
    summary:
      'Added cloud-synced Recess Arcade user accounts, a cross-platform Desktop App (Windows, Chromebook, Linux, macOS) that skips the university decoy, and Terms & Privacy policies.',
    items: [
      'Added Recess Arcade Accounts powered by Google Sign-In and Cloud Firestore to customize your gamertag, avatar badge, and sync Favorites & preferences.',
      'Added 1-click PWA Desktop App installation plus standalone Windows (.bat), Linux (.desktop), and Chromebook/macOS launchers that open straight into Recess Arcade with zero fake university decoy.',
      'Added mandatory Terms & Conditions, Privacy Policy, Cookies & Storage, and Acceptable Use agreement gate saved permanently once accepted.',
    ],
  },
  {
    id: 'upd-2026-12-16-b',
    date: 'Dec 16, 2026',
    area: 'Platform & Media',
    title: 'Music Player, News Feed, Brand Logo & Loading Mini-Game',
    summary:
      'Added persistent background music playback across the arcade, official Recess Arcade branding, and playable loading screens.',
    items: [
      'Generated the official Recess Arcade console emblem logo for the header, home screen, and settings.',
      'Added Music Player in Misc. supporting uploaded audio files (MP3, WAV, OGG, M4A, FLAC) plus Spotify, YouTube, YouTube Music, SoundCloud, Apple Music, and direct stream URLs.',
      'Added News & Updates in Misc. so every storefront update and release note is easy to browse.',
      'Added "Play a Game While You Wait" (Orb Dodge) and "Skip Loading (Not Recommended)" inside the game player loading curtain.',
      'Upgraded Console Settings with a Reset Settings to Default action (keeping favorites and history) and redesigned the Custom Web Proxy into a unified browser window.',
    ],
  },
  {
    id: 'upd-2026-12-16-a',
    date: 'Dec 16, 2026',
    area: 'UI & Proxy Relay',
    title: 'Cinematic Console Motion & Static Host Proxy Fallback',
    summary:
      'Upgraded motion across cards and Spotlight showcases, and added automatic public CORS/reader fallback for static web hosts.',
    items: [
      'Added 3D pointer tilt and cursor-reactive glow across game cards, downloadable cards, and Spotlight slides.',
      'Added automatic public CORS & reader relay fallback when Express proxy routes are unavailable on static hosting.',
      'Updated Proxy Quick Sites with now.gg, CrazyGames, Poki, Y8 Games, Armor Games, and DuckDuckGo.',
    ],
  },
  {
    id: 'upd-2026-12-10',
    date: 'Dec 10, 2026',
    area: 'Catalog & Decoy',
    title: 'Rage Added, Vice City Fixed & Bundled Catalogs',
    summary:
      'Expanded the browser catalog and hardened static deployment builds so browser and downloadable games always appear.',
    items: [
      'Renamed Grand Theft Auto III, added Rage to the catalog, and replaced Grand Theft Auto: Vice City with a verified playable build.',
      'Bundled browser and downloadable game catalogs directly into the JS build for reliable Git-based deployments.',
      'Redesigned the Northbridge State University Libraries academic decoy portal with authentic library search and unlock triggers.',
    ],
  },
  {
    id: 'upd-2026-12-02',
    date: 'Dec 02, 2026',
    area: 'Storefront Core',
    title: 'Console Storefront Overhaul & Quick Launcher',
    summary:
      'Launched the PS5/Steam-inspired dark cinema storefront with live Visual Quality tiers and Stage Resolution scaling.',
    items: [
      'Introduced the Home Directory screen with live Quick Launcher A–Z filtering and Continue Playing quick-resume.',
      'Added Console Settings with Visual Quality tiers (Low to Ultra), Stage Resolution scaling (720p to 4K), Tab Cloak, Panic Key, and JSON backup/restore.',
      'Added a dedicated Downloadable Games showcase for standalone desktop builds.',
    ],
  },
];

export default function MiscToolsView({
  games,
  customNewsPosts = [],
  tabCloak,
  activeTab = 'tools',
  onChangeTab,
  onChangeCloak,
  onPlayGame,
  onBackToCatalog,
  onNavigate,
  authUser = null,
  userProfile = null,
  onOpenAccount,
  musicState,
}) {
  const [linkInput, setLinkInput] = useState('');
  const [titleInput, setTitleInput] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);

  // Game Request form state
  const [reqTitle, setReqTitle] = useState('');
  const [reqCategory, setReqCategory] = useState('Arcade');
  const [reqUrl, setReqUrl] = useState('');
  const [reqThumb, setReqThumb] = useState('');
  const [reqNotes, setReqNotes] = useState('');
  const [reqSubmitting, setReqSubmitting] = useState(false);
  const [reqFeedback, setReqFeedback] = useState(null);

  const handleSubmitGameRequest = async (e) => {
    e.preventDefault();
    if (!authUser) return;
    setReqSubmitting(true);
    setReqFeedback(null);
    try {
      await submitGameRequest({
        title: reqTitle,
        category: reqCategory,
        gameUrl: reqUrl,
        thumbnail: reqThumb,
        notes: reqNotes,
        requesterUid: authUser.uid,
        requesterName: userProfile?.username || authUser.displayName || 'Player',
      });
      setReqTitle('');
      setReqUrl('');
      setReqThumb('');
      setReqNotes('');
      setReqFeedback({
        type: 'success',
        text: 'Game request submitted! The site owner can review and approve it straight into the catalog.',
      });
    } catch (err) {
      setReqFeedback({
        type: 'error',
        text: err?.message || 'Could not submit game request.',
      });
    } finally {
      setReqSubmitting(false);
    }
  };

  const sortedGames = [...games].sort((a, b) => a.title.localeCompare(b.title));

  const {
    tracks = [],
    activeTrack = null,
    isPlaying = false,
    progress = 0,
    duration = 0,
    volume = 0.85,
    muted = false,
    repeatMode = 'off',
    shuffle = false,
    speed = 1,
    forceEmbed = false,
    error = '',
    onAddFiles,
    onAddLink,
    onSelectTrack,
    onRemoveTrack,
    onClearTracks,
    onTogglePlay,
    onSeek,
    onChangeVolume,
    onToggleMute,
    onCycleRepeat,
    onToggleShuffle,
    onChangeSpeed,
    onPrevTrack,
    onNextTrack,
    onToggleForceEmbed,
    onOpenDockPlayer,
  } = musicState || {};

  const handleLinkSubmit = (e) => {
    e.preventDefault();
    if (!linkInput.trim()) return;
    const ok = onAddLink?.(linkInput, titleInput);
    if (ok) {
      setLinkInput('');
      setTitleInput('');
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer?.files?.length) {
      onAddFiles?.(e.dataTransfer.files);
    }
  };

  const showEmbedPlayer =
    activeTrack && (activeTrack.type === 'embed' || (forceEmbed && activeTrack.embedUrl));

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Header row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
            Misc. Hub &amp; Utilities
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Chat with the AI site guide, listen to background music, check updates, and manage tab cloaks.
          </p>
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          onClick={onBackToCatalog}
          className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-semibold text-slate-800 dark:text-slate-100 transition-colors self-start cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Games</span>
        </motion.button>
      </div>

      {/* Segmented Navigation Tabs */}
      <div
        role="tablist"
        aria-label="Misc sections"
        className="max-w-full overflow-x-auto no-scrollbar inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl"
      >
        {MISC_TABS.map((tab) => {
          const Icon = tab.icon;
          const selected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => onChangeTab?.(tab.id)}
              className={`relative inline-flex items-center gap-2 px-4 py-2 min-h-[38px] rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                selected
                  ? 'text-slate-900 dark:text-slate-50'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {selected && (
                <motion.span
                  layoutId="misc-hub-tab-pill"
                  transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                  className="absolute inset-0 rounded-lg bg-white dark:bg-slate-800 shadow-xs"
                />
              )}
              <Icon className="relative z-10 w-4 h-4" aria-hidden="true" />
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {activeTab === 'music' ? (
          <motion.div
            key="misc-music"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
          >
            {/* Left Column: Add File / Add Link + Active Deck */}
            <div className="lg:col-span-7 space-y-6">
              {/* Active Now Playing Deck */}
              <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-white/10 card-cinema space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-xl accent-soft-box border flex items-center justify-center shrink-0">
                      <Music2 className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold accent-fg">
                        {activeTrack ? activeTrack.provider : 'Music Deck'}
                      </div>
                      <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-slate-50 truncate">
                        {activeTrack ? activeTrack.title : 'No track selected'}
                      </h2>
                    </div>
                  </div>

                  {activeTrack?.sourceUrl && (
                    <a
                      href={activeTrack.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold accent-fg hover:underline shrink-0"
                    >
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Open Source</span>
                    </a>
                  )}
                </div>

                {error && (
                  <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300">
                    <span className="inline-flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{error}</span>
                    </span>
                    {activeTrack?.embedUrl && !forceEmbed && (
                      <button
                        type="button"
                        onClick={onToggleForceEmbed}
                        className="px-2.5 py-1 rounded-lg bg-rose-600 text-white font-semibold cursor-pointer"
                      >
                        Try Web Embed
                      </button>
                    )}
                  </div>
                )}

                {activeTrack ? (
                  showEmbedPlayer ? (
                    <div className="space-y-3">
                      <div className="p-4 rounded-xl border border-cyan-500/30 bg-cyan-500/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <div className="text-xs font-bold accent-fg">
                            Persistent Web Player Active
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
                            This {activeTrack.provider} player stays running in your persistent bottom dock even when you switch to Games, Catalog, or Web Proxy.
                          </p>
                        </div>
                        {onOpenDockPlayer && (
                          <button
                            type="button"
                            onClick={onOpenDockPlayer}
                            className="px-3.5 py-2 rounded-lg accent-solid-btn text-xs font-bold cursor-pointer shrink-0 whitespace-nowrap"
                          >
                            Expand Floating Player
                          </button>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={onPrevTrack}
                            disabled={tracks.length < 2}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 disabled:opacity-40 cursor-pointer"
                          >
                            <SkipBack className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Previous</span>
                          </button>
                          <button
                            type="button"
                            onClick={onNextTrack}
                            disabled={tracks.length < 2}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 disabled:opacity-40 cursor-pointer"
                          >
                            <SkipForward className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Next</span>
                          </button>
                        </div>

                        {activeTrack.type === 'audio' && forceEmbed && (
                          <button
                            type="button"
                            onClick={onToggleForceEmbed}
                            className="text-xs font-semibold accent-fg hover:underline cursor-pointer"
                          >
                            Switch back to Native Audio
                          </button>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4 pt-1">
                      {/* Seek bar */}
                      <div className="space-y-1.5">
                        <input
                          type="range"
                          min={0}
                          max={duration > 0 ? duration : 100}
                          step={0.1}
                          value={Math.min(progress, duration || 100)}
                          onChange={(e) => onSeek?.(Number(e.target.value))}
                          aria-label="Track position"
                          className="w-full accent-cyan-500 cursor-pointer"
                        />
                        <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                          <span>{formatAudioTime(progress)}</span>
                          <span>{formatAudioTime(duration)}</span>
                        </div>
                      </div>

                      {/* Transport & Volume controls */}
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={onToggleShuffle}
                            aria-pressed={shuffle}
                            aria-label={shuffle ? 'Shuffle on' : 'Shuffle off'}
                            title={shuffle ? 'Shuffle: On' : 'Shuffle: Off'}
                            className={`w-9 h-9 inline-flex items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                              shuffle
                                ? 'accent-soft-box'
                                : 'bg-slate-100 dark:bg-slate-800 border-transparent text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            <Shuffle className="w-4 h-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={onPrevTrack}
                            disabled={tracks.length < 2}
                            aria-label="Previous track"
                            className="w-9 h-9 inline-flex items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 disabled:opacity-40 cursor-pointer"
                          >
                            <SkipBack className="w-4 h-4" aria-hidden="true" />
                          </button>
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.94 }}
                            onClick={onTogglePlay}
                            aria-label={isPlaying ? 'Pause' : 'Play'}
                            className="w-11 h-11 inline-flex items-center justify-center rounded-xl accent-solid-btn cursor-pointer"
                          >
                            {isPlaying ? (
                              <Pause className="w-5 h-5 fill-current" aria-hidden="true" />
                            ) : (
                              <Play className="w-5 h-5 fill-current ml-0.5" aria-hidden="true" />
                            )}
                          </motion.button>
                          <button
                            type="button"
                            onClick={onNextTrack}
                            disabled={tracks.length < 2}
                            aria-label="Next track"
                            className="w-9 h-9 inline-flex items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 disabled:opacity-40 cursor-pointer"
                          >
                            <SkipForward className="w-4 h-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={onCycleRepeat}
                            aria-label={
                              repeatMode === 'one'
                                ? 'Repeat one track'
                                : repeatMode === 'all'
                                  ? 'Repeat all tracks'
                                  : 'Repeat off'
                            }
                            title={
                              repeatMode === 'one'
                                ? 'Repeat: One'
                                : repeatMode === 'all'
                                  ? 'Repeat: All'
                                  : 'Repeat: Off'
                            }
                            className={`w-9 h-9 inline-flex items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                              repeatMode !== 'off'
                                ? 'accent-soft-box'
                                : 'bg-slate-100 dark:bg-slate-800 border-transparent text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            {repeatMode === 'one' ? (
                              <Repeat1 className="w-4 h-4" aria-hidden="true" />
                            ) : (
                              <Repeat className="w-4 h-4" aria-hidden="true" />
                            )}
                          </button>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={onToggleMute}
                            aria-label={muted ? 'Unmute' : 'Mute'}
                            className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                          >
                            {muted || volume === 0 ? (
                              <VolumeX className="w-4 h-4" aria-hidden="true" />
                            ) : (
                              <Volume2 className="w-4 h-4" aria-hidden="true" />
                            )}
                          </button>
                          <input
                            type="range"
                            min={0}
                            max={1}
                            step={0.02}
                            value={muted ? 0 : volume}
                            onChange={(e) => onChangeVolume?.(Number(e.target.value))}
                            aria-label="Music volume"
                            className="w-24 accent-cyan-500 cursor-pointer"
                          />
                          <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 w-8 text-right">
                            {muted ? '0%' : `${Math.round(volume * 100)}%`}
                          </span>
                        </div>
                      </div>

                      {/* Secondary row: Speed, Repeat state label, Web Embed & mini-player tip */}
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/70 dark:border-slate-800">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400 mr-1">
                            <Gauge className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Speed</span>
                          </span>
                          {[0.75, 1, 1.25, 1.5, 2].map((rate) => {
                            const active = speed === rate;
                            return (
                              <button
                                key={rate}
                                type="button"
                                onClick={() => onChangeSpeed?.(rate)}
                                aria-pressed={active}
                                className={`px-2 py-1 rounded-lg text-[11px] font-bold font-mono border transition-colors cursor-pointer ${
                                  active
                                    ? 'accent-soft-box'
                                    : 'bg-slate-100 dark:bg-slate-800 border-transparent text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                                }`}
                              >
                                {rate}x
                              </button>
                            );
                          })}
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-[11px] text-slate-500 dark:text-slate-400">
                            {repeatMode === 'one'
                              ? 'Repeating track'
                              : repeatMode === 'all'
                                ? 'Repeating queue'
                                : shuffle
                                  ? 'Shuffle on'
                                  : 'Drag mini player anywhere when browsing'}
                          </span>
                          {activeTrack.embedUrl && (
                            <button
                              type="button"
                              onClick={onToggleForceEmbed}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-[11px] font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                              title="Render this link inside an embedded web frame"
                            >
                              <MonitorPlay className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Web Embed</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                ) : (
                  <p className="text-sm text-slate-500 dark:text-slate-400 py-4">
                    Upload an audio file or paste a Spotify, YouTube, SoundCloud, or audio stream link below to start listening. Audio files continue playing while you play games.
                  </p>
                )}
              </div>

              {/* Upload Audio File + Paste Music Link */}
              <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-white/10 card-cinema space-y-5">
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragActive(true);
                  }}
                  onDragLeave={() => setDragActive(false)}
                  onDrop={handleDrop}
                  className={`rounded-xl border-2 border-dashed p-5 text-center transition-colors ${
                    dragActive
                      ? 'border-cyan-500 bg-cyan-500/10'
                      : 'border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/60'
                  }`}
                >
                  <Upload className="w-6 h-6 accent-fg mx-auto" aria-hidden="true" />
                  <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Upload Audio Files
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    Drop MP3, WAV, OGG, M4A, FLAC, or AAC files here, or browse from your device.
                  </p>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="mt-3 inline-flex items-center gap-2 px-4 py-2 min-h-[38px] rounded-xl accent-solid-btn text-xs font-bold cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Choose Audio File(s)</span>
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="audio/*,.mp3,.wav,.ogg,.m4a,.flac,.aac"
                    multiple
                    onChange={(e) => {
                      if (e.target.files?.length) onAddFiles?.(e.target.files);
                      e.target.value = '';
                    }}
                    className="hidden"
                  />
                </div>

                <form onSubmit={handleLinkSubmit} className="space-y-3 pt-1">
                  <div className="text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                    <Link2 className="w-3.5 h-3.5 accent-fg" aria-hidden="true" />
                    <span>Play from Spotify, YouTube, SoundCloud, Apple Music, or any Music URL</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <input
                      type="text"
                      value={linkInput}
                      onChange={(e) => setLinkInput(e.target.value)}
                      placeholder="https://open.spotify.com/track/... or YouTube URL"
                      aria-label="Music URL"
                      className="sm:col-span-2 px-3.5 py-2 min-h-[40px] text-xs sm:text-sm rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                    />
                    <input
                      type="text"
                      value={titleInput}
                      onChange={(e) => setTitleInput(e.target.value)}
                      placeholder="Track name (optional)"
                      aria-label="Optional track title"
                      className="px-3.5 py-2 min-h-[40px] text-xs sm:text-sm rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-5 py-2 min-h-[40px] rounded-xl accent-solid-btn text-xs sm:text-sm font-bold cursor-pointer"
                  >
                    Load &amp; Play Link
                  </button>
                </form>
              </div>
            </div>

            {/* Right Column: Queue / Playlist */}
            <div className="lg:col-span-5 p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-white/10 card-cinema space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-50">
                    Session Playlist
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {tracks.length} {tracks.length === 1 ? 'track' : 'tracks'} queued
                  </p>
                </div>

                {tracks.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearTracks}
                    className="text-xs font-semibold text-rose-500 hover:underline cursor-pointer"
                  >
                    Clear Queue
                  </button>
                )}
              </div>

              {tracks.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-500 dark:text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                  Your playlist is empty. Added links stay saved here automatically.
                </div>
              ) : (
                <ul className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden max-h-[460px] overflow-y-auto">
                  {tracks.map((track) => {
                    const current = activeTrack?.id === track.id;
                    return (
                      <li
                        key={track.id}
                        className={`flex items-center justify-between gap-2 px-3.5 py-2.5 transition-colors ${
                          current
                            ? 'bg-cyan-500/10 dark:bg-cyan-500/12'
                            : 'bg-white dark:bg-slate-950/60 hover:bg-slate-50 dark:hover:bg-slate-900'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => onSelectTrack?.(track.id)}
                          className="flex-1 min-w-0 text-left flex items-center gap-3 cursor-pointer"
                        >
                          <span
                            className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                              current
                                ? 'accent-solid-btn'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            {current && isPlaying ? (
                              <Pause className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                            ) : (
                              <Play className="w-3.5 h-3.5 fill-current ml-0.5" aria-hidden="true" />
                            )}
                          </span>
                          <div className="min-w-0">
                            <div className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                              {track.title}
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                              {track.provider}
                            </div>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => onRemoveTrack?.(track.id)}
                          aria-label={`Remove ${track.title}`}
                          className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </motion.div>
        ) : activeTab === 'ai' ? (
          <motion.div
            key="misc-ai"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          >
            <SiteAiGuide
              onChangeTab={onChangeTab}
              onNavigate={onNavigate}
            />
          </motion.div>
        ) : activeTab === 'request' ? (
          <motion.div
            key="misc-request"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-2xl"
          >
            <div className="p-6 sm:p-7 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-white/10 card-cinema space-y-5">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-50">
                  Request a Game
                </h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                  Want a game added to Recess Arcade? Send the title and optional embed or thumbnail link straight to the owner queue.
                </p>
              </div>

              {!authUser ? (
                <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-center space-y-3">
                  <p className="text-sm text-slate-700 dark:text-slate-300">
                    Sign in to your Recess Arcade account to submit a game request.
                  </p>
                  {onOpenAccount && (
                    <button
                      type="button"
                      onClick={onOpenAccount}
                      className="px-5 py-2.5 min-h-[42px] rounded-xl accent-solid-btn text-sm font-bold cursor-pointer"
                    >
                      Sign In to Request a Game
                    </button>
                  )}
                </div>
              ) : (
                <form onSubmit={handleSubmitGameRequest} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="req-game-title" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        Game Title *
                      </label>
                      <input
                        id="req-game-title"
                        type="text"
                        required
                        maxLength={80}
                        value={reqTitle}
                        onChange={(e) => setReqTitle(e.target.value)}
                        placeholder="e.g. Slope 2"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
                      />
                    </div>
                    <div>
                      <label htmlFor="req-game-category" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        Category
                      </label>
                      <input
                        id="req-game-category"
                        type="text"
                        maxLength={40}
                        value={reqCategory}
                        onChange={(e) => setReqCategory(e.target.value)}
                        placeholder="Action, Shooter, Sandbox..."
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="req-game-url" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      Embed / Play URL (optional)
                    </label>
                    <input
                      id="req-game-url"
                      type="text"
                      maxLength={1000}
                      value={reqUrl}
                      onChange={(e) => setReqUrl(e.target.value)}
                      placeholder="https://..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
                    />
                  </div>

                  <div>
                    <label htmlFor="req-game-thumb" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      Cover Image URL (optional)
                    </label>
                    <input
                      id="req-game-thumb"
                      type="text"
                      maxLength={500}
                      value={reqThumb}
                      onChange={(e) => setReqThumb(e.target.value)}
                      placeholder="https://..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
                    />
                  </div>

                  <div>
                    <label htmlFor="req-game-notes" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      Notes (optional)
                    </label>
                    <textarea
                      id="req-game-notes"
                      rows={3}
                      maxLength={400}
                      value={reqNotes}
                      onChange={(e) => setReqNotes(e.target.value)}
                      placeholder="Any mirror details or why players would love it..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500/40 resize-none"
                    />
                  </div>

                  {reqFeedback && (
                    <div
                      className={`px-3.5 py-2.5 rounded-xl text-xs font-semibold border ${
                        reqFeedback.type === 'success'
                          ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                          : 'bg-rose-500/15 border-rose-500/30 text-rose-700 dark:text-rose-300'
                      }`}
                    >
                      {reqFeedback.text}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={reqSubmitting}
                    className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[42px] rounded-xl accent-solid-btn text-sm font-bold cursor-pointer disabled:opacity-60"
                  >
                    <Send className="w-4 h-4" aria-hidden="true" />
                    <span>{reqSubmitting ? 'Submitting...' : 'Submit Request'}</span>
                  </button>
                </form>
              )}
            </div>
          </motion.div>
        ) : activeTab === 'news' ? (
          <motion.div
            key="misc-news"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-4"
          >
            {[...customNewsPosts, ...NEWS_UPDATES].map((entry, idx) => (
              <motion.article
                key={entry.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: Math.min(idx, 5) * 0.04 }}
                className="p-6 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-white/10 card-cinema space-y-3"
              >
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-semibold accent-fg">{entry.date}</span>
                  <span aria-hidden="true">·</span>
                  <span>{entry.area}</span>
                  {entry.isCloudPost && (
                    <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-700 dark:text-amber-300 text-[10px] font-bold uppercase tracking-wider">
                      Official Update
                    </span>
                  )}
                </div>
                <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-50">
                  {entry.title}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {entry.summary}
                </p>
                {Array.isArray(entry.items) && entry.items.length > 0 && (
                  <ul className="pt-1 space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 list-disc list-inside">
                    {entry.items.map((line, lineIdx) => (
                      <li key={lineIdx}>{line}</li>
                    ))}
                  </ul>
                )}
              </motion.article>
            ))}
          </motion.div>
        ) : (
          <motion.div
            key="misc-tools"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-8"
          >
            {/* Tab Cloak Utility */}
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900/85 border border-slate-200 dark:border-white/10 card-cinema">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-600 dark:text-cyan-400 flex items-center justify-center shrink-0">
                  <EyeOff className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-50">
                    Tab Cloak
                  </h2>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                    Instantly rename your browser tab title and icon. Reset anytime in Settings → Reset Settings to Default.
                  </p>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {TAB_CLOAK_PRESETS.map((preset) => {
                  const active = tabCloak === preset.id;
                  return (
                    <motion.button
                      key={preset.id}
                      type="button"
                      whileTap={{ scale: 0.97 }}
                      onClick={() => onChangeCloak(preset.id)}
                      aria-pressed={active}
                      className={`flex items-center justify-between gap-3 px-4 py-3 min-h-[48px] rounded-xl border text-left transition-colors cursor-pointer ${
                        active
                          ? 'accent-soft-box shadow-xs'
                          : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <span className="text-sm font-semibold truncate">{preset.label}</span>
                      {active && <Check className="w-4 h-4 shrink-0" aria-hidden="true" />}
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* Quick Launch Directory */}
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900/85 border border-slate-200 dark:border-white/10 space-y-5 card-cinema">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-50">
                  Quick Game Directory
                </h2>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                  {sortedGames.length} {sortedGames.length === 1 ? 'Title' : 'Titles'}
                </span>
              </div>

              <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                {sortedGames.map((game, idx) => (
                  <div
                    key={game.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3.5 bg-white dark:bg-slate-950/60 hover:bg-slate-50 dark:hover:bg-slate-900/80 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-7 text-xs font-mono font-bold text-slate-400 tabular-nums shrink-0">
                        #{idx + 1}
                      </span>
                      <div className="min-w-0">
                        <div className="font-display text-sm font-semibold text-slate-900 dark:text-slate-50 truncate">
                          {game.titleStyle === 'glitch-red' ? (
                            <span className="glitch-title-red" aria-label={game.title}>
                              {game.displayTitle || game.title}
                            </span>
                          ) : (
                            game.title
                          )}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {game.category} · {game.players} · {game.difficulty}
                        </div>
                      </div>
                    </div>

                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={() => onPlayGame(game)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 min-h-[34px] rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold transition-colors cursor-pointer shrink-0 self-start sm:self-auto"
                    >
                      <Play className="w-3 h-3 fill-current" aria-hidden="true" />
                      <span>Play</span>
                    </motion.button>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
