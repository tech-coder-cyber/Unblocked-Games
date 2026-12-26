const THEME_KEY = 'recess_theme';
const FAVORITES_KEY = 'recess_favorites';
const RECENT_KEY = 'recess_recent';
const CLOAK_KEY = 'recess_tab_cloak';
const PREFS_KEY = 'recess_prefs';
const PLAYLISTS_KEY = 'recess_playlists_v1';
const PROGRESS_KEY = 'recess_player_progress_v1';
const PROXY_BOOKMARKS_KEY = 'recess_proxy_bookmarks_v1';
const PROXY_HISTORY_KEY = 'recess_proxy_history_v1';

export const TAB_CLOAK_PRESETS = [
  {
    id: 'default',
    label: 'Recess Arcade (Default)',
    title: 'Recess Arcade — Unblocked Browser Games',
    icon: '',
  },
  {
    id: 'classroom',
    label: 'Google Classroom',
    title: 'Home - Classroom',
    icon: 'https://ssl.gstatic.com/classroom/favicon.png',
  },
  {
    id: 'docs',
    label: 'Google Docs',
    title: 'Untitled document - Google Docs',
    icon: 'https://ssl.gstatic.com/docs/documents/images/kix-favicon7.ico',
  },
  {
    id: 'drive',
    label: 'Google Drive',
    title: 'My Drive - Google Drive',
    icon: 'https://ssl.gstatic.com/images/branding/product/1x/drive_2020q4_32dp.png',
  },
];

export const ACCENT_PRESETS = [
  { id: 'cyan', label: 'Ocean Cyan', swatch: '#06b6d4' },
  { id: 'emerald', label: 'Arcade Emerald', swatch: '#10b981' },
  { id: 'violet', label: 'Electric Violet', swatch: '#8b5cf6' },
  { id: 'amber', label: 'Solar Amber', swatch: '#f59e0b' },
];

export const VISUAL_QUALITY_PRESETS = [
  {
    id: 'low',
    label: 'Ultra-Low (Max FPS)',
    badge: '60+ FPS Lock',
    description: 'Flat solid UI with zero blur, shadows, gradients, particles, hover lifts, or animations for maximum 60+ FPS on very low-end devices.',
  },
  {
    id: 'balanced',
    label: 'Balanced',
    badge: 'Mid-Range',
    description: 'Smooth glass depth, balanced spotlight lighting, and crisp artwork.',
  },
  {
    id: 'high',
    label: 'High',
    badge: 'Strong PC',
    description: 'Deeper frosted glass, vibrant dual spotlights, and high-DPI canvas detail.',
  },
  {
    id: 'ultra',
    label: 'Ultra',
    badge: '4K Rig',
    description: 'Maximum pixel crispness, interactive volumetric lighting, and cinema bloom.',
  },
];

export const STAGE_RESOLUTION_PRESETS = [
  { id: 'auto', label: 'Native Fit', detail: 'Matches your screen automatically' },
  { id: '720p', label: '720p HD', detail: '1280×720 lightweight render scale', height: 720 },
  { id: '1080p', label: '1080p FHD', detail: '1920×1080 sharp standard render', height: 1080 },
  { id: '1440p', label: '1440p QHD', detail: '2560×1440 high-resolution scale', height: 1440 },
  { id: '4k', label: '4K UHD', detail: '3840×2160 maximum detail scale', height: 2160 },
];

export const PANIC_URL_PRESETS = [
  { label: 'Google Classroom', url: 'https://classroom.google.com' },
  { label: 'Google Docs', url: 'https://docs.google.com' },
  { label: 'Google Drive', url: 'https://drive.google.com' },
  { label: 'Khan Academy', url: 'https://www.khanacademy.org' },
];

const MUSIC_DOCK_POS_KEY = 'recess_music_dock_pos_v1';

let cachedDetectedQuality = null;

function probeGpuRenderer() {
  if (typeof document === 'undefined') return '';
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    const gl =
      canvas.getContext('webgl', { powerPreference: 'default', failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext('experimental-webgl');
    if (!gl) return '';
    let renderer = '';
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (ext) {
      renderer = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '');
    } else {
      renderer = String(gl.getParameter(gl.RENDERER) || '');
    }
    const lose = gl.getExtension('WEBGL_lose_context');
    if (lose) lose.loseContext();
    return renderer;
  } catch {
    return '';
  }
}

export function detectDeviceQuality() {
  if (cachedDetectedQuality) return cachedDetectedQuality;
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return {
      quality: 'balanced',
      label: 'Balanced',
      reason: 'Standard desktop profile',
      cores: null,
      memory: null,
      renderer: '',
    };
  }

  const cores = typeof navigator.hardwareConcurrency === 'number' ? navigator.hardwareConcurrency : null;
  const memory = typeof navigator.deviceMemory === 'number' ? navigator.deviceMemory : null;
  const prefersReduced =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData = Boolean(navigator.connection && navigator.connection.saveData);
  const renderer = probeGpuRenderer();
  const gpu = renderer.toLowerCase();

  const isSoftwareGpu = /swiftshader|llvmpipe|software|microsoft basic render|warp|subzero/.test(gpu);
  const isWeakGpu =
    /mali-4|mali-t|mali-g3|mali-g5|adreno\s*(3|4|50|51|53|61)|powervr|intel.*(hd graphics|uhd graphics 600|uhd graphics 605|atom|celeron|pentium)|videocore/.test(
      gpu
    );
  const isVeryStrongGpu =
    /nvidia.*(rtx|gtx\s*(108|166|165|20|30|40|50)|titan|quadro rtx)|radeon\s*(rx\s*(6|7|8|9|5700)|pro w|vega 64)|apple\s*m[2-9]\s*(pro|max|ultra)|apple\s*m[3-9]|arc\s*a7/.test(
      gpu
    );
  const isStrongGpu =
    isVeryStrongGpu ||
    /nvidia.*gtx|radeon\s*rx|apple\s*m[1-9]|intel.*iris xe|arc\s*a/.test(gpu);

  let quality = 'balanced';
  let reason = 'Standard mid-range hardware';

  if (prefersReduced) {
    quality = 'low';
    reason = 'System reduced-motion preference enabled';
  } else if (saveData) {
    quality = 'low';
    reason = 'Data-saver / low-power mode detected';
  } else if (isSoftwareGpu) {
    quality = 'low';
    reason = 'Software renderer detected (no GPU acceleration)';
  } else if (
    (memory !== null && memory <= 2) ||
    (cores !== null && cores <= 2) ||
    (memory !== null && memory <= 4 && cores !== null && cores <= 4)
  ) {
    quality = 'low';
    reason = 'Low-end CPU/RAM detected — locked for max FPS';
  } else if (
    isWeakGpu &&
    ((memory !== null && memory <= 4) || (cores !== null && cores <= 4))
  ) {
    quality = 'low';
    reason = 'Entry-level integrated GPU detected — locked for max FPS';
  } else if (
    !isWeakGpu &&
    ((isVeryStrongGpu && (cores === null || cores >= 8) && (memory === null || memory >= 8)) ||
      (cores !== null && cores >= 12 && (memory === null || memory >= 8) && isStrongGpu) ||
      (cores !== null && cores >= 16 && (memory === null || memory >= 8)))
  ) {
    quality = 'ultra';
    reason = 'High-end CPU/GPU rig detected';
  } else if (
    !isWeakGpu &&
    ((isStrongGpu && (cores === null || cores >= 6) && (memory === null || memory >= 8)) ||
      (cores !== null && cores >= 8 && (memory === null || memory >= 8)))
  ) {
    quality = 'high';
    reason = 'Strong hardware detected';
  }

  const label = VISUAL_QUALITY_PRESETS.find((p) => p.id === quality)?.label || quality;
  cachedDetectedQuality = { quality, label, reason, cores, memory, renderer };
  return cachedDetectedQuality;
}

export function getMusicDockPos() {
  try {
    const raw = localStorage.getItem(MUSIC_DOCK_POS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed.x === 'number' &&
      Number.isFinite(parsed.x) &&
      typeof parsed.y === 'number' &&
      Number.isFinite(parsed.y)
    ) {
      return { x: parsed.x, y: parsed.y };
    }
  } catch {
    // Ignore storage errors
  }
  return null;
}

export function saveMusicDockPos(pos) {
  if (!pos || !Number.isFinite(pos.x) || !Number.isFinite(pos.y)) return;
  try {
    localStorage.setItem(
      MUSIC_DOCK_POS_KEY,
      JSON.stringify({ x: Math.round(pos.x), y: Math.round(pos.y) })
    );
  } catch {
    // Ignore storage errors
  }
}

export const DEFAULT_PREFS = {
  accent: 'cyan',
  startScreen: 'home',
  gridDensity: 'comfortable',
  visualQuality: 'balanced',
  visualQualityAuto: true,
  stageResolution: 'auto',
  spotlightGlow: true,
  showDescriptions: true,
  showTopStrip: true,
  reducedMotion: false,
  soundEffects: true,
  soundVolume: 0.5,
  panicEnabled: false,
  panicUrl: 'https://classroom.google.com',
};

const VALID_ACCENTS = new Set(ACCENT_PRESETS.map((a) => a.id));
const VALID_QUALITIES = new Set(VISUAL_QUALITY_PRESETS.map((q) => q.id));
const VALID_STAGE_RES = new Set(STAGE_RESOLUTION_PRESETS.map((r) => r.id));

export function normalizePanicUrl(value) {
  const raw = String(value || '').trim();
  if (!raw) return DEFAULT_PREFS.panicUrl;
  try {
    const parsed = new URL(raw.startsWith('http://') || raw.startsWith('https://') ? raw : `https://${raw}`);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
  } catch {
    // Fallback to default
  }
  return DEFAULT_PREFS.panicUrl;
}

export function normalizePrefs(input) {
  const src = input && typeof input === 'object' ? input : {};
  const detectedQuality = detectDeviceQuality().quality;
  const rawVol = Number(src.soundVolume);
  const soundVolume = Number.isFinite(rawVol) ? Math.min(1, Math.max(0, rawVol)) : DEFAULT_PREFS.soundVolume;
  const visualQualityAuto =
    typeof src.visualQualityAuto === 'boolean'
      ? src.visualQualityAuto
      : !VALID_QUALITIES.has(src.visualQuality);
  const visualQuality = visualQualityAuto
    ? detectedQuality
    : VALID_QUALITIES.has(src.visualQuality)
      ? src.visualQuality
      : detectedQuality;
  return {
    accent: VALID_ACCENTS.has(src.accent) ? src.accent : DEFAULT_PREFS.accent,
    startScreen: src.startScreen === 'catalog' ? 'catalog' : 'home',
    gridDensity: src.gridDensity === 'compact' ? 'compact' : 'comfortable',
    visualQuality,
    visualQualityAuto,
    stageResolution: VALID_STAGE_RES.has(src.stageResolution) ? src.stageResolution : DEFAULT_PREFS.stageResolution,
    spotlightGlow: typeof src.spotlightGlow === 'boolean' ? src.spotlightGlow : visualQuality !== 'low',
    showDescriptions: typeof src.showDescriptions === 'boolean' ? src.showDescriptions : DEFAULT_PREFS.showDescriptions,
    showTopStrip: typeof src.showTopStrip === 'boolean' ? src.showTopStrip : DEFAULT_PREFS.showTopStrip,
    reducedMotion: typeof src.reducedMotion === 'boolean' ? src.reducedMotion : DEFAULT_PREFS.reducedMotion,
    soundEffects: typeof src.soundEffects === 'boolean' ? src.soundEffects : DEFAULT_PREFS.soundEffects,
    soundVolume,
    panicEnabled: typeof src.panicEnabled === 'boolean' ? src.panicEnabled : DEFAULT_PREFS.panicEnabled,
    panicUrl: normalizePanicUrl(src.panicUrl),
  };
}

export function getUserPrefs() {
  const detected = detectDeviceQuality().quality;
  const fallback = {
    ...DEFAULT_PREFS,
    visualQuality: detected,
    visualQualityAuto: true,
    spotlightGlow: detected !== 'low',
  };
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return fallback;
    return normalizePrefs(JSON.parse(raw));
  } catch {
    return fallback;
  }
}

export function applyUserPrefs(prefs) {
  const safe = normalizePrefs(prefs);
  document.documentElement.dataset.accent = safe.accent;
  document.documentElement.dataset.quality = safe.visualQuality;
  document.documentElement.dataset.spotlight = safe.spotlightGlow ? 'on' : 'off';
  document.documentElement.classList.toggle('reduce-motion', Boolean(safe.reducedMotion));
}

export function saveUserPrefs(nextPrefs) {
  const safe = normalizePrefs(nextPrefs);
  applyUserPrefs(safe);
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(safe));
  } catch {
    // Ignore storage write errors
  }
  return safe;
}

export function getInitialTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') {
      return saved;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'dark';
}

export function applyTheme(theme) {
  const isDark = theme === 'dark';
  document.documentElement.classList.toggle('dark', isDark);
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Ignore storage write errors
  }
}

export function getInitialCloak() {
  try {
    const saved = localStorage.getItem(CLOAK_KEY);
    if (TAB_CLOAK_PRESETS.some((p) => p.id === saved)) {
      return saved;
    }
  } catch {
    // Ignore storage errors
  }
  return 'default';
}

export function applyTabCloak(presetId) {
  const preset = TAB_CLOAK_PRESETS.find((p) => p.id === presetId) || TAB_CLOAK_PRESETS[0];
  document.title = preset.title;

  let linkEl = document.querySelector("link[rel~='icon']");
  if (!linkEl) {
    linkEl = document.createElement('link');
    linkEl.rel = 'icon';
    document.head.appendChild(linkEl);
  }
  linkEl.href = preset.icon || '/pwa-192x192.png';

  try {
    localStorage.setItem(CLOAK_KEY, preset.id);
  } catch {
    // Ignore storage errors
  }
}

export function getFavorites() {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

export function saveFavorites(ids) {
  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage write errors
  }
}

export function getRecentGames() {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? parsed.filter((item) => item && typeof item.id === 'string')
      : [];
  } catch {
    return [];
  }
}

export function recordRecentGame(gameId) {
  const existing = getRecentGames().filter((entry) => entry && entry.id !== gameId);
  const updated = [{ id: gameId, playedAt: Date.now() }, ...existing].slice(0, 12);
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage write errors
  }
  return updated;
}

// =========================================================================
// CUSTOM PLAYLISTS & FOLDERS
// =========================================================================

export function sanitizePlaylists(list) {
  if (!Array.isArray(list)) return [];
  const out = [];
  const seen = new Set();
  for (const item of list) {
    if (!item || typeof item !== 'object') continue;
    const rawId = String(item.id || '').trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48);
    const name = String(item.name || '').trim().slice(0, 40);
    if (!rawId || !name || seen.has(rawId)) continue;
    seen.add(rawId);
    const gameIds = Array.isArray(item.gameIds)
      ? Array.from(new Set(item.gameIds.filter((g) => typeof g === 'string' && g.trim()).map((g) => g.trim().slice(0, 64)))).slice(0, 100)
      : [];
    out.push({ id: rawId, name, gameIds });
    if (out.length >= 20) break;
  }
  return out;
}

export function getPlaylists() {
  try {
    const raw = localStorage.getItem(PLAYLISTS_KEY);
    if (!raw) return [];
    return sanitizePlaylists(JSON.parse(raw));
  } catch {
    return [];
  }
}

export function savePlaylists(list) {
  const safe = sanitizePlaylists(list);
  try {
    localStorage.setItem(PLAYLISTS_KEY, JSON.stringify(safe));
  } catch {
    // Ignore storage write errors
  }
  return safe;
}

// =========================================================================
// DAILY PLAY STREAKS, XP, LEVELS & BADGES
// =========================================================================

export function getLocalDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getYesterdayKey() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return getLocalDateKey(d);
}

export const DEFAULT_PROGRESS = {
  streakDays: 0,
  lastPlayDate: '',
  xp: 0,
  gamesPlayedCount: 0,
};

export function normalizePlayerProgress(input) {
  const src = input && typeof input === 'object' ? input : {};
  const streakDays = Math.min(10000, Math.max(0, Math.floor(Number(src.streakDays) || 0)));
  const xp = Math.min(10000000, Math.max(0, Math.floor(Number(src.xp) || 0)));
  const gamesPlayedCount = Math.min(1000000, Math.max(0, Math.floor(Number(src.gamesPlayedCount) || 0)));
  const lastPlayDate = typeof src.lastPlayDate === 'string' ? src.lastPlayDate.slice(0, 16) : '';
  return { streakDays, lastPlayDate, xp, gamesPlayedCount };
}

export function getPlayerProgress() {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS };
    return normalizePlayerProgress(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export function savePlayerProgress(progress) {
  const safe = normalizePlayerProgress(progress);
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(safe));
  } catch {
    // Ignore storage write errors
  }
  return safe;
}

export function recordPlayProgress(xpGain = 15) {
  const curr = getPlayerProgress();
  const today = getLocalDateKey();
  const yesterday = getYesterdayKey();

  let streakDays = curr.streakDays;
  let bonusXp = 0;

  if (curr.lastPlayDate === today) {
    streakDays = Math.max(1, curr.streakDays);
  } else if (curr.lastPlayDate === yesterday) {
    streakDays = curr.streakDays + 1;
    bonusXp = 25;
  } else {
    streakDays = 1;
    bonusXp = 10;
  }

  return savePlayerProgress({
    streakDays,
    lastPlayDate: today,
    xp: curr.xp + xpGain + bonusXp,
    gamesPlayedCount: curr.gamesPlayedCount + 1,
  });
}

export function getLevelFromXp(xp = 0) {
  const safeXp = Math.max(0, Math.floor(Number(xp) || 0));
  const xpPerLevel = 150;
  const level = Math.floor(safeXp / xpPerLevel) + 1;
  const currentXp = safeXp % xpPerLevel;
  const progressPct = Math.round((currentXp / xpPerLevel) * 100);
  return { level, currentXp, xpPerLevel, progressPct, totalXp: safeXp };
}

export const BADGE_DEFINITIONS = [
  { id: 'first-play', title: 'First Launch', description: 'Played your first game' },
  { id: 'streak-3', title: '3-Day Streak', description: 'Played 3 days in a row' },
  { id: 'streak-7', title: 'Week Warrior', description: '7-day play streak' },
  { id: 'regular-10', title: 'Arcade Regular', description: 'Launched 10 games' },
  { id: 'collector-5', title: 'Curator', description: 'Starred 5+ favorites' },
  { id: 'playlist-1', title: 'Folder Pro', description: 'Created a custom playlist' },
  { id: 'xp-500', title: 'High Roller', description: 'Earned 500+ XP' },
];

export function getEarnedBadges(progress, favoritesCount = 0, playlistsCount = 0) {
  const p = normalizePlayerProgress(progress);
  const earned = new Set();
  if (p.gamesPlayedCount >= 1) earned.add('first-play');
  if (p.streakDays >= 3) earned.add('streak-3');
  if (p.streakDays >= 7) earned.add('streak-7');
  if (p.gamesPlayedCount >= 10) earned.add('regular-10');
  if (favoritesCount >= 5) earned.add('collector-5');
  if (playlistsCount >= 1) earned.add('playlist-1');
  if (p.xp >= 500) earned.add('xp-500');
  return BADGE_DEFINITIONS.map((b) => ({ ...b, earned: earned.has(b.id) }));
}

// =========================================================================
// PROXY USER BOOKMARKS & HISTORY
// =========================================================================

function safeHttpUrl(raw) {
  try {
    const parsed = new URL(String(raw || '').trim());
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return parsed.href;
  } catch {
    // Ignore invalid
  }
  return '';
}

export function getProxyBookmarks() {
  try {
    const raw = localStorage.getItem(PROXY_BOOKMARKS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((item) => {
        const url = safeHttpUrl(item?.url);
        const label = String(item?.label || '').trim().slice(0, 32);
        if (!url || !label) return null;
        return { url, label };
      })
      .filter(Boolean)
      .slice(0, 16);
  } catch {
    return [];
  }
}

export function saveProxyBookmarks(list) {
  const clean = (Array.isArray(list) ? list : [])
    .map((item) => {
      const url = safeHttpUrl(item?.url);
      const label = String(item?.label || '').trim().slice(0, 32);
      if (!url || !label) return null;
      return { url, label };
    })
    .filter(Boolean)
    .slice(0, 16);
  try {
    localStorage.setItem(PROXY_BOOKMARKS_KEY, JSON.stringify(clean));
  } catch {
    // Ignore
  }
  return clean;
}

export function getProxyHistory() {
  try {
    const raw = localStorage.getItem(PROXY_HISTORY_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((item) => {
        const url = safeHttpUrl(item?.url);
        if (!url) return null;
        return {
          url,
          label: String(item?.label || url).trim().slice(0, 48),
          visitedAt: Number(item?.visitedAt) || Date.now(),
        };
      })
      .filter(Boolean)
      .slice(0, 20);
  } catch {
    return [];
  }
}

export function pushProxyHistory(url, label = '') {
  const safe = safeHttpUrl(url);
  if (!safe) return getProxyHistory();
  let hostLabel = label;
  if (!hostLabel) {
    try {
      hostLabel = new URL(safe).hostname.replace(/^www\./, '');
    } catch {
      hostLabel = safe;
    }
  }
  const existing = getProxyHistory().filter((item) => item.url !== safe);
  const next = [{ url: safe, label: hostLabel.slice(0, 48), visitedAt: Date.now() }, ...existing].slice(0, 20);
  try {
    localStorage.setItem(PROXY_HISTORY_KEY, JSON.stringify(next));
  } catch {
    // Ignore
  }
  return next;
}

export function clearProxyHistory() {
  try {
    localStorage.removeItem(PROXY_HISTORY_KEY);
  } catch {
    // Ignore
  }
  return [];
}

export function getSiteDataSummary() {
  let favoritesCount = 0;
  let recentCount = 0;
  let totalBytes = 0;

  try {
    favoritesCount = getFavorites().length;
    recentCount = getRecentGames().length;

    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key) continue;
      const val = localStorage.getItem(key) || '';
      totalBytes += (key.length + val.length) * 2;
    }

    for (let j = 0; j < sessionStorage.length; j++) {
      const sKey = sessionStorage.key(j);
      if (!sKey) continue;
      const sVal = sessionStorage.getItem(sKey) || '';
      totalBytes += (sKey.length + sVal.length) * 2;
    }
  } catch {
    // Ignore storage inspection errors
  }

  return {
    favoritesCount,
    recentCount,
    totalBytes,
  };
}

export function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

export function exportAllSiteData() {
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    theme: getInitialTheme(),
    tabCloak: getInitialCloak(),
    prefs: getUserPrefs(),
    favorites: getFavorites(),
    recent: getRecentGames(),
  };
}

export function importAllSiteData(rawInput) {
  const parsed = typeof rawInput === 'string' ? JSON.parse(rawInput) : rawInput;
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('Backup file must be a JSON object.');
  }

  const nextTheme = parsed.theme === 'light' ? 'light' : 'dark';
  const nextCloak = TAB_CLOAK_PRESETS.some((p) => p.id === parsed.tabCloak)
    ? parsed.tabCloak
    : 'default';
  const nextPrefs = normalizePrefs(parsed.prefs);
  const nextFavorites = Array.isArray(parsed.favorites)
    ? Array.from(new Set(parsed.favorites.filter((id) => typeof id === 'string')))
    : [];
  const nextRecent = Array.isArray(parsed.recent)
    ? parsed.recent
        .filter((r) => r && typeof r.id === 'string')
        .map((r) => ({ id: r.id, playedAt: Number(r.playedAt || Date.now()) }))
        .slice(0, 12)
    : [];

  applyTheme(nextTheme);
  applyTabCloak(nextCloak);
  saveUserPrefs(nextPrefs);
  saveFavorites(nextFavorites);
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(nextRecent));
  } catch {
    // Ignore storage errors
  }

  return {
    theme: nextTheme,
    tabCloak: nextCloak,
    prefs: nextPrefs,
    favorites: nextFavorites,
    recent: nextRecent,
  };
}

export function resetSettingsToDefault() {
  const defaultTheme = 'dark';
  const detected = detectDeviceQuality().quality;
  applyTheme(defaultTheme);
  applyTabCloak('default');
  const savedPrefs = saveUserPrefs({
    ...DEFAULT_PREFS,
    visualQuality: detected,
    visualQualityAuto: true,
    spotlightGlow: detected !== 'low',
  });
  return {
    theme: defaultTheme,
    tabCloak: 'default',
    prefs: savedPrefs,
  };
}

export function clearAllSiteData() {
  try {
    localStorage.clear();
    sessionStorage.clear();
  } catch {
    // Ignore storage clear errors
  }
  const detected = detectDeviceQuality().quality;
  const freshPrefs = {
    ...DEFAULT_PREFS,
    visualQuality: detected,
    visualQualityAuto: true,
    spotlightGlow: detected !== 'low',
  };
  applyTabCloak('default');
  applyUserPrefs(freshPrefs);
  const fallbackTheme = 'dark';
  document.documentElement.classList.add('dark');
  return {
    theme: fallbackTheme,
    prefs: freshPrefs,
  };
}
