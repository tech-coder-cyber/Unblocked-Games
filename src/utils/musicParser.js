const SAVED_MUSIC_KEY = 'recess_music_links_v1';

const DIRECT_AUDIO_EXT_RE = /\.(mp3|wav|ogg|oga|m4a|aac|flac|opus|webm|m3u8)(\?.*)?$/i;

export function parseMusicSource(rawInput, customTitle = '') {
  const trimmed = String(rawInput || '').trim();
  if (!trimmed) {
    throw new Error('Enter a Spotify, YouTube, SoundCloud, or audio URL.');
  }

  // Handle spotify:track:... URI format
  const spotifyUriMatch = trimmed.match(/^spotify:(track|album|playlist|artist|episode|show):([a-zA-Z0-9]+)$/i);
  if (spotifyUriMatch) {
    const [, kind, id] = spotifyUriMatch;
    return {
      id: `sp-${kind}-${id}`,
      type: 'embed',
      provider: 'Spotify',
      title: customTitle.trim() || `Spotify ${kind.charAt(0).toUpperCase() + kind.slice(1)}`,
      sourceUrl: `https://open.spotify.com/${kind.toLowerCase()}/${id}`,
      embedUrl: `https://open.spotify.com/embed/${kind.toLowerCase()}/${id}?utm_source=generator&theme=0`,
      embedHeight: kind.toLowerCase() === 'track' || kind.toLowerCase() === 'episode' ? 152 : 352,
    };
  }

  let normalized = trimmed;
  if (!/^https?:\/\//i.test(normalized)) {
    normalized = `https://${normalized}`;
  }

  let parsed;
  try {
    parsed = new URL(normalized);
  } catch {
    throw new Error('Please enter a valid web or audio URL.');
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Only http(s) music links are supported.');
  }

  const host = parsed.hostname.toLowerCase().replace(/^www\./, '');

  // Spotify web links (supports optional /intl-xx/ prefix)
  if (host === 'open.spotify.com' || host === 'play.spotify.com') {
    const cleanPath = parsed.pathname.replace(/^\/intl-[a-z-]+/i, '');
    const spMatch = cleanPath.match(/^\/(track|album|playlist|artist|episode|show)\/([a-zA-Z0-9]+)/i);
    if (spMatch) {
      const [, kind, id] = spMatch;
      const lowerKind = kind.toLowerCase();
      return {
        id: `sp-${lowerKind}-${id}`,
        type: 'embed',
        provider: 'Spotify',
        title: customTitle.trim() || `Spotify ${lowerKind.charAt(0).toUpperCase() + lowerKind.slice(1)}`,
        sourceUrl: parsed.href,
        embedUrl: `https://open.spotify.com/embed/${lowerKind}/${id}?utm_source=generator&theme=0`,
        embedHeight: lowerKind === 'track' || lowerKind === 'episode' ? 152 : 352,
      };
    }
  }

  // YouTube & YouTube Music
  if (
    host === 'youtube.com' ||
    host === 'm.youtube.com' ||
    host === 'music.youtube.com' ||
    host === 'youtu.be'
  ) {
    let videoId = '';
    const listId = parsed.searchParams.get('list') || '';

    if (host === 'youtu.be') {
      videoId = parsed.pathname.replace(/^\/+/, '').split('/')[0] || '';
    } else if (parsed.pathname.startsWith('/shorts/')) {
      videoId = parsed.pathname.split('/')[2] || '';
    } else if (parsed.pathname.startsWith('/embed/')) {
      videoId = parsed.pathname.split('/')[2] || '';
    } else if (parsed.pathname.startsWith('/live/')) {
      videoId = parsed.pathname.split('/')[2] || '';
    } else {
      videoId = parsed.searchParams.get('v') || '';
    }

    if (videoId) {
      const listQuery = listId ? `&list=${encodeURIComponent(listId)}` : '';
      return {
        id: `yt-${videoId}`,
        type: 'embed',
        provider: host === 'music.youtube.com' ? 'YouTube Music' : 'YouTube',
        title: customTitle.trim() || `${host === 'music.youtube.com' ? 'YouTube Music' : 'YouTube'} (${videoId})`,
        sourceUrl: parsed.href,
        embedUrl: `https://www.youtube.com/embed/${encodeURIComponent(videoId)}?autoplay=1&rel=0${listQuery}`,
        embedHeight: 240,
      };
    }

    if (listId) {
      return {
        id: `yt-list-${listId}`,
        type: 'embed',
        provider: host === 'music.youtube.com' ? 'YouTube Music' : 'YouTube',
        title: customTitle.trim() || 'YouTube Playlist',
        sourceUrl: parsed.href,
        embedUrl: `https://www.youtube.com/embed/videoseries?list=${encodeURIComponent(listId)}&autoplay=1`,
        embedHeight: 240,
      };
    }
  }

  // SoundCloud
  if (host === 'soundcloud.com' || host === 'm.soundcloud.com' || host === 'on.soundcloud.com') {
    const slug = parsed.pathname.split('/').filter(Boolean).slice(-1)[0] || 'SoundCloud Track';
    return {
      id: `sc-${Date.now()}`,
      type: 'embed',
      provider: 'SoundCloud',
      title: customTitle.trim() || decodeURIComponent(slug).replace(/[-_]+/g, ' '),
      sourceUrl: parsed.href,
      embedUrl: `https://w.soundcloud.com/player/?url=${encodeURIComponent(parsed.href)}&color=%2306b6d4&auto_play=true&hide_related=true&show_comments=false&show_user=true&show_reposts=false`,
      embedHeight: 166,
    };
  }

  // Apple Music
  if (host === 'music.apple.com') {
    const embedUrl = `https://embed.music.apple.com${parsed.pathname}${parsed.search}`;
    const slug = parsed.pathname.split('/').filter(Boolean).slice(-2, -1)[0] || 'Apple Music';
    return {
      id: `am-${Date.now()}`,
      type: 'embed',
      provider: 'Apple Music',
      title: customTitle.trim() || decodeURIComponent(slug).replace(/[-_]+/g, ' '),
      sourceUrl: parsed.href,
      embedUrl,
      embedHeight: 175,
    };
  }

  // Direct audio file or stream URL
  if (DIRECT_AUDIO_EXT_RE.test(parsed.pathname + parsed.search)) {
    const fileLabel = decodeURIComponent(parsed.pathname.split('/').pop() || 'Audio Stream');
    return {
      id: `audio-url-${Date.now()}`,
      type: 'audio',
      provider: 'Audio Stream',
      title: customTitle.trim() || fileLabel,
      sourceUrl: parsed.href,
      audioUrl: parsed.href,
    };
  }

  // Generic music link: try native audio first with 1-click iframe switch available
  const cleanHost = host;
  const lastSeg = parsed.pathname.split('/').filter(Boolean).pop();
  const fallbackTitle = lastSeg
    ? `${cleanHost} · ${decodeURIComponent(lastSeg).slice(0, 32)}`
    : cleanHost;

  return {
    id: `link-${Date.now()}`,
    type: 'audio',
    provider: 'Web Audio / Link',
    title: customTitle.trim() || fallbackTitle,
    sourceUrl: parsed.href,
    audioUrl: parsed.href,
    embedUrl: parsed.href,
    embedHeight: 280,
  };
}

export function getSavedMusicLinks() {
  try {
    const raw = window.localStorage.getItem(SAVED_MUSIC_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((t) => t && typeof t.id === 'string' && typeof t.title === 'string') : [];
  } catch {
    return [];
  }
}

export function saveMusicLinks(tracks) {
  try {
    const persistable = tracks.filter((t) => !t.isLocalFile).slice(0, 30);
    window.localStorage.setItem(SAVED_MUSIC_KEY, JSON.stringify(persistable));
  } catch {
    // ignore storage errors
  }
}

export function formatAudioTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}
