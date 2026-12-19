export const SRCDOC_PATH_ARTIFACT_RE =
  /(?:^|\/)(?:about:srcdoc|t:srcdoc|srcdoc|cdoc)(?:\/|$)/i;

export function isBogusSrcDocUrl(rawUrl, baseUrl = '') {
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

export function safeHttpNavUrl(rawUrl, baseUrl = '') {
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

export function extractRawTargetUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/api/proxy?')) {
    try {
      const parsed = new URL(trimmed, 'http://localhost');
      return safeHttpNavUrl(parsed.searchParams.get('url') || '') || '';
    } catch {
      return '';
    }
  }
  return safeHttpNavUrl(trimmed) || '';
}

export function isBotChallengeClient(html) {
  return /just a moment|cf-browser-verification|attention required! \| cloudflare|enable javascript and cookies|unfortunately, bots use duckduckgo|anomaly-modal/i.test(
    String(html || '').slice(0, 10000)
  );
}

export function buildStaticViewportSrcDoc(html, finalUrl) {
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

export async function fetchJsonSafely(url, signal) {
  const res = await fetch(url, { signal });
  const rawText = await res.text();
  const contentType = res.headers.get('content-type') || '';
  let data = null;
  let isJson = false;

  if (
    contentType.includes('application/json') ||
    rawText.trim().startsWith('{') ||
    rawText.trim().startsWith('[')
  ) {
    try {
      data = JSON.parse(rawText);
      isJson = true;
    } catch {
      isJson = false;
    }
  }

  return { ok: res.ok, status: res.status, data, rawText, isJson };
}

export async function fetchWithTimeout(url, parentSignal, ms = 6500, options = {}) {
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

export function isUsableHtmlPayload(text) {
  const trimmed = String(text || '').trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('{') && /"error"\s*:/.test(trimmed.slice(0, 200))) return false;
  return /<html|<head|<body|<!doctype|<div|<main|<section|<p\b/i.test(trimmed.slice(0, 2000));
}

export async function fetchRawHtmlViaCorsFallback(
  targetUrl,
  parentSignal,
  { allowBotChallenge = true } = {}
) {
  const validateHtml = (text, provider) => {
    if (!isUsableHtmlPayload(text)) {
      throw new Error(`Invalid HTML from ${provider}`);
    }
    if (!allowBotChallenge && isBotChallengeClient(text)) {
      throw new Error(`Bot check from ${provider}`);
    }
    return text;
  };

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

export async function probeProxyBackend(parentSignal, timeoutMs = 4500) {
  const local = new AbortController();
  const timer = setTimeout(() => local.abort(), timeoutMs);
  const onParentAbort = () => local.abort();
  if (parentSignal) {
    if (parentSignal.aborted) {
      clearTimeout(timer);
      return 'static';
    }
    parentSignal.addEventListener('abort', onParentAbort, { once: true });
  }
  try {
    const res = await fetchJsonSafely('/api/health', local.signal);
    if (res.ok && res.isJson && res.data?.ok === true) {
      return 'server';
    }
    return 'static';
  } catch {
    return 'static';
  } finally {
    clearTimeout(timer);
    if (parentSignal) parentSignal.removeEventListener('abort', onParentAbort);
  }
}
