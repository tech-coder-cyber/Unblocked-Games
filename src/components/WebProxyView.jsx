import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  RotateCw,
  Globe,
  BookOpen,
  Monitor,
  ExternalLink,
  Search,
  Lock,
  X,
  AlertTriangle,
  Home,
  Columns2,
  Plus,
  Bookmark,
  History,
  Trash2,
} from 'lucide-react';
import {
  clearProxyHistory,
  getProxyBookmarks,
  getProxyHistory,
  pushProxyHistory,
  saveProxyBookmarks,
} from '../utils/storage.js';

const QUICK_BOOKMARKS = [
  { label: 'now.gg', url: 'https://now.gg/' },
  { label: 'CrazyGames', url: 'https://www.crazygames.com/' },
  { label: 'Poki', url: 'https://poki.com/' },
  { label: 'DuckDuckGo', url: 'https://html.duckduckgo.com/html/' },
];

const HOME_URL = 'https://now.gg/';

function resolveAddressInput(rawInput) {
  const trimmed = rawInput.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^[a-z0-9.-]+\.[a-z]{2,}(\/.*)?$/i.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return `https://html.duckduckgo.com/html/?q=${encodeURIComponent(trimmed)}`;
}

const SRCDOC_PATH_ARTIFACT_RE = /(?:^|\/)(?:about:srcdoc|t:srcdoc|srcdoc|cdoc)(?:\/|$)/i;

function isBogusSrcDocUrl(rawUrl, baseUrl = '') {
  if (!rawUrl || typeof rawUrl !== 'string') return true;
  const trimmed = rawUrl.trim();
  if (!trimmed || /^about:/i.test(trimmed)) return true;
  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    return true;
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return true;
  const nextPath = parsed.pathname.toLowerCase();
  if (!SRCDOC_PATH_ARTIFACT_RE.test(nextPath)) return false;
  if (baseUrl) {
    try {
      const basePath = new URL(baseUrl).pathname.toLowerCase();
      if (SRCDOC_PATH_ARTIFACT_RE.test(basePath)) return false;
    } catch {
      // treat as bogus artifact if base cannot be parsed
    }
  }
  return true;
}

function safeHttpNavUrl(rawUrl, baseUrl = '') {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!/^https?:\/\//i.test(trimmed)) return null;
  if (isBogusSrcDocUrl(trimmed, baseUrl)) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    return parsed.href;
  } catch {
    return null;
  }
}

function getHostnameLabel(rawUrl) {
  try {
    return new URL(rawUrl).hostname.replace(/^www\./i, '');
  } catch {
    return '';
  }
}

function SiteFavicon({ url, sizeClass = 'w-4 h-4' }) {
  const host = getHostnameLabel(url);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [host]);

  if (!host || failed) {
    return <Globe className={`${sizeClass} accent-fg shrink-0`} aria-hidden="true" />;
  }

  return (
    <img
      src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=32`}
      alt=""
      aria-hidden="true"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${sizeClass} rounded-sm shrink-0 object-contain`}
    />
  );
}

function resolveMaybeRelativeClient(rawUrl, baseUrl) {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  if (
    !trimmed ||
    trimmed.startsWith('#') ||
    /^(?:javascript|data|blob|mailto|tel|about):/i.test(trimmed)
  ) {
    return null;
  }
  try {
    const resolved = new URL(trimmed, baseUrl);
    if (resolved.protocol !== 'http:' && resolved.protocol !== 'https:') {
      return null;
    }
    return resolved.href;
  } catch {
    return null;
  }
}

function extractReadableSummaryClient(html, finalUrl) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');

  doc.querySelectorAll('script, style, noscript, svg, template').forEach((el) => el.remove());

  const title = (doc.querySelector('title')?.textContent || '').replace(/\s+/g, ' ').trim() || finalUrl;
  const metaDesc =
    doc.querySelector('meta[name="description"]')?.getAttribute('content') ||
    doc.querySelector('meta[property="og:description"]')?.getAttribute('content') ||
    '';
  const description = metaDesc.replace(/\s+/g, ' ').trim();

  const headings = [];
  for (const el of doc.querySelectorAll('h1, h2, h3')) {
    if (headings.length >= 16) break;
    const text = (el.textContent || '').replace(/\s+/g, ' ').trim();
    if (text) {
      headings.push({ level: Number(el.tagName.slice(1)) || 2, text });
    }
  }

  const paragraphs = [];
  for (const el of doc.querySelectorAll('p, li')) {
    if (paragraphs.length >= 30) break;
    const text = (el.textContent || '').replace(/\s+/g, ' ').trim();
    if (text.length >= 24) {
      paragraphs.push(text);
    }
  }

  if (paragraphs.length === 0) {
    const fallbackText = (doc.body?.textContent || '').replace(/\s+/g, ' ').trim();
    if (fallbackText) {
      paragraphs.push(fallbackText.slice(0, 1200));
    }
  }

  const links = [];
  const seen = new Set();
  for (const a of doc.querySelectorAll('a[href]')) {
    if (links.length >= 42) break;
    const resolved = resolveMaybeRelativeClient(a.getAttribute('href'), finalUrl);
    if (!resolved || seen.has(resolved)) continue;
    const label = (a.textContent || '').replace(/\s+/g, ' ').trim();
    if (!label) continue;
    seen.add(resolved);
    links.push({ url: resolved, label: label.slice(0, 90) });
  }

  return { title, description, headings, paragraphs, links };
}

function parseJinaReader(markdownText, targetUrl) {
  const lines = String(markdownText || '').split(/\r?\n/);
  let title = '';
  let finalUrl = targetUrl;
  const headings = [];
  const paragraphs = [];
  const links = [];
  const seenLinks = new Set();

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    if (line.startsWith('Title:')) {
      title = line.slice(6).trim();
      continue;
    }
    if (line.startsWith('URL Source:')) {
      finalUrl = line.slice(11).trim() || finalUrl;
      continue;
    }
    if (line.startsWith('Markdown Content:') || line.startsWith('Published Time:')) {
      continue;
    }

    const linkMatches = [...line.matchAll(/\[([^\]]{1,90})\]\((https?:\/\/[^\s)]+)\)/g)];
    for (const match of linkMatches) {
      if (links.length >= 42) break;
      const label = match[1].trim();
      const url = match[2].trim();
      if (label && url && !seenLinks.has(url)) {
        seenLinks.add(url);
        links.push({ url, label });
      }
    }

    const headingMatch = line.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch && headings.length < 16) {
      headings.push({
        level: headingMatch[1].length,
        text: headingMatch[2].replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').trim(),
      });
      continue;
    }

    const plain = line
      .replace(/!\[[^\]]*\]\([^)]+\)/g, '')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/[*_`>#]/g, '')
      .replace(/\s+/g, ' ')
      .trim();

    if (plain.length >= 24 && paragraphs.length < 30) {
      paragraphs.push(plain);
    }
  }

  return {
    title: title || finalUrl,
    finalUrl,
    description: '',
    headings,
    paragraphs: paragraphs.length ? paragraphs : [String(markdownText || '').slice(0, 1400)],
    links,
  };
}

function isBotChallengeClient(html) {
  return /just a moment|cf-browser-verification|attention required! \| cloudflare|enable javascript and cookies|unfortunately, bots use duckduckgo|anomaly-modal/i.test(
    String(html || '').slice(0, 10000)
  );
}

function buildStaticViewportSrcDoc(html, finalUrl) {
  const safeBaseUrl = String(finalUrl || '').replace(/"/g, '&quot;');
  const cleaned = String(html || '')
    .replace(/<meta[^>]+http-equiv=["']?(?:content-security-policy|x-frame-options)["']?[^>]*>/gi, '')
    .replace(/\s+integrity=(["'])[^"']*\1/gi, '')
    .replace(/\s+nonce=(["'])[^"']*\1/gi, '')
    .replace(/\s+crossorigin(?:=(["'])[^"']*\1)?/gi, '')
    .replace(/\b(?:window\.)?top\.location(?:\.href)?\s*=/g, 'window.self.location.href=')
    .replace(/\b(?:window\.)?parent\.location(?:\.href)?\s*=/g, 'window.self.location.href=');

  const hook = `<base href="${safeBaseUrl}" />
<script>
(function(){
  if (window.__RECESS_STATIC_HOOK__) return;
  window.__RECESS_STATIC_HOOK__ = true;
  var BASE = ${JSON.stringify(finalUrl)};
  var INITIAL_PATH = '';
  try { INITIAL_PATH = new URL(BASE).pathname.toLowerCase(); } catch(e) {}
  var SRCDOC_RE = /(?:^|\\\/)(?:about:srcdoc|t:srcdoc|srcdoc|cdoc)(?:\\\/|$)/i;

  function makeMemoryStorage() {
    var store = Object.create(null);
    return {
      getItem: function(k) { return Object.prototype.hasOwnProperty.call(store, String(k)) ? store[String(k)] : null; },
      setItem: function(k, v) { store[String(k)] = String(v); },
      removeItem: function(k) { delete store[String(k)]; },
      clear: function() { store = Object.create(null); },
      key: function(i) { var keys = Object.keys(store); return i >= 0 && i < keys.length ? keys[i] : null; },
      get length() { return Object.keys(store).length; }
    };
  }

  ['localStorage', 'sessionStorage'].forEach(function(prop) {
    try {
      var test = window[prop];
      var k = '__recess_test__';
      test.setItem(k, '1');
      test.removeItem(k);
    } catch (e) {
      try {
        Object.defineProperty(window, prop, { value: makeMemoryStorage(), configurable: true });
      } catch (err) {}
    }
  });

  function isSrcDocArtifact(raw) {
    if (raw == null) return true;
    var s = String(raw).trim();
    if (!s || /^about:/i.test(s)) return true;
    var checkPath = s;
    try {
      checkPath = new URL(s, BASE).pathname;
    } catch (e) {}
    if (SRCDOC_RE.test(String(checkPath || '').toLowerCase()) && !SRCDOC_RE.test(INITIAL_PATH)) {
      return true;
    }
    return false;
  }

  function toAbs(raw) {
    if (raw == null) return null;
    var s = String(raw).trim();
    if (!s || /^about:/i.test(s)) return null;
    try {
      var resolved = new URL(s, BASE);
      if (resolved.protocol !== 'http:' && resolved.protocol !== 'https:') return null;
      return resolved.href;
    } catch(e) {
      return null;
    }
  }

  try {
    var origPush = history.pushState;
    var origReplace = history.replaceState;
    history.pushState = function(_s, _t, url) {
      if (url != null && !isSrcDocArtifact(url)) {
        var next = toAbs(url);
        if (next && !isSrcDocArtifact(next)) {
          BASE = next;
          window.parent.postMessage({ type: 'RECESS_PROXY_NAV_SYNC', url: next }, '*');
        }
      }
      return undefined;
    };
    history.replaceState = function(_s, _t, url) {
      if (url != null && !isSrcDocArtifact(url)) {
        var next = toAbs(url);
        if (next && !isSrcDocArtifact(next)) {
          BASE = next;
          window.parent.postMessage({ type: 'RECESS_PROXY_NAV_SYNC', url: next }, '*');
        }
      }
      return undefined;
    };
  } catch(e) {}

  try {
    window.open = function(url) {
      if (!isSrcDocArtifact(url)) {
        var resolved = toAbs(url);
        if (resolved && !isSrcDocArtifact(resolved)) {
          window.parent.postMessage({ type: 'RECESS_PROXY_NAV', url: resolved }, '*');
        }
      }
      return null;
    };
  } catch(e) {}

  document.addEventListener('click', function(e){
    var anchor = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!anchor) return;
    var href = anchor.getAttribute('href') || '';
    if (!href || href.startsWith('#') || /^(?:javascript|mailto|tel|data|about):/i.test(href)) return;
    var resolved = toAbs(href);
    if (resolved && !isSrcDocArtifact(resolved)) {
      e.preventDefault();
      window.parent.postMessage({ type: 'RECESS_PROXY_NAV', url: resolved }, '*');
    }
  }, true);

  document.addEventListener('submit', function(e){
    var form = e.target;
    if (!form || !form.tagName || form.tagName.toLowerCase() !== 'form') return;
    var method = (form.getAttribute('method') || 'GET').toUpperCase();
    if (method !== 'GET') return;
    try {
      var action = form.getAttribute('action') || BASE;
      var target = new URL(action, BASE);
      if (target.protocol !== 'http:' && target.protocol !== 'https:') return;
      var fd = new FormData(form);
      fd.forEach(function(val, key){
        if (typeof val === 'string') target.searchParams.set(key, val);
      });
      if (!isSrcDocArtifact(target.href)) {
        e.preventDefault();
        window.parent.postMessage({ type: 'RECESS_PROXY_NAV', url: target.href }, '*');
      }
    } catch(err) {}
  }, true);

  function forwardPanic(e) {
    if (!e.shiftKey || e.ctrlKey || e.metaKey || e.altKey) return;
    var k = String(e.key || '');
    if (k !== 'P' && k !== 'p' && e.code !== 'KeyP') return;
    e.preventDefault();
    e.stopPropagation();
    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: 'RECESS_PANIC' }, '*');
      }
      if (window.top && window.top !== window && window.top !== window.parent) {
        window.top.postMessage({ type: 'RECESS_PANIC' }, '*');
      }
    } catch(err) {}
  }
  window.addEventListener('keydown', forwardPanic, true);
  document.addEventListener('keydown', forwardPanic, true);
})();
</script>`;

  if (/<head[^>]*>/i.test(cleaned)) {
    return cleaned.replace(/<head([^>]*)>/i, (_match, attrs) => `<head${attrs}>${hook}`);
  }
  return `<!doctype html><html><head>${hook}</head><body>${cleaned}</body></html>`;
}

async function fetchJsonSafely(url, signal) {
  const res = await fetch(url, { signal });
  const rawText = await res.text();
  const contentType = res.headers.get('content-type') || '';
  let data = null;
  let isJson = false;

  if (contentType.includes('application/json') || rawText.trim().startsWith('{') || rawText.trim().startsWith('[')) {
    try {
      data = JSON.parse(rawText);
      isJson = true;
    } catch {
      isJson = false;
    }
  }

  return { ok: res.ok, status: res.status, data, rawText, isJson };
}

async function fetchWithTimeout(url, parentSignal, ms = 6500, options = {}) {
  const local = new AbortController();
  const timer = setTimeout(() => local.abort(), ms);
  const onParentAbort = () => local.abort();
  if (parentSignal) {
    if (parentSignal.aborted) {
      clearTimeout(timer);
      throw new DOMException('Aborted', 'AbortError');
    }
    parentSignal.addEventListener('abort', onParentAbort, { once: true });
  }
  try {
    return await fetch(url, { ...options, signal: local.signal });
  } finally {
    clearTimeout(timer);
    if (parentSignal) parentSignal.removeEventListener('abort', onParentAbort);
  }
}

function isUsableHtmlPayload(text) {
  const trimmed = String(text || '').trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('{') && /"error"\s*:/.test(trimmed.slice(0, 200))) return false;
  return /<html|<head|<body|<!doctype|<div|<main|<section|<p\b/i.test(trimmed.slice(0, 2000));
}

async function fetchRawHtmlViaCorsFallback(targetUrl, parentSignal, { allowBotChallenge = true } = {}) {
  const validateHtml = (text, provider) => {
    if (!isUsableHtmlPayload(text)) {
      throw new Error(`Invalid HTML from ${provider}`);
    }
    if (!allowBotChallenge && isBotChallengeClient(text)) {
      throw new Error(`Bot check from ${provider}`);
    }
    return text;
  };

  // Race live HTML relays in parallel (Jina HTML returns real rendered DOM + permissive CORS headers)
  const candidates = [
    async () => {
      const res = await fetchWithTimeout(
        `https://r.jina.ai/${targetUrl}`,
        parentSignal,
        12000,
        { headers: { 'X-Return-Format': 'html' } }
      );
      if (!res.ok) throw new Error(`Jina HTML ${res.status}`);
      const text = validateHtml(await res.text(), 'Jina HTML');
      return { html: text, finalUrl: targetUrl, status: res.status, provider: 'Jina Live HTML' };
    },
    async () => {
      const res = await fetchWithTimeout(
        `https://api.allorigins.win/raw?url=${encodeURIComponent(targetUrl)}`,
        parentSignal,
        6500
      );
      if (!res.ok) throw new Error(`AllOrigins Raw ${res.status}`);
      const text = validateHtml(await res.text(), 'AllOrigins Raw');
      return { html: text, finalUrl: targetUrl, status: res.status, provider: 'AllOrigins Raw' };
    },
    async () => {
      const res = await fetchWithTimeout(
        `https://api.allorigins.win/get?url=${encodeURIComponent(targetUrl)}`,
        parentSignal,
        6500
      );
      if (!res.ok) throw new Error(`AllOrigins ${res.status}`);
      const data = await res.json();
      if (typeof data?.contents !== 'string') {
        throw new Error('Empty AllOrigins JSON');
      }
      const text = validateHtml(data.contents, 'AllOrigins');
      return {
        html: text,
        finalUrl: data?.status?.url || targetUrl,
        status: data?.status?.http_code || 200,
        provider: 'AllOrigins',
      };
    },
    async () => {
      const res = await fetchWithTimeout(
        `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(targetUrl)}`,
        parentSignal,
        6500
      );
      if (!res.ok) throw new Error(`CodeTabs ${res.status}`);
      const text = validateHtml(await res.text(), 'CodeTabs');
      return { html: text, finalUrl: targetUrl, status: res.status, provider: 'CodeTabs' };
    },
  ];

  try {
    return await Promise.any(candidates.map((fn) => fn()));
  } catch {
    return null;
  }
}

function createProxyTab(url = HOME_URL, mode = 'reader') {
  const safeUrl = url || HOME_URL;
  return {
    id: `tab-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    title: getHostnameLabel(safeUrl) || 'New Tab',
    addressInput: safeUrl,
    navState: { items: [safeUrl], index: 0 },
    iframeTargetUrl: safeUrl,
    viewMode: mode,
  };
}

export default function WebProxyView({
  onBackToCatalog,
  reducedMotion = false,
  initialTarget = null,
}) {
  const initialUrl = initialTarget?.url || HOME_URL;
  const initialMode = initialTarget?.viewMode || 'reader';
  const initialTabRef = useRef(null);
  if (!initialTabRef.current) {
    initialTabRef.current = createProxyTab(initialUrl, initialMode);
  }
  const [tabs, setTabs] = useState(() => [initialTabRef.current]);
  const [activeTabId, setActiveTabId] = useState(() => initialTabRef.current.id);

  const [addressInput, setAddressInput] = useState(initialUrl);
  const [navState, setNavState] = useState({ items: [], index: -1 });
  const [iframeTargetUrl, setIframeTargetUrl] = useState(initialUrl);
  const [viewMode, setViewMode] = useState(initialMode); // 'reader' | 'viewport'
  const [engineMode, setEngineMode] = useState('auto'); // 'auto' | 'cors' | 'jina'
  const [wideMode, setWideMode] = useState(false);
  const [linkFilter, setLinkFilter] = useState('');
  const [reloadNonce, setReloadNonce] = useState(0);

  const [userBookmarks, setUserBookmarks] = useState(() => getProxyBookmarks());
  const [proxyHistory, setProxyHistory] = useState(() => getProxyHistory());
  const [historyOpen, setHistoryOpen] = useState(false);
  const historyRef = useRef(null);

  const [backendStatus, setBackendStatus] = useState('unknown');
  const backendStatusRef = useRef('unknown');

  const [readerLoading, setReaderLoading] = useState(false);
  const [readerError, setReaderError] = useState('');
  const [readerData, setReaderData] = useState(null);

  const [viewportLoading, setViewportLoading] = useState(false);
  const [viewportError, setViewportError] = useState('');
  const [viewportSrcDoc, setViewportSrcDoc] = useState('');
  const [viewportProvider, setViewportProvider] = useState('');
  const [staticViewportMode, setStaticViewportMode] = useState('relay'); // 'relay' | 'direct'
  const [iframeBusy, setIframeBusy] = useState(false);

  const activeUrl = navState.index >= 0 ? navState.items[navState.index] : '';
  const hostname = getHostnameLabel(readerData?.finalUrl || activeUrl);
  const isCurrentBookmarked = Boolean(
    activeUrl && userBookmarks.some((bm) => bm.url === activeUrl)
  );

  const updateBackendStatus = useCallback((next) => {
    backendStatusRef.current = next;
    setBackendStatus(next);
  }, []);

  const pushNavHistory = useCallback((target, updateIframe = true) => {
    setAddressInput(target);
    setLinkFilter('');
    if (updateIframe) {
      setIframeTargetUrl(target);
    }
    setNavState((prev) => {
      const sliced = prev.items.slice(0, prev.index + 1);
      if (sliced[sliced.length - 1] === target) {
        return { items: sliced, index: sliced.length - 1 };
      }
      const nextItems = [...sliced, target];
      return { items: nextItems, index: nextItems.length - 1 };
    });
    const host = getHostnameLabel(target) || target;
    setProxyHistory(pushProxyHistory(target, host));
  }, []);

  // Keep active tab snapshot synced
  useEffect(() => {
    const label = readerData?.title || getHostnameLabel(activeUrl) || 'New Tab';
    setTabs((prev) =>
      prev.map((tab) =>
        tab.id === activeTabId
          ? {
              ...tab,
              title: label.slice(0, 32),
              addressInput,
              navState,
              iframeTargetUrl,
              viewMode,
            }
          : tab
      )
    );
  }, [activeTabId, addressInput, navState, iframeTargetUrl, viewMode, activeUrl, readerData?.title]);

  useEffect(() => {
    if (!historyOpen) return undefined;
    const onOutside = (e) => {
      if (historyRef.current && !historyRef.current.contains(e.target)) {
        setHistoryOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, [historyOpen]);

  const handleSwitchTab = (tabId) => {
    if (tabId === activeTabId) return;
    const target = tabs.find((t) => t.id === tabId);
    if (!target) return;
    setActiveTabId(target.id);
    setAddressInput(target.addressInput);
    setNavState(target.navState);
    setIframeTargetUrl(target.iframeTargetUrl);
    setViewMode(target.viewMode);
    setLinkFilter('');
    setReaderError('');
    setViewportError('');
  };

  const handleNewTab = () => {
    if (tabs.length >= 4) return;
    const fresh = createProxyTab(HOME_URL, 'reader');
    setTabs((prev) => [...prev, fresh]);
    setActiveTabId(fresh.id);
    setAddressInput(fresh.addressInput);
    setNavState(fresh.navState);
    setIframeTargetUrl(fresh.iframeTargetUrl);
    setViewMode(fresh.viewMode);
    setLinkFilter('');
    setReaderError('');
    setViewportError('');
    setReaderData(null);
  };

  const handleCloseTab = (e, tabId) => {
    e.stopPropagation();
    if (tabs.length <= 1) return;
    const idx = tabs.findIndex((t) => t.id === tabId);
    const remaining = tabs.filter((t) => t.id !== tabId);
    setTabs(remaining);
    if (tabId === activeTabId) {
      const next = remaining[Math.max(0, idx - 1)] || remaining[0];
      setActiveTabId(next.id);
      setAddressInput(next.addressInput);
      setNavState(next.navState);
      setIframeTargetUrl(next.iframeTargetUrl);
      setViewMode(next.viewMode);
    }
  };

  const handleTogglePinCurrent = () => {
    if (!activeUrl) return;
    if (isCurrentBookmarked) {
      setUserBookmarks(saveProxyBookmarks(userBookmarks.filter((bm) => bm.url !== activeUrl)));
    } else {
      const label = (getHostnameLabel(activeUrl) || readerData?.title || 'Bookmark').slice(0, 28);
      setUserBookmarks(saveProxyBookmarks([{ label, url: activeUrl }, ...userBookmarks]));
    }
  };

  const handleRemoveBookmark = (url) => {
    setUserBookmarks(saveProxyBookmarks(userBookmarks.filter((bm) => bm.url !== url)));
  };

  const handleClearHistory = () => {
    setProxyHistory(clearProxyHistory());
    setHistoryOpen(false);
  };

  const navigateTo = useCallback(
    (raw) => {
      const target = resolveAddressInput(raw);
      if (!target) return;
      pushNavHistory(target, true);
    },
    [pushNavHistory]
  );

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);

    fetchJsonSafely('/api/health', controller.signal)
      .then((res) => {
        if (res.ok && res.isJson && res.data?.ok === true) {
          updateBackendStatus('server');
        } else if (
          res.status === 404 ||
          res.status === 405 ||
          res.status === 501 ||
          !res.isJson ||
          /<!doctype|<html/i.test(res.rawText)
        ) {
          updateBackendStatus('static');
        } else {
          updateBackendStatus('static');
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          updateBackendStatus('static');
        }
      })
      .finally(() => clearTimeout(timer));

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [updateBackendStatus]);

  useEffect(() => {
    if (initialTarget?.url) {
      if (initialTarget.viewMode) {
        setViewMode(initialTarget.viewMode);
      }
      navigateTo(initialTarget.url);
    } else {
      navigateTo(HOME_URL);
    }
  }, [initialTarget, navigateTo]);

  useEffect(() => {
    const handleMessage = (event) => {
      if (event?.data?.type === 'RECESS_PROXY_NAV' && typeof event.data.url === 'string') {
        const nextUrl = safeHttpNavUrl(event.data.url, iframeTargetUrl);
        if (nextUrl) {
          pushNavHistory(nextUrl, true);
        }
      } else if (
        event?.data?.type === 'RECESS_PROXY_NAV_SYNC' &&
        typeof event.data.url === 'string'
      ) {
        const synced = safeHttpNavUrl(event.data.url, iframeTargetUrl);
        if (synced) {
          pushNavHistory(synced, false);
        }
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [iframeTargetUrl, pushNavHistory]);

  useEffect(() => {
    if (!iframeTargetUrl || viewMode !== 'reader') return;
    let cancelled = false;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 24000);

    async function loadReaderPage() {
      const startedAt = performance.now();
      try {
        setReaderLoading(true);
        setReaderError('');

        // Always try the built-in Express proxy first in Auto mode (even if an earlier health probe was slow)
        if (engineMode !== 'cors' && backendStatusRef.current !== 'static') {
          let lastServerError = '';
          for (let attempt = 0; attempt < 2; attempt++) {
            if (cancelled) return;
            try {
              const serverUrl = `/api/proxy/inspect?url=${encodeURIComponent(iframeTargetUrl)}&engine=${encodeURIComponent(engineMode)}`;
              const rawRes = await fetchWithTimeout(serverUrl, controller.signal, 13000);
              const rawText = await rawRes.text();
              const ct = rawRes.headers.get('content-type') || '';
              let data = null;
              let isJson = false;
              if (ct.includes('application/json') || rawText.trim().startsWith('{')) {
                try {
                  data = JSON.parse(rawText);
                  isJson = true;
                } catch {
                  isJson = false;
                }
              }

              if (isJson && data) {
                updateBackendStatus('server');
                if (rawRes.ok) {
                  if (!cancelled) {
                    setReaderData({
                      ...data,
                      transport: 'server',
                      provider: data.provider || 'Express Proxy',
                    });
                  }
                  return;
                }
                if (rawRes.status === 400) {
                  throw new Error(data.error || 'Enter a valid public http(s) URL.');
                }
                lastServerError = data.error || `Server proxy returned HTTP ${rawRes.status}`;
                // Only retry once on 502/504
                if (attempt === 0 && (rawRes.status === 502 || rawRes.status === 504)) {
                  continue;
                }
                break;
              }
              if (rawRes.status === 404 || (!isJson && /<!doctype html/i.test(rawText))) {
                updateBackendStatus('static');
                break;
              }
            } catch (err) {
              if (cancelled || controller.signal.aborted) throw err;
              if (/valid public http/i.test(err?.message || '')) throw err;
              lastServerError = err?.message || 'Unable to reach Express proxy.';
              if (attempt === 0) continue;
            }
          }
          // If Express is definitely up and returned a site-level error in jina-only mode, report it immediately
          if (engineMode === 'jina' && backendStatusRef.current === 'server' && lastServerError) {
            throw new Error(lastServerError);
          }
        }

        // Fast parallel public CORS relay race (each relay has an independent 6s timeout)
        if (engineMode !== 'jina') {
          const rawHtmlResult = await fetchRawHtmlViaCorsFallback(iframeTargetUrl, controller.signal);
          if (rawHtmlResult && (!isBotChallengeClient(rawHtmlResult.html) || engineMode === 'cors')) {
            const parsed = extractReadableSummaryClient(rawHtmlResult.html, rawHtmlResult.finalUrl);
            if (!cancelled) {
              setReaderData({
                status: rawHtmlResult.status,
                finalUrl: rawHtmlResult.finalUrl,
                timingMs: Math.round(performance.now() - startedAt),
                kind: 'html',
                transport: 'cors-fallback',
                provider: rawHtmlResult.provider,
                ...parsed,
              });
            }
            return;
          }
        }

        // Independent Jina Reader fallback (10s timeout)
        try {
          const jinaRes = await fetchWithTimeout(`https://r.jina.ai/${iframeTargetUrl}`, controller.signal, 10000);
          const jinaText = await jinaRes.text();
          if (jinaRes.ok && jinaText.trim()) {
            const parsed = parseJinaReader(jinaText, iframeTargetUrl);
            if (!cancelled) {
              setReaderData({
                status: jinaRes.status,
                timingMs: Math.round(performance.now() - startedAt),
                kind: 'text',
                transport: 'cors-fallback',
                provider: 'Jina Bypass',
                ...parsed,
              });
            }
            return;
          }
        } catch (err) {
          if (controller.signal.aborted) throw err;
        }

        throw new Error(
          'This site blocked Direct Reader retrieval. Click "Try Live Viewport" to load the full interactive site.'
        );
      } catch (err) {
        if (!cancelled) {
          setReaderError(
            err?.name === 'AbortError'
              ? 'Request timed out while reaching the target site. Click "Try Live Viewport" or Retry.'
              : err?.message || 'Unable to fetch page through proxy.'
          );
        }
      } finally {
        clearTimeout(timeoutId);
        if (!cancelled) {
          setReaderLoading(false);
        }
      }
    }

    loadReaderPage();
    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [iframeTargetUrl, viewMode, engineMode, reloadNonce, updateBackendStatus]);

  useEffect(() => {
    if (!iframeTargetUrl || viewMode !== 'viewport') {
      setIframeBusy(false);
      return;
    }
    if (backendStatus === 'unknown') {
      setViewportLoading(true);
      setViewportError('');
      return;
    }
    if (backendStatus === 'server') {
      setViewportLoading(false);
      setViewportError('');
      setViewportSrcDoc('');
      setViewportProvider('Express Proxy');
      setIframeBusy(true);
      const autoClear = setTimeout(() => setIframeBusy(false), 9000);
      return () => clearTimeout(autoClear);
    }
    if (staticViewportMode === 'direct') {
      setViewportLoading(false);
      setViewportError('');
      setViewportSrcDoc('');
      setViewportProvider('Direct Embed');
      setIframeBusy(true);
      const autoClear = setTimeout(() => setIframeBusy(false), 8000);
      return () => clearTimeout(autoClear);
    }

    let cancelled = false;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 16000);

    async function loadStaticViewport() {
      try {
        setViewportLoading(true);
        setViewportError('');
        setViewportSrcDoc('');
        const rawHtmlResult = await fetchRawHtmlViaCorsFallback(iframeTargetUrl, controller.signal, {
          allowBotChallenge: false,
        });
        if (!rawHtmlResult) {
          throw new Error(
            'This site blocked relay retrieval or showed a bot check. Try Direct Embed, switch to Direct Reader, or open the source site.'
          );
        }
        if (!cancelled) {
          setViewportProvider(rawHtmlResult.provider || 'Static Relay');
          setViewportSrcDoc(buildStaticViewportSrcDoc(rawHtmlResult.html, rawHtmlResult.finalUrl));
        }
      } catch (err) {
        if (!cancelled) {
          setViewportError(
            err?.name === 'AbortError'
              ? 'Live Viewport timed out loading the page. Try Direct Embed or Retry.'
              : err?.message || 'Unable to load Live Viewport.'
          );
        }
      } finally {
        clearTimeout(timeoutId);
        if (!cancelled) {
          setViewportLoading(false);
        }
      }
    }

    loadStaticViewport();
    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [iframeTargetUrl, viewMode, reloadNonce, backendStatus, staticViewportMode]);

  const handleSubmit = (e) => {
    e.preventDefault();
    navigateTo(addressInput);
  };

  const canGoBack = navState.index > 0;
  const canGoForward = navState.index >= 0 && navState.index < navState.items.length - 1;
  const isBusy = viewMode === 'reader' ? readerLoading : viewportLoading || iframeBusy;

  const handleBack = () => {
    if (!canGoBack) return;
    const nextIndex = navState.index - 1;
    const nextUrl = navState.items[nextIndex];
    setNavState((prev) => ({ ...prev, index: nextIndex }));
    setAddressInput(nextUrl);
    setIframeTargetUrl(nextUrl);
  };

  const handleForward = () => {
    if (!canGoForward) return;
    const nextIndex = navState.index + 1;
    const nextUrl = navState.items[nextIndex];
    setNavState((prev) => ({ ...prev, index: nextIndex }));
    setAddressInput(nextUrl);
    setIframeTargetUrl(nextUrl);
  };

  const handleReload = () => {
    setIframeTargetUrl(activeUrl);
    setReloadNonce((n) => n + 1);
  };

  const externalHref =
    backendStatus === 'server' && activeUrl
      ? `/api/proxy?url=${encodeURIComponent(activeUrl)}`
      : activeUrl;

  const filteredLinks = useMemo(() => {
    const all = readerData?.links || [];
    const q = linkFilter.trim().toLowerCase();
    if (!q) return all;
    return all.filter(
      (link) => link.label.toLowerCase().includes(q) || link.url.toLowerCase().includes(q)
    );
  }, [readerData?.links, linkFilter]);

  const hasSidebar =
    Boolean(readerData) &&
    ((readerData.headings?.length || 0) > 0 || (readerData.links?.length || 0) > 0);

  return (
    <section
      className={`${wideMode ? 'max-w-[1440px]' : 'max-w-7xl'} mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-8 transition-[max-width] duration-300 ease-out`}
    >
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-4 sm:pb-5">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
            Custom Web Proxy
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Open web portals in Direct Reader or Live Viewport with automatic Express and public CORS routing.
          </p>
        </div>

        <motion.button
          type="button"
          whileHover={reducedMotion ? undefined : { x: -2 }}
          whileTap={{ scale: 0.96 }}
          onClick={onBackToCatalog}
          className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-semibold text-slate-800 dark:text-slate-100 transition-colors self-start cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Games</span>
        </motion.button>
      </div>

      {/* Unified Console Browser Window */}
      <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-white/12 bg-white dark:bg-slate-900/95 card-cinema">
        {/* Browser Multi-Tab Switcher Header Bar (up to 4 tabs) */}
        <div className="px-3 sm:px-4 py-2 bg-slate-100/90 dark:bg-slate-950/90 border-b border-slate-200 dark:border-slate-800/90 flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-1.5 min-w-0 flex-1 overflow-x-auto no-scrollbar">
            {tabs.map((tab) => {
              const selected = tab.id === activeTabId;
              const tabUrl = tab.navState.index >= 0 ? tab.navState.items[tab.navState.index] : tab.addressInput;
              return (
                <div
                  key={tab.id}
                  onClick={() => handleSwitchTab(tab.id)}
                  role="tab"
                  tabIndex={0}
                  aria-selected={selected}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') handleSwitchTab(tab.id);
                  }}
                  className={`group flex items-center gap-2 pl-2.5 pr-1.5 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer max-w-[180px] min-w-[100px] shrink-0 transition-colors ${
                    selected
                      ? 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-50 shadow-xs'
                      : 'bg-transparent border-transparent hover:bg-slate-200/70 dark:hover:bg-slate-800/60 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <SiteFavicon url={tabUrl} sizeClass="w-3.5 h-3.5" />
                  <span className="truncate flex-1">
                    {selected && readerLoading
                      ? `Loading...`
                      : selected
                        ? readerData?.title || hostname || tab.title || 'New Tab'
                        : tab.title || 'New Tab'}
                  </span>
                  {tabs.length > 1 && (
                    <button
                      type="button"
                      onClick={(e) => handleCloseTab(e, tab.id)}
                      aria-label={`Close ${tab.title || 'tab'}`}
                      className="p-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 cursor-pointer shrink-0"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>
              );
            })}

            {tabs.length < 4 && (
              <button
                type="button"
                onClick={handleNewTab}
                title="Open new proxy tab (up to 4)"
                aria-label="Open new proxy tab"
                className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-slate-200/70 dark:bg-slate-800/80 hover:bg-slate-300/70 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer shrink-0"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <label className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 text-[11px] font-semibold text-slate-700 dark:text-slate-200">
              <span className="text-slate-400">Relay:</span>
              <select
                value={engineMode}
                onChange={(e) => setEngineMode(e.target.value)}
                aria-label="Proxy relay engine"
                className="bg-transparent focus:outline-none cursor-pointer"
              >
                <option value="auto" className="bg-white dark:bg-slate-900">
                  Auto ({backendStatus === 'server' ? 'Express' : 'CORS'})
                </option>
                <option value="cors" className="bg-white dark:bg-slate-900">
                  Public CORS
                </option>
                <option value="jina" className="bg-white dark:bg-slate-900">
                  Jina Bypass
                </option>
              </select>
            </label>

            <button
              type="button"
              onClick={() => setWideMode((w) => !w)}
              aria-pressed={wideMode}
              title={wideMode ? 'Standard width' : 'Wide browser view'}
              className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <Columns2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{wideMode ? 'Standard' : 'Wide'}</span>
            </button>

            {externalHref && (
              <a
                href={externalHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold accent-fg hover:underline"
              >
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{backendStatus === 'server' ? 'Open Proxied Tab' : 'Open Source'}</span>
              </a>
            )}
          </div>
        </div>

        {/* Navigation + Omnibox + Mode Switch */}
        <div className="relative px-4 py-3 border-b border-slate-200 dark:border-slate-800/90 space-y-2.5 bg-white dark:bg-slate-900/90">
          <AnimatePresence>
            {isBusy && (
              <motion.div
                key="proxy-load-bar"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-x-0 bottom-0 h-[2.5px] bg-slate-200/50 dark:bg-slate-800/80 overflow-hidden"
              >
                <motion.div
                  initial={{ x: '-65%' }}
                  animate={{ x: '165%' }}
                  transition={{ repeat: Infinity, duration: 1.1, ease: 'easeInOut' }}
                  className="h-full w-1/2 accent-nav-bar"
                />
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmit} className="flex flex-col md:flex-row items-stretch md:items-center gap-2.5">
            <div className="flex items-center gap-1.5 shrink-0">
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={handleBack}
                disabled={!canGoBack}
                aria-label="Proxy back"
                className="w-9 h-9 inline-flex items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={handleForward}
                disabled={!canGoForward}
                aria-label="Proxy forward"
                className="w-9 h-9 inline-flex items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={handleReload}
                aria-label="Reload proxied page"
                className="w-9 h-9 inline-flex items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              >
                <RotateCw className={`w-4 h-4 ${isBusy ? 'animate-spin' : ''}`} aria-hidden="true" />
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={() => navigateTo(HOME_URL)}
                aria-label="Proxy home"
                className="w-9 h-9 inline-flex items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              >
                <Home className="w-4 h-4" aria-hidden="true" />
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={handleTogglePinCurrent}
                disabled={!activeUrl}
                title={isCurrentBookmarked ? 'Remove from My Bookmarks' : 'Pin current site to My Bookmarks'}
                aria-label={isCurrentBookmarked ? 'Unbookmark current site' : 'Bookmark current site'}
                aria-pressed={isCurrentBookmarked}
                className={`w-9 h-9 inline-flex items-center justify-center rounded-lg transition-colors cursor-pointer disabled:opacity-40 ${
                  isCurrentBookmarked
                    ? 'accent-soft-box border'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                <Bookmark className={`w-4 h-4 ${isCurrentBookmarked ? 'fill-current' : ''}`} aria-hidden="true" />
              </motion.button>
              <div className="relative" ref={historyRef}>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.92 }}
                  onClick={() => setHistoryOpen((o) => !o)}
                  title="Recent proxy history"
                  aria-label="Recent proxy history"
                  aria-expanded={historyOpen}
                  className={`w-9 h-9 inline-flex items-center justify-center rounded-lg transition-colors cursor-pointer ${
                    historyOpen
                      ? 'accent-soft-box border'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  <History className="w-4 h-4" aria-hidden="true" />
                </motion.button>
                <AnimatePresence>
                  {historyOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 4, scale: 0.98 }}
                      transition={{ duration: 0.14 }}
                      className="absolute left-0 mt-2 w-72 max-w-[85vw] p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl z-50"
                    >
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                          Recent History ({proxyHistory.length})
                        </span>
                        {proxyHistory.length > 0 && (
                          <button
                            type="button"
                            onClick={handleClearHistory}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-500 hover:underline cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Clear</span>
                          </button>
                        )}
                      </div>
                      {proxyHistory.length === 0 ? (
                        <p className="text-xs text-slate-500 dark:text-slate-400 py-3 text-center">
                          No visited sites yet.
                        </p>
                      ) : (
                        <ul className="max-h-60 overflow-y-auto space-y-1">
                          {proxyHistory.map((item) => (
                            <li key={item.url}>
                              <button
                                type="button"
                                onClick={() => {
                                  navigateTo(item.url);
                                  setHistoryOpen(false);
                                }}
                                className="w-full flex items-center gap-2 px-2.5 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-left cursor-pointer"
                              >
                                <SiteFavicon url={item.url} sizeClass="w-3.5 h-3.5" />
                                <div className="min-w-0 flex-1">
                                  <div className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
                                    {item.label}
                                  </div>
                                  <div className="text-[10px] text-slate-500 truncate">
                                    {item.url}
                                  </div>
                                </div>
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            <div className="relative flex-1 flex items-center">
              <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 dark:text-slate-500">
                {/^https:\/\//i.test(addressInput) ? (
                  <Lock className="w-3.5 h-3.5 accent-fg" aria-hidden="true" />
                ) : (
                  <Search className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </div>
              <input
                type="text"
                value={addressInput}
                onChange={(e) => setAddressInput(e.target.value)}
                placeholder="Enter URL (https://...) or search term"
                aria-label="Proxy URL or search"
                className="w-full pl-9 pr-9 py-2 min-h-[40px] text-sm rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700/90 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-shadow"
              />
              {addressInput && (
                <button
                  type="button"
                  onClick={() => setAddressInput('')}
                  aria-label="Clear address bar"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 inline-flex items-center justify-center rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
              <motion.button
                type="submit"
                whileHover={reducedMotion ? undefined : { scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                className="px-4 sm:px-5 py-2 min-h-[42px] sm:min-h-[40px] rounded-xl accent-solid-btn text-sm font-bold cursor-pointer shrink-0"
              >
                Go
              </motion.button>

              <div
                className="flex-1 sm:flex-initial grid grid-cols-2 sm:inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl"
                role="group"
                aria-label="Proxy render mode"
              >
                <button
                  type="button"
                  onClick={() => setViewMode('reader')}
                  aria-pressed={viewMode === 'reader'}
                  className={`relative inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 min-h-[34px] sm:min-h-[32px] text-xs font-semibold rounded-lg transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                    viewMode === 'reader'
                      ? 'text-slate-900 dark:text-slate-50'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {viewMode === 'reader' && (
                    <motion.span
                      layoutId="proxy-mode-pill"
                      transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                      className="absolute inset-0 rounded-lg bg-white dark:bg-slate-800 shadow-xs"
                    />
                  )}
                  <BookOpen className="relative z-10 w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span className="relative z-10">Direct Reader</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('viewport')}
                  aria-pressed={viewMode === 'viewport'}
                  className={`relative inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 min-h-[34px] sm:min-h-[32px] text-xs font-semibold rounded-lg transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                    viewMode === 'viewport'
                      ? 'text-slate-900 dark:text-slate-50'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {viewMode === 'viewport' && (
                    <motion.span
                      layoutId="proxy-mode-pill"
                      transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                      className="absolute inset-0 rounded-lg bg-white dark:bg-slate-800 shadow-xs"
                    />
                  )}
                  <Monitor className="relative z-10 w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span className="relative z-10">Live Viewport</span>
                </button>
              </div>
            </div>
          </form>

          {/* Quick Bookmarks Bar (Strictly default 4 Quick Sites) */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar sm:flex-wrap pt-0.5">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mr-1 whitespace-nowrap shrink-0">
              Quick Sites:
            </span>
            {QUICK_BOOKMARKS.map((bm) => {
              const isCurrent = activeUrl === bm.url;
              return (
                <motion.button
                  key={bm.url}
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => navigateTo(bm.url)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[32px] rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isCurrent
                      ? 'accent-soft-box border'
                      : 'bg-slate-100 dark:bg-slate-800/90 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  <SiteFavicon url={bm.url} sizeClass="w-3.5 h-3.5" />
                  <span>{bm.label}</span>
                </motion.button>
              );
            })}
          </div>

          {/* Separate User-Pinned Bookmarks Row */}
          {userBookmarks.length > 0 && (
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar sm:flex-wrap pt-0.5">
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400 mr-1 whitespace-nowrap shrink-0">
                <Bookmark className="w-3 h-3 fill-current accent-fg" aria-hidden="true" />
                <span>My Bookmarks:</span>
              </span>
              {userBookmarks.map((bm) => {
                const isCurrent = activeUrl === bm.url;
                return (
                  <div
                    key={bm.url}
                    className={`inline-flex items-center rounded-lg shrink-0 ${
                      isCurrent
                        ? 'accent-soft-box border'
                        : 'bg-slate-100 dark:bg-slate-800/90 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => navigateTo(bm.url)}
                      className="inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1.5 min-h-[30px] text-xs font-medium cursor-pointer whitespace-nowrap"
                    >
                      <SiteFavicon url={bm.url} sizeClass="w-3.5 h-3.5" />
                      <span>{bm.label}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveBookmark(bm.url)}
                      aria-label={`Remove ${bm.label} bookmark`}
                      className="pr-2 pl-0.5 py-1.5 text-slate-400 hover:text-rose-500 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Viewport / Reader Canvas */}
        <AnimatePresence mode="wait" initial={false}>
          {viewMode === 'reader' ? (
            <motion.div
              key="proxy-reader"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="p-4 sm:p-8 min-h-[420px] sm:min-h-[520px] bg-white dark:bg-slate-900/75"
            >
              {readerLoading ? (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" aria-busy="true" aria-label="Loading proxied content">
                  <div className="lg:col-span-8 space-y-5">
                    <div className="space-y-2.5 pb-4 border-b border-slate-200 dark:border-slate-800">
                      <div className="h-7 w-3/4 rounded-lg bg-slate-200 dark:bg-slate-800 skeleton-shimmer" />
                      <div className="h-3.5 w-1/2 rounded-md bg-slate-200/80 dark:bg-slate-800/70 skeleton-shimmer" />
                    </div>
                    <div className="h-16 w-full rounded-xl bg-slate-100 dark:bg-slate-800/70 skeleton-shimmer" />
                    <div className="space-y-2.5">
                      <div className="h-4 w-full rounded bg-slate-200/75 dark:bg-slate-800/70 skeleton-shimmer" />
                      <div className="h-4 w-11/12 rounded bg-slate-200/75 dark:bg-slate-800/70 skeleton-shimmer" />
                      <div className="h-4 w-5/6 rounded bg-slate-200/75 dark:bg-slate-800/70 skeleton-shimmer" />
                    </div>
                  </div>
                  <div className="lg:col-span-4 space-y-2.5">
                    <div className="h-5 w-1/2 rounded bg-slate-200 dark:bg-slate-800 skeleton-shimmer" />
                    {Array.from({ length: 6 }).map((_, idx) => (
                      <div
                        key={idx}
                        className="h-10 rounded-xl bg-slate-100 dark:bg-slate-800/60 skeleton-shimmer"
                      />
                    ))}
                  </div>
                </div>
              ) : readerError ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="py-14 text-center max-w-md mx-auto space-y-4"
                >
                  <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-500 mx-auto flex items-center justify-center">
                    <AlertTriangle className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-base font-semibold text-rose-600 dark:text-rose-400">
                      Could not fetch URL
                    </p>
                    <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">{readerError}</p>
                  </div>
                  <div className="flex items-center justify-center gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={handleReload}
                      className="px-4 py-2 min-h-[38px] rounded-xl accent-solid-btn text-xs font-bold cursor-pointer"
                    >
                      Retry Request
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('viewport')}
                      className="px-4 py-2 min-h-[38px] rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                    >
                      Try Live Viewport
                    </button>
                  </div>
                </motion.div>
              ) : readerData ? (
                <motion.div
                  key={readerData.finalUrl}
                  initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
                >
                  {/* Primary Reading Column */}
                  <div className={`${hasSidebar ? 'lg:col-span-8' : 'lg:col-span-12'} space-y-5`}>
                    <div className="pb-4 border-b border-slate-200 dark:border-slate-800 space-y-2">
                      <div className="flex items-center gap-2.5">
                        <SiteFavicon url={readerData.finalUrl} sizeClass="w-5 h-5" />
                        <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-50 break-words">
                          {readerData.title}
                        </h2>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                        <span className="truncate max-w-md">{readerData.finalUrl}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">HTTP {readerData.status}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{readerData.timingMs} ms</span>
                        <span aria-hidden="true">·</span>
                        <span>{readerData.provider || 'Proxy'}</span>
                      </div>
                    </div>

                    {readerData.description && (
                      <p className="text-sm font-medium text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-950/90 p-4 rounded-xl border border-slate-200 dark:border-slate-800 leading-relaxed">
                        {readerData.description}
                      </p>
                    )}

                    {readerData.headings?.length > 0 && (
                      <div className="space-y-2">
                        <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                          Page Highlights
                        </h3>
                        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {readerData.headings.slice(0, 8).map((h, idx) => (
                            <li
                              key={`${h.text}-${idx}`}
                              className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950/75 border border-slate-200/80 dark:border-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300 truncate"
                            >
                              {h.text}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {readerData.paragraphs?.length > 0 && (
                      <div className="space-y-3.5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed max-w-[70ch]">
                        {readerData.paragraphs.map((p, idx) => (
                          <p key={idx}>{p}</p>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Interactive Links Sidebar */}
                  {hasSidebar && (
                    <aside className="lg:col-span-4 rounded-xl bg-slate-50/90 dark:bg-slate-950/75 border border-slate-200 dark:border-slate-800 p-4 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          Site Links
                        </h3>
                        <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                          {filteredLinks.length}
                        </span>
                      </div>

                      {(readerData.links?.length || 0) > 6 && (
                        <div className="relative">
                          <Search
                            className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                            aria-hidden="true"
                          />
                          <input
                            type="search"
                            value={linkFilter}
                            onChange={(e) => setLinkFilter(e.target.value)}
                            placeholder="Filter page links..."
                            aria-label="Filter extracted links"
                            className="w-full pl-8 pr-3 py-1.5 min-h-[34px] text-xs rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                          />
                        </div>
                      )}

                      <div className="space-y-1.5 max-h-[430px] overflow-y-auto pr-1">
                        {filteredLinks.length === 0 ? (
                          <p className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
                            No links match &ldquo;{linkFilter}&rdquo;.
                          </p>
                        ) : (
                          filteredLinks.map((link, idx) => (
                            <motion.button
                              key={link.url}
                              type="button"
                              initial={reducedMotion ? false : { opacity: 0, x: 4 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{
                                duration: 0.16,
                                delay: reducedMotion ? 0 : Math.min(idx, 10) * 0.012,
                              }}
                              onClick={() => navigateTo(link.url)}
                              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-cyan-500 dark:hover:border-cyan-400 text-left transition-colors cursor-pointer"
                            >
                              <SiteFavicon url={link.url} sizeClass="w-3.5 h-3.5" />
                              <span className="text-xs font-medium text-slate-800 dark:text-slate-200 truncate">
                                {link.label}
                              </span>
                            </motion.button>
                          ))
                        )}
                      </div>
                    </aside>
                  )}
                </motion.div>
              ) : null}
            </motion.div>
          ) : (
            <motion.div
              key="proxy-viewport"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="bg-white dark:bg-slate-950 h-[64vh] min-h-[360px] sm:h-[660px] flex flex-col"
            >
              {backendStatus === 'unknown' ? (
                <div className="flex-1 p-6 space-y-4 bg-white dark:bg-slate-900">
                  <div className="h-8 w-1/3 rounded-lg bg-slate-200 dark:bg-slate-800 skeleton-shimmer" />
                  <div className="h-full min-h-[420px] rounded-xl bg-slate-100 dark:bg-slate-800/60 skeleton-shimmer" />
                </div>
              ) : backendStatus === 'static' ? (
                <div className="flex flex-col flex-1 min-h-0">
                  <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-[11px]">
                    <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300 font-medium">
                      <span className="font-semibold text-slate-800 dark:text-slate-100">
                        Static Host Live Viewport
                      </span>
                      {viewportProvider && !viewportLoading && !viewportError && (
                        <span className="text-slate-500 dark:text-slate-400">
                          · {viewportProvider}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setStaticViewportMode('relay')}
                        aria-pressed={staticViewportMode === 'relay'}
                        className={`px-2 py-1 rounded-md font-semibold cursor-pointer transition-colors ${
                          staticViewportMode === 'relay'
                            ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                            : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                        }`}
                      >
                        Relay View
                      </button>
                      <button
                        type="button"
                        onClick={() => setStaticViewportMode('direct')}
                        aria-pressed={staticViewportMode === 'direct'}
                        className={`px-2 py-1 rounded-md font-semibold cursor-pointer transition-colors ${
                          staticViewportMode === 'direct'
                            ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                            : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                        }`}
                      >
                        Direct Embed
                      </button>
                    </div>
                  </div>

                  {staticViewportMode === 'direct' && iframeTargetUrl ? (
                    <div className="relative w-full h-full flex-1">
                      {iframeBusy && (
                        <div className="absolute top-2.5 right-3 z-10 pointer-events-none inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900/85 text-white text-xs font-medium shadow-md">
                          <RotateCw className="w-3.5 h-3.5 animate-spin text-cyan-400" aria-hidden="true" />
                          <span>Loading site...</span>
                        </div>
                      )}
                      <iframe
                        key={`direct-${iframeTargetUrl}-${reloadNonce}`}
                        src={iframeTargetUrl}
                        title="Direct Site Embed"
                        onLoad={() => setIframeBusy(false)}
                        onError={() => setIframeBusy(false)}
                        allow="fullscreen; autoplay; encrypted-media; pointer-lock; gamepad; clipboard-read; clipboard-write; microphone"
                        allowFullScreen
                        referrerPolicy="no-referrer"
                        sandbox="allow-forms allow-scripts allow-same-origin allow-popups allow-pointer-lock allow-modals allow-downloads allow-presentation"
                        className="w-full h-full border-0 block bg-white"
                      />
                    </div>
                  ) : viewportLoading ? (
                    <div className="flex-1 p-6 space-y-4 bg-white dark:bg-slate-900">
                      <div className="h-8 w-1/3 rounded-lg bg-slate-200 dark:bg-slate-800 skeleton-shimmer" />
                      <div className="h-full min-h-[420px] rounded-xl bg-slate-100 dark:bg-slate-800/60 skeleton-shimmer" />
                    </div>
                  ) : viewportError ? (
                    <div className="flex-1 flex flex-col items-center justify-center p-6 text-center max-w-md mx-auto space-y-3">
                      <AlertTriangle className="w-8 h-8 text-rose-500" aria-hidden="true" />
                      <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
                        Relay View blocked for this page
                      </p>
                      <p className="text-sm text-slate-600 dark:text-slate-400">{viewportError}</p>
                      <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => setStaticViewportMode('direct')}
                          className="px-4 py-2 min-h-[38px] rounded-xl accent-solid-btn text-xs font-bold cursor-pointer"
                        >
                          Try Direct Embed
                        </button>
                        <button
                          type="button"
                          onClick={() => setViewMode('reader')}
                          className="px-4 py-2 min-h-[38px] rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                        >
                          Direct Reader
                        </button>
                        <button
                          type="button"
                          onClick={handleReload}
                          className="px-4 py-2 min-h-[38px] rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                        >
                          Retry
                        </button>
                      </div>
                    </div>
                  ) : viewportSrcDoc ? (
                    <iframe
                      key={`srcdoc-${iframeTargetUrl}-${reloadNonce}`}
                      srcDoc={viewportSrcDoc}
                      title="Proxied Static Viewport"
                      allow="fullscreen; autoplay; encrypted-media; pointer-lock; gamepad; clipboard-read; clipboard-write; microphone"
                      sandbox="allow-forms allow-scripts allow-popups allow-pointer-lock allow-modals allow-downloads"
                      className="w-full h-full border-0 block bg-white flex-1"
                    />
                  ) : null}
                </div>
              ) : iframeTargetUrl ? (
                <div className="relative w-full h-full flex-1">
                  {iframeBusy && (
                    <div className="absolute top-2.5 right-3 z-10 pointer-events-none inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900/85 text-white text-xs font-medium shadow-md">
                      <RotateCw className="w-3.5 h-3.5 animate-spin text-cyan-400" aria-hidden="true" />
                      <span>Loading live site...</span>
                    </div>
                  )}
                  <iframe
                    key={`server-${iframeTargetUrl}-${reloadNonce}`}
                    src={`/api/proxy?url=${encodeURIComponent(iframeTargetUrl)}`}
                    title="Custom Proxied Viewport"
                    onLoad={() => setIframeBusy(false)}
                    onError={() => setIframeBusy(false)}
                    allow="fullscreen; autoplay; encrypted-media; pointer-lock; gamepad; clipboard-read; clipboard-write; microphone"
                    allowFullScreen
                    sandbox="allow-forms allow-scripts allow-same-origin allow-popups allow-pointer-lock allow-modals allow-downloads allow-presentation"
                    className="w-full h-full border-0 block bg-white"
                  />
                </div>
              ) : null}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
