const THEME_KEY = 'recess_theme';
const FAVORITES_KEY = 'recess_favorites';
const RECENT_KEY = 'recess_recent';
const CLOAK_KEY = 'recess_tab_cloak';
const PREFS_KEY = 'recess_prefs';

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
    label: 'Low (60 FPS Boost)',
    badge: '2–4 GB RAM',
    description: 'Zero blur, zero shadows, instant transitions — locked 60 FPS on Chromebooks and low-end devices.',
  },
  {
    id: 'balanced',
    label: 'Balanced',
    badge: 'Default',
    description: 'Smooth glass depth, balanced spotlight lighting, and crisp artwork.',
  },
  {
    id: 'high',
    label: 'High',
    badge: '1440p Crisp',
    description: 'Deeper frosted glass, vibrant dual spotlights, and high-DPI canvas detail.',
  },
  {
    id: 'ultra',
    label: 'Ultra',
    badge: '4K Cinema',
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

export const DEFAULT_PREFS = {
  accent: 'cyan',
  startScreen: 'home',
  gridDensity: 'comfortable',
  visualQuality: 'balanced',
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
  const rawVol = Number(src.soundVolume);
  const soundVolume = Number.isFinite(rawVol) ? Math.min(1, Math.max(0, rawVol)) : DEFAULT_PREFS.soundVolume;
  return {
    accent: VALID_ACCENTS.has(src.accent) ? src.accent : DEFAULT_PREFS.accent,
    startScreen: src.startScreen === 'catalog' ? 'catalog' : 'home',
    gridDensity: src.gridDensity === 'compact' ? 'compact' : 'comfortable',
    visualQuality: VALID_QUALITIES.has(src.visualQuality) ? src.visualQuality : DEFAULT_PREFS.visualQuality,
    stageResolution: VALID_STAGE_RES.has(src.stageResolution) ? src.stageResolution : DEFAULT_PREFS.stageResolution,
    spotlightGlow: typeof src.spotlightGlow === 'boolean' ? src.spotlightGlow : DEFAULT_PREFS.spotlightGlow,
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
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return { ...DEFAULT_PREFS };
    return normalizePrefs(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_PREFS };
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
  applyTheme(defaultTheme);
  applyTabCloak('default');
  const savedPrefs = saveUserPrefs({ ...DEFAULT_PREFS });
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
  applyTabCloak('default');
  applyUserPrefs(DEFAULT_PREFS);
  const fallbackTheme = 'dark';
  document.documentElement.classList.add('dark');
  return {
    theme: fallbackTheme,
    prefs: { ...DEFAULT_PREFS },
  };
}
