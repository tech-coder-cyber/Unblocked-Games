import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import net from 'net';
import path from 'path';
import { Readable } from 'stream';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const CHROME_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

function isPrivateHostname(hostname) {
  if (!hostname) return true;
  const lower = hostname.toLowerCase().trim();

  if (
    lower === 'localhost' ||
    lower === '0.0.0.0' ||
    lower === '::1' ||
    lower.endsWith('.local') ||
    lower.endsWith('.internal')
  ) {
    return true;
  }

  const ipVersion = net.isIP(lower);
  if (ipVersion === 4) {
    const parts = lower.split('.').map(Number);
    const [a, b] = parts;
    if (a === 10 || a === 127 || a === 0) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
  } else if (ipVersion === 6) {
    if (
      lower === '::1' ||
      lower.startsWith('fc') ||
      lower.startsWith('fd') ||
      lower.startsWith('fe80')
    ) {
      return true;
    }
  }

  return false;
}

function normalizeTargetUrl(raw) {
  if (!raw || typeof raw !== 'string') return null;
  let candidate = raw.trim();
  if (!candidate) return null;
  if (!/^https?:\/\//i.test(candidate)) {
    candidate = `https://${candidate}`;
  }
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    if (isPrivateHostname(parsed.hostname)) {
      return null;
    }
    return parsed.href;
  } catch {
    return null;
  }
}

function makeProxyUrl(absoluteUrl) {
  return `/api/proxy?url=${encodeURIComponent(absoluteUrl)}`;
}

function resolveMaybeRelative(rawUrl, baseUrl) {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  if (
    !trimmed ||
    trimmed.startsWith('#') ||
    trimmed.startsWith('/api/proxy') ||
    /^(?:javascript|data|blob|mailto|tel|about):/i.test(trimmed)
  ) {
    return null;
  }
  try {
    const resolved = new URL(trimmed, baseUrl);
    if (resolved.protocol !== 'http:' && resolved.protocol !== 'https:') {
      return null;
    }
    if (isPrivateHostname(resolved.hostname)) {
      return null;
    }
    return resolved.href;
  } catch {
    return null;
  }
}

function rewriteCssUrls(cssText, baseUrl) {
  let out = cssText.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/gi, (full, _quote, rawTarget) => {
    const resolved = resolveMaybeRelative(rawTarget, baseUrl);
    if (!resolved) return full;
    return `url("${makeProxyUrl(resolved)}")`;
  });

  out = out.replace(/@import\s+(?:url\(\s*)?(['"])([^'"]+)\1\s*\)?/gi, (full, _quote, rawTarget) => {
    const resolved = resolveMaybeRelative(rawTarget, baseUrl);
    if (!resolved) return full;
    return `@import "${makeProxyUrl(resolved)}"`;
  });

  return out;
}

function rewriteSrcset(srcsetValue, baseUrl) {
  return srcsetValue
    .split(',')
    .map((entry) => {
      const trimmed = entry.trim();
      if (!trimmed) return entry;
      const parts = trimmed.split(/\s+/);
      if (!parts[0]) return entry;
      const resolved = resolveMaybeRelative(parts[0], baseUrl);
      if (!resolved) return entry;
      parts[0] = makeProxyUrl(resolved);
      return parts.join(' ');
    })
    .join(', ');
}

function neutralizeFrameBusters(jsText) {
  return String(jsText || '')
    .replace(/(?<![.\w$])(?:window\.)?top\.location(?:\.href)?\s*=(?!=)/g, 'window.self.location.href=')
    .replace(/(?<![.\w$])(?:window\.)?parent\.location(?:\.href)?\s*=(?!=)/g, 'window.self.location.href=')
    .replace(/(?<![.\w$])window\.top\s*(!==|!=)\s*window\.self\b/g, 'false')
    .replace(/(?<![.\w$])window\.self\s*(!==|!=)\s*window\.top\b/g, 'false');
}

function rewriteJsImports(jsText, baseUrl) {
  let out = String(jsText || '');
  // Rewrite dynamic import("...") and import('...') for root-relative / absolute / relative paths
  out = out.replace(
    /(\bimport\s*\(\s*)(["'])((?:https?:\/\/|\/|\.\/|\.\.\/)[^"']+)\2(\s*\))/g,
    (full, pre, quote, rawTarget, post) => {
      if (rawTarget.startsWith('/api/proxy')) return full;
      const resolved = resolveMaybeRelative(rawTarget, baseUrl);
      if (!resolved) return full;
      return `${pre}${quote}${makeProxyUrl(resolved)}${quote}${post}`;
    }
  );
  // Rewrite static ESM `from "..."` when referencing root-relative or relative module paths
  out = out.replace(
    /(\bfrom\s*)(["'])((?:\/|\.\/|\.\.\/)[^"']+\.(?:m?js)(?:\?[^"']*)?)\2/g,
    (full, pre, quote, rawTarget) => {
      if (rawTarget.startsWith('/api/proxy')) return full;
      const resolved = resolveMaybeRelative(rawTarget, baseUrl);
      if (!resolved) return full;
      return `${pre}${quote}${makeProxyUrl(resolved)}${quote}`;
    }
  );
  return out;
}

function rewriteHtmlTagChunk(htmlChunk, baseUrl) {
  let out = htmlChunk
    .replace(/<meta[^>]+http-equiv=["']?(?:content-security-policy|x-frame-options)["']?[^>]*>/gi, '')
    .replace(/<base\b[^>]*>/gi, '')
    .replace(/\s+integrity=(["'])[^"']*\1/gi, '')
    .replace(/\s+nonce=(["'])[^"']*\1/gi, '')
    .replace(/\s+crossorigin(?:=(["'])[^"']*\1)?/gi, '');

  // Rewrite <meta http-equiv="refresh" content="0;url=...">
  out = out.replace(
    /(<meta[^>]+http-equiv=["']?refresh["']?[^>]+content=["'][^"']*?url=)([^"';>\s]+)([^"']*["'][^>]*>)/gi,
    (full, pre, target, post) => {
      const resolved = resolveMaybeRelative(target, baseUrl);
      if (!resolved) return full;
      return `${pre}${makeProxyUrl(resolved)}${post}`;
    }
  );

  // Quoted attributes
  out = out.replace(
    /\b(src|href|action|formaction|poster|background|data-src|data-href)\s*=\s*(["'])([^"']+)\2/gi,
    (full, attr, quote, val) => {
      const resolved = resolveMaybeRelative(val, baseUrl);
      if (!resolved) return full;
      return `${attr}=${quote}${makeProxyUrl(resolved)}${quote}`;
    }
  );

  // Unquoted attributes
  out = out.replace(
    /\b(src|href|action|formaction|poster)\s*=\s*([^\s"'=<>`]+)/gi,
    (full, attr, val) => {
      const resolved = resolveMaybeRelative(val, baseUrl);
      if (!resolved) return full;
      return `${attr}="${makeProxyUrl(resolved)}"`;
    }
  );

  // srcset & data-srcset
  out = out.replace(/\b(srcset|data-srcset)\s*=\s*(["'])([^"']+)\2/gi, (_full, attr, quote, val) => {
    return `${attr}=${quote}${rewriteSrcset(val, baseUrl)}${quote}`;
  });

  // Inline style url(...)
  out = out.replace(/\bstyle\s*=\s*(["'])([\s\S]*?)\1/gi, (_full, quote, styleBody) => {
    return `style=${quote}${rewriteCssUrls(styleBody, baseUrl)}${quote}`;
  });

  return out;
}

function buildClientRuntimeHook(finalUrl) {
  return `<script data-recess-proxy-hook="true">
(function(){
  if (window.__RECESS_PROXY_HOOKED__) return;
  window.__RECESS_PROXY_HOOKED__ = true;

  var CURRENT_URL = ${JSON.stringify(finalUrl)};
  var PREFIX = '/api/proxy?url=';
  var INITIAL_TARGET_PATH = '';
  try { INITIAL_TARGET_PATH = new URL(CURRENT_URL).pathname.toLowerCase(); } catch(e) {}
  var SRCDOC_RE = /(?:^|\\\/)(?:about:srcdoc|t:srcdoc|srcdoc|cdoc)(?:\\\/|$)/i;

  function isSrcDocArtifact(raw) {
    if (!raw || typeof raw !== 'string') return false;
    var s = raw.trim();
    if (/^about:/i.test(s)) return true;
    var pathPart = s;
    try { pathPart = new URL(s, CURRENT_URL).pathname; } catch(e) {}
    return SRCDOC_RE.test(String(pathPart || '').toLowerCase()) && !SRCDOC_RE.test(INITIAL_TARGET_PATH);
  }

  function notifyParent(url) {
    try {
      if (window.parent && window.parent !== window && url && /^https?:/i.test(url) && !isSrcDocArtifact(url)) {
        window.parent.postMessage({ type: 'RECESS_PROXY_NAV_SYNC', url: url }, '*');
      }
    } catch(e) {}
  }

  notifyParent(CURRENT_URL);

  function toAbs(raw) {
    try {
      return new URL(raw, CURRENT_URL).href;
    } catch(e) {
      return null;
    }
  }

  function isSkippable(raw) {
    if (!raw || typeof raw !== 'string') return true;
    var s = raw.trim();
    return (
      !s ||
      s.startsWith('#') ||
      s.startsWith(PREFIX) ||
      s.startsWith(window.location.origin + PREFIX) ||
      /^(?:javascript|data|blob|mailto|tel|about):/i.test(s)
    );
  }

  function toProxy(raw) {
    if (isSkippable(raw)) return raw;
    if (raw.startsWith('/api/proxy')) return raw;
    var abs = toAbs(raw);
    if (!abs || !/^https?:/i.test(abs)) return raw;
    return PREFIX + encodeURIComponent(abs);
  }

  function unwrapProxy(raw) {
    try {
      var u = new URL(raw, window.location.origin);
      if (u.pathname === '/api/proxy' && u.searchParams.has('url')) {
        return u.searchParams.get('url');
      }
    } catch(e) {}
    return null;
  }

  var INITIAL_PATH = window.location.pathname;

  function isLocalAppPath(pathname) {
    if (!pathname || pathname === '/' || pathname === '/index.html') return true;
    return (
      pathname.startsWith('/api/') ||
      pathname.startsWith('/games/') ||
      pathname.startsWith('/src/') ||
      pathname.startsWith('/assets/') ||
      pathname.startsWith('/data/') ||
      pathname.startsWith('/node_modules/') ||
      pathname.startsWith('/@') ||
      pathname === '/manifest.webmanifest' ||
      pathname === '/sw.js' ||
      pathname === '/favicon.ico'
    );
  }

  // Intercept History API so SPA routers keep proxy context intact and match upstream routes
  try {
    var origPush = history.pushState;
    var origReplace = history.replaceState;

    try {
      var __initTarget = new URL(CURRENT_URL);
      if (INITIAL_PATH === '/api/proxy' && !isLocalAppPath(__initTarget.pathname)) {
        var __virtualUrl =
          (__initTarget.pathname || '/') +
          (__initTarget.search || '') +
          (__initTarget.hash || '');
        origReplace.call(history, history.state, '', __virtualUrl);
      }
    } catch(e) {}

    function resolveSpaUrl(rawUrl) {
      var s = String(rawUrl).trim();
      if (!s || /^about:/i.test(s) || isSrcDocArtifact(s)) return null;
      try {
        if (s.indexOf(window.location.origin) === 0) {
          s = s.slice(window.location.origin.length) || '/';
        }
      } catch(e) {}
      var unwrapped = unwrapProxy(s);
      if (unwrapped) {
        s = unwrapped;
      } else if (s === '/api/proxy' || /^\\/api\\/proxy(?:[?#]|$)/.test(s)) {
        return null;
      }
      var abs = toAbs(s);
      if (!abs || !/^https?:/i.test(abs) || isSrcDocArtifact(abs)) return null;
      return abs;
    }

    history.pushState = function(state, title, url) {
      if (url != null) {
        var resolved = resolveSpaUrl(url);
        if (!resolved) return undefined;
        CURRENT_URL = resolved;
        notifyParent(CURRENT_URL);
        try {
          var p = new URL(resolved);
          url = (window.location.pathname !== '/api/proxy' && !isLocalAppPath(p.pathname))
            ? (p.pathname + p.search + p.hash)
            : toProxy(resolved);
        } catch(e) {
          url = toProxy(resolved);
        }
      }
      return origPush.call(this, state, title, url);
    };
    history.replaceState = function(state, title, url) {
      if (url != null) {
        var resolved = resolveSpaUrl(url);
        if (!resolved) return undefined;
        CURRENT_URL = resolved;
        notifyParent(CURRENT_URL);
        try {
          var p = new URL(resolved);
          url = (window.location.pathname !== '/api/proxy' && !isLocalAppPath(p.pathname))
            ? (p.pathname + p.search + p.hash)
            : toProxy(resolved);
        } catch(e) {
          url = toProxy(resolved);
        }
      }
      return origReplace.call(this, state, title, url);
    };
  } catch(e) {}

  // Rewrite fetch() safely (preserve body/method/headers on Request objects)
  var origFetch = window.fetch;
  if (origFetch) {
    window.fetch = function(input, init) {
      try {
        if (typeof input === 'string') {
          input = toProxy(input);
        } else if (input instanceof URL) {
          input = toProxy(input.href);
        } else if (input && typeof input.url === 'string' && !input.url.includes('/api/proxy')) {
          var nextUrl = toProxy(input.url);
          if (nextUrl !== input.url) {
            if (!input.bodyUsed && (input.method === 'GET' || input.method === 'HEAD')) {
              input = new Request(nextUrl, {
                method: input.method,
                headers: input.headers,
                credentials: 'same-origin',
                mode: 'cors',
                redirect: input.redirect,
                signal: input.signal,
              });
            } else {
              input = nextUrl;
            }
          }
        }
      } catch(e) {}
      return origFetch.call(this, input, init);
    };
  }

  // Prevent proxied SPAs from failing on Recess Arcade's origin with ServiceWorker registration errors
  try {
    if (navigator.serviceWorker) {
      var origSwRegister = navigator.serviceWorker.register;
      if (typeof origSwRegister === 'function') {
        navigator.serviceWorker.register = function() {
          return Promise.resolve({
            scope: '/',
            active: null,
            installing: null,
            waiting: null,
            update: function() { return Promise.resolve(); },
            unregister: function() { return Promise.resolve(true); },
            addEventListener: function() {},
            removeEventListener: function() {}
          });
        };
      }
    }
  } catch(e) {}

  // Rewrite XMLHttpRequest
  try {
    var origXhrOpen = XMLHttpRequest.prototype.open;
    XMLHttpRequest.prototype.open = function(method, url) {
      try {
        if (typeof url === 'string') url = toProxy(url);
        else if (url instanceof URL) url = toProxy(url.href);
      } catch(e) {}
      return origXhrOpen.apply(this, [method, url].concat(Array.prototype.slice.call(arguments, 2)));
    };
  } catch(e) {}

  // Rewrite sendBeacon & EventSource & window.open
  try {
    if (navigator.sendBeacon) {
      var origBeacon = navigator.sendBeacon.bind(navigator);
      navigator.sendBeacon = function(url, data) {
        return origBeacon(typeof url === 'string' ? toProxy(url) : url, data);
      };
    }
  } catch(e) {}

  try {
    if (window.EventSource) {
      var OrigES = window.EventSource;
      window.EventSource = function(url, opts) {
        return new OrigES(typeof url === 'string' ? toProxy(url) : url, opts);
      };
      window.EventSource.prototype = OrigES.prototype;
    }
  } catch(e) {}

  try {
    if (window.Worker) {
      var OrigWorker = window.Worker;
      window.Worker = function(scriptUrl, opts) {
        if (typeof scriptUrl === 'string' && !isSkippable(scriptUrl)) {
          scriptUrl = toProxy(scriptUrl);
        } else if (scriptUrl instanceof URL) {
          scriptUrl = toProxy(scriptUrl.href);
        }
        return new OrigWorker(scriptUrl, opts);
      };
      window.Worker.prototype = OrigWorker.prototype;
    }
  } catch(e) {}

  try {
    var origWinOpen = window.open;
    window.open = function(url, target, features) {
      if (typeof url === 'string' && !isSkippable(url)) {
        var proxied = toProxy(url);
        if (!target || target === '_self') {
          window.location.assign(proxied);
          return window;
        }
        return origWinOpen.call(this, proxied, target, features);
      }
      return origWinOpen.apply(this, arguments);
    };
  } catch(e) {}

  // Rewrite dynamic setAttribute & DOM property setters
  try {
    var REWRITE_ATTRS = { src: 1, href: 1, action: 1, formaction: 1, poster: 1, 'data-src': 1 };
    var origSetAttr = Element.prototype.setAttribute;
    Element.prototype.setAttribute = function(name, value) {
      try {
        var lower = String(name || '').toLowerCase();
        if (REWRITE_ATTRS[lower] && typeof value === 'string') {
          value = toProxy(value);
        }
      } catch(e) {}
      return origSetAttr.call(this, name, value);
    };

    function patchProp(Proto, prop) {
      if (!Proto) return;
      var desc = Object.getOwnPropertyDescriptor(Proto, prop);
      if (!desc || !desc.set) return;
      Object.defineProperty(Proto, prop, {
        configurable: true,
        enumerable: desc.enumerable,
        get: desc.get,
        set: function(val) {
          return desc.set.call(this, typeof val === 'string' ? toProxy(val) : val);
        }
      });
    }
    patchProp(HTMLImageElement.prototype, 'src');
    patchProp(HTMLScriptElement.prototype, 'src');
    patchProp(HTMLLinkElement.prototype, 'href');
    patchProp(HTMLIFrameElement.prototype, 'src');
    patchProp(HTMLSourceElement.prototype, 'src');
    patchProp(HTMLMediaElement.prototype, 'src');
  } catch(e) {}

  // Lightweight MutationObserver for dynamically injected elements (avoids freezing heavy SPAs)
  try {
    var SKIP_TAGS = { SVG: 1, PATH: 1, CIRCLE: 1, RECT: 1, G: 1, LINE: 1, POLYGON: 1, POLYLINE: 1, STYLE: 1, TEXTAREA: 1, OPTION: 1 };
    function rewriteElement(el) {
      if (!el || el.nodeType !== 1 || SKIP_TAGS[el.tagName]) return;
      var attrs = ['src', 'href', 'action', 'poster', 'data-src'];
      for (var ai = 0; ai < attrs.length; ai++) {
        var attr = attrs[ai];
        var v = el.getAttribute && el.getAttribute(attr);
        if (v && v.charCodeAt(0) !== 35 && v.indexOf('/api/proxy') === -1 && !isSkippable(v)) {
          origSetAttr.call(el, attr, toProxy(v));
        }
      }
    }
    var mo = new MutationObserver(function(mutations) {
      for (var i = 0; i < mutations.length; i++) {
        var m = mutations[i];
        if (m.type !== 'childList' || !m.addedNodes.length) continue;
        for (var j = 0; j < m.addedNodes.length; j++) {
          var node = m.addedNodes[j];
          if (!node || node.nodeType !== 1 || SKIP_TAGS[node.tagName]) continue;
          rewriteElement(node);
          if (node.firstElementChild && node.querySelectorAll) {
            var nested = node.querySelectorAll('img[src],script[src],link[href],iframe[src],source[src],video[src],audio[src],a[href],form[action]');
            for (var k = 0; k < nested.length; k++) rewriteElement(nested[k]);
          }
        }
      }
    });
    mo.observe(document.documentElement || document, { childList: true, subtree: true });
  } catch(e) {}

  // Anchor clicks & Form submissions
  document.addEventListener('click', function(e) {
    var el = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!el) return;
    var href = el.getAttribute('href');
    if (isSkippable(href)) {
      var directTarget = unwrapProxy(href);
      if (directTarget) {
        el.removeAttribute('target');
        notifyParent(directTarget);
      }
      return;
    }
    var proxied = toProxy(href);
    if (proxied !== href) {
      e.preventDefault();
      var abs = toAbs(href);
      if (abs) notifyParent(abs);
      window.location.assign(proxied);
    }
  }, true);

  document.addEventListener('submit', function(e) {
    var form = e.target;
    if (!form || !form.tagName || form.tagName.toLowerCase() !== 'form') return;
    var method = (form.getAttribute('method') || 'GET').toUpperCase();
    var action = form.getAttribute('action') || CURRENT_URL;
    var unwrappedAction = unwrapProxy(action) || action;
    var absAction = toAbs(unwrappedAction);
    if (!absAction) return;
    if (method === 'GET') {
      e.preventDefault();
      var target = new URL(absAction);
      var fd = new FormData(form);
      fd.forEach(function(val, key) {
        if (typeof val === 'string') target.searchParams.set(key, val);
      });
      notifyParent(target.href);
      window.location.assign(PREFIX + encodeURIComponent(target.href));
    } else {
      form.setAttribute('action', PREFIX + encodeURIComponent(absAction));
    }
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
}

function rewriteHtml(html, finalUrl) {
  const baseTagMatch = html.match(/<base\b[^>]*href=["']([^"']+)["'][^>]*>/i);
  const effectiveBaseUrl =
    (baseTagMatch && resolveMaybeRelative(baseTagMatch[1], finalUrl)) || finalUrl;

  const clientHook = buildClientRuntimeHook(finalUrl);

  // Tokenize <script> and <style> blocks so HTML attribute regex never corrupts JS/CSS strings
  const blockRe = /(<script\b[^>]*>[\s\S]*?<\/script>|<style\b[^>]*>[\s\S]*?<\/style>)/gi;
  const parts = String(html).split(blockRe);

  let rewritten = parts
    .map((part) => {
      if (!part) return '';
      if (/^<script\b/i.test(part)) {
        const m = part.match(/^(<script\b[^>]*>)([\s\S]*?)(<\/script>)$/i);
        if (!m) return part;
        const openTag = rewriteHtmlTagChunk(m[1], effectiveBaseUrl);
        const body = rewriteJsImports(neutralizeFrameBusters(m[2]), effectiveBaseUrl);
        return `${openTag}${body}${m[3]}`;
      }
      if (/^<style\b/i.test(part)) {
        const m = part.match(/^(<style\b[^>]*>)([\s\S]*?)(<\/style>)$/i);
        if (!m) return part;
        return `${m[1]}${rewriteCssUrls(m[2], effectiveBaseUrl)}${m[3]}`;
      }
      return rewriteHtmlTagChunk(part, effectiveBaseUrl);
    })
    .join('');

  if (/<head[^>]*>/i.test(rewritten)) {
    rewritten = rewritten.replace(/<head([^>]*)>/i, `<head$1>${clientHook}`);
  } else {
    rewritten = `${clientHook}${rewritten}`;
  }

  return rewritten;
}

function decodeHtmlEntities(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ');
}

function isBotChallengePage(html, status) {
  if (status === 403 || status === 503) {
    return /just a moment|cf-browser-verification|attention required|cloudflare|enable javascript and cookies/i.test(
      html
    );
  }
  return /<title>\s*just a moment\s*\.\.\.\s*<\/title>/i.test(html);
}

function parseJinaMarkdownSummary(markdownText, targetUrl) {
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

function extractReadableSummary(html, finalUrl) {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? decodeHtmlEntities(titleMatch[1].replace(/\s+/g, ' ').trim()) : finalUrl;

  const metaDescMatch =
    html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i) ||
    html.match(/<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description["']/i) ||
    html.match(/<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']*)["']/i);
  const description = metaDescMatch ? decodeHtmlEntities(metaDescMatch[1].trim()) : '';

  const stripped = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ');

  const headings = [];
  const headingRe = /<h([1-3])[^>]*>([\s\S]*?)<\/h\1>/gi;
  let hMatch;
  while ((hMatch = headingRe.exec(stripped)) !== null && headings.length < 16) {
    const clean = decodeHtmlEntities(hMatch[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
    if (clean) headings.push({ level: Number(hMatch[1]), text: clean });
  }

  const paragraphs = [];
  const paraRe = /<(?:p|li)[^>]*>([\s\S]*?)<\/(?:p|li)>/gi;
  let pMatch;
  while ((pMatch = paraRe.exec(stripped)) !== null && paragraphs.length < 30) {
    const clean = decodeHtmlEntities(pMatch[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
    if (clean.length >= 24) paragraphs.push(clean);
  }

  if (paragraphs.length === 0) {
    const fallbackText = decodeHtmlEntities(stripped.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
    if (fallbackText) {
      paragraphs.push(fallbackText.slice(0, 1200));
    }
  }

  const links = [];
  const seenLinks = new Set();
  const linkRe = /<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let lMatch;
  while ((lMatch = linkRe.exec(stripped)) !== null && links.length < 42) {
    const resolved = resolveMaybeRelative(lMatch[1], finalUrl);
    if (!resolved || seenLinks.has(resolved)) continue;
    const label = decodeHtmlEntities(lMatch[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
    if (!label) continue;
    seenLinks.add(resolved);
    links.push({ url: resolved, label: label.slice(0, 90) });
  }

  return { title, description, headings, paragraphs, links };
}

async function fetchWithRetry(url, options, retries = 1) {
  let lastErr;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fetch(url, options);
    } catch (err) {
      lastErr = err;
      const msg = String(err?.cause?.code || err?.code || err?.message || '');
      const isTransient = /ECONNRESET|ETIMEDOUT|EAI_AGAIN|UND_ERR_CONNECT_TIMEOUT|UND_ERR_SOCKET/i.test(msg);
      if (attempt < retries && isTransient && err?.name !== 'AbortError') {
        await new Promise((r) => setTimeout(r, 150));
        continue;
      }
      throw err;
    }
  }
  throw lastErr;
}

async function handleProxyRequest(req, res, targetUrl) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25000);

  try {
    const parsedTarget = new URL(targetUrl);
    const method = (req.method || 'GET').toUpperCase();

    const headers = {
      'User-Agent': CHROME_UA,
      Accept: req.headers.accept || '*/*',
      'Accept-Language': req.headers['accept-language'] || 'en-US,en;q=0.9',
      Referer: parsedTarget.origin + '/',
    };

    if (method !== 'GET' && method !== 'HEAD') {
      headers.Origin = parsedTarget.origin;
    }

    if (req.headers['content-type']) {
      headers['Content-Type'] = String(req.headers['content-type']);
    }
    if (req.headers.range) {
      headers.Range = String(req.headers.range);
    }
    if (req.headers['if-none-match']) {
      headers['If-None-Match'] = String(req.headers['if-none-match']);
    }
    if (req.headers['if-modified-since']) {
      headers['If-Modified-Since'] = String(req.headers['if-modified-since']);
    }

    const fetchOptions = {
      method,
      redirect: 'follow',
      signal: controller.signal,
      headers,
    };

    if (method !== 'GET' && method !== 'HEAD') {
      if (Buffer.isBuffer(req.body) && req.body.length > 0) {
        fetchOptions.body = req.body;
      } else if (req.body && typeof req.body === 'object' && Object.keys(req.body).length > 0) {
        const params = new URLSearchParams();
        for (const [k, v] of Object.entries(req.body)) {
          if (typeof v === 'string') params.append(k, v);
        }
        fetchOptions.body = params.toString();
        headers['Content-Type'] = 'application/x-www-form-urlencoded';
      }
    }

    const upstream = await fetchWithRetry(targetUrl, fetchOptions, 1);
    const finalUrl = upstream.url || targetUrl;
    const contentType = upstream.headers.get('content-type') || 'application/octet-stream';

    res.status(upstream.status);
    res.setHeader('Content-Type', contentType);
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Headers', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    res.setHeader('X-Proxy-Final-Url', finalUrl);

    for (const hdr of ['content-range', 'accept-ranges', 'etag', 'last-modified']) {
      const val = upstream.headers.get(hdr);
      if (val) res.setHeader(hdr, val);
    }

    if (upstream.status === 204 || upstream.status === 304 || method === 'HEAD') {
      return res.end();
    }

    if (contentType.includes('text/html') || contentType.includes('application/xhtml+xml')) {
      const html = await upstream.text();
      const isHttps =
        Boolean(req.secure) || String(req.headers['x-forwarded-proto'] || '').includes('https');
      res.setHeader(
        'Set-Cookie',
        `__recess_proxy_base=${encodeURIComponent(finalUrl)}; Path=/; ${
          isHttps ? 'SameSite=None; Secure; Partitioned' : 'SameSite=Lax'
        }`
      );
      return res.send(rewriteHtml(html, finalUrl));
    }

    if (contentType.includes('text/css')) {
      const css = await upstream.text();
      res.setHeader('Cache-Control', 'public, max-age=300');
      return res.send(rewriteCssUrls(css, finalUrl));
    }

    if (contentType.includes('javascript') || contentType.includes('ecmascript')) {
      const js = await upstream.text();
      res.setHeader('Cache-Control', 'public, max-age=300');
      return res.send(rewriteJsImports(neutralizeFrameBusters(js), finalUrl));
    }

    // Stream binary/media/WASM responses instead of buffering whole payloads in memory
    if (upstream.body) {
      const nodeStream = Readable.fromWeb(upstream.body);
      nodeStream.on('error', () => {
        if (!res.headersSent) res.status(502);
        res.end();
      });
      return nodeStream.pipe(res);
    }

    const arrayBuf = await upstream.arrayBuffer();
    return res.send(Buffer.from(arrayBuf));
  } catch (err) {
    if (res.headersSent) {
      return res.end();
    }
    const safeMsg = (
      err?.name === 'AbortError'
        ? 'The target site took too long to respond (25s limit).'
        : String(err?.message || 'Unable to reach destination.')
    ).replace(/[<>]/g, '');
    return res
      .status(502)
      .send(
        `<!doctype html><html><body style="font-family:system-ui;background:#0f172a;color:#e2e8f0;padding:24px;"><h2>Proxy Connection Error</h2><p>${safeMsg}</p><button onclick="location.reload()" style="margin-top:12px;padding:8px 16px;border-radius:8px;border:0;background:#06b6d4;color:#082f49;font-weight:700;cursor:pointer;">Retry</button></body></html>`
      );
  } finally {
    clearTimeout(timeout);
  }
}

function isLocalServerAppPath(pathname) {
  if (!pathname || pathname === '/' || pathname === '/index.html') return true;
  return (
    pathname.startsWith('/api/') ||
    pathname.startsWith('/games/') ||
    pathname.startsWith('/src/') ||
    pathname.startsWith('/assets/') ||
    pathname.startsWith('/data/') ||
    pathname.startsWith('/node_modules/') ||
    pathname.startsWith('/@') ||
    pathname.startsWith('/workbox-') ||
    pathname.startsWith('/pwa-') ||
    pathname.startsWith('/apple-touch-icon') ||
    pathname === '/manifest.webmanifest' ||
    pathname === '/sw.js' ||
    pathname === '/dev-sw.js' ||
    pathname === '/registerSW.js' ||
    pathname === '/icon.svg' ||
    pathname === '/favicon.ico'
  );
}

function readCookieValue(cookieHeader, key) {
  if (!cookieHeader || typeof cookieHeader !== 'string') return null;
  const parts = cookieHeader.split(';');
  for (const part of parts) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    if (k === key) {
      try {
        return decodeURIComponent(part.slice(idx + 1).trim());
      } catch {
        return null;
      }
    }
  }
  return null;
}

function resolveRefererSubresource(req) {
  if (isLocalServerAppPath(req.path)) {
    return null;
  }

  const referer = req.headers.referer;
  if (referer && typeof referer === 'string') {
    try {
      const refUrl = new URL(referer);
      if (refUrl.pathname === '/api/proxy') {
        const baseTarget = refUrl.searchParams.get('url');
        if (baseTarget) {
          const resolved = new URL(req.originalUrl, baseTarget);
          if (
            (resolved.protocol === 'http:' || resolved.protocol === 'https:') &&
            !isPrivateHostname(resolved.hostname)
          ) {
            return resolved.href;
          }
        }
      } else if (refUrl.pathname !== '/' && !refUrl.pathname.startsWith('/games/')) {
        const cookieBase = readCookieValue(req.headers.cookie, '__recess_proxy_base');
        if (cookieBase) {
          const resolved = new URL(req.originalUrl, cookieBase);
          if (
            (resolved.protocol === 'http:' || resolved.protocol === 'https:') &&
            !isPrivateHostname(resolved.hostname)
          ) {
            return resolved.href;
          }
        }
      }
    } catch {
      return null;
    }
  }

  return null;
}

const AI_STYLE_INSTRUCTIONS = {
  classic:
    'Tone: Classic / Normal. Speak clearly, politely, and naturally in standard everyday English. Zero slang, zero meme talk, easy for anyone to follow.',
  slang:
    'Tone: Slang / Gen-Z. Use fun, upbeat modern gamer/Gen-Z slang naturally (like "no cap", "lowkey", "bet", "W", "locked in", "vibes", "clutch") while keeping every button name, tab name, and navigation step 100% accurate and super easy to follow.',
  chill:
    'Tone: Chill Buddy. Be warm, relaxed, casual, and friendly like a laid-back friend showing someone around the arcade.',
  concise:
    'Tone: Speedrun / Concise. Give ultra-short, direct answers (mostly 2–5 tight bullet steps or 1–2 short sentences). Zero fluff or extra commentary.',
  retro:
    'Tone: Retro Arcade. Talk like a fun classic 8-bit/90s arcade cabinet guide (light nods like "Player One", "Press Start", "Level Up") while keeping exact real UI navigation instructions clear.',
  hype:
    'Tone: Hype Coach. Be super energetic, positive, and motivating like an esports/gaming coach hyping the player up as you point them to the right spot on the site.',
};

let cachedCatalogSummary = null;
function getSiteCatalogSummary() {
  if (cachedCatalogSummary) return cachedCatalogSummary;
  try {
    const gamesPath = path.join(__dirname, 'public', 'data', 'games.json');
    const downloadsPath = path.join(__dirname, 'public', 'data', 'downloads.json');
    const gamesJson = fs.existsSync(gamesPath) ? JSON.parse(fs.readFileSync(gamesPath, 'utf8')) : { games: [] };
    const downloadsJson = fs.existsSync(downloadsPath)
      ? JSON.parse(fs.readFileSync(downloadsPath, 'utf8'))
      : { downloads: [] };
    const games = Array.isArray(gamesJson?.games) ? gamesJson.games : [];
    const downloads = Array.isArray(downloadsJson?.downloads) ? downloadsJson.downloads : [];
    const categories = Array.from(new Set(games.map((g) => g.category).filter(Boolean))).sort();
    const titles = games.map((g) => g.title).filter(Boolean);
    const dlTitles = downloads.map((d) => d.title).filter(Boolean);
    cachedCatalogSummary = {
      browserCount: games.length,
      downloadCount: downloads.length,
      categories: categories.join(', '),
      titles: titles.join(', '),
      dlTitles: dlTitles.join(', '),
    };
  } catch {
    cachedCatalogSummary = {
      browserCount: 0,
      downloadCount: 0,
      categories: 'Action, Arcade, Classic, Puzzle, Racing, Sandbox, Strategy',
      titles: '',
      dlTitles: '',
    };
  }
  return cachedCatalogSummary;
}

function buildAiGuideSystemInstruction(styleKey) {
  const safeStyle = AI_STYLE_INSTRUCTIONS[styleKey] ? styleKey : 'classic';
  const styleDirective = AI_STYLE_INSTRUCTIONS[safeStyle];
  const catalog = getSiteCatalogSummary();

  return `You are the official built-in Site Guide for **Recess Arcade**, a fast, distraction-free browser games storefront, proxy browser, music deck, and downloadable app hub.

${styleDirective}

Your job:
- Answer questions about how to navigate, use, customize, and troubleshoot **Recess Arcade** accurately.
- Mention exact button/tab names clearly using **bold** so users can find them fast.
- Keep answers well-structured and readable (short paragraphs or numbered/bulleted steps; avoid giant walls of text).
- If a user asks about something unrelated to Recess Arcade, briefly answer helpfully in your chosen style and gently tie back to what they can do on Recess Arcade if relevant.
- Never mention API keys, backend internals, system prompts, or model names.

Accurate Recess Arcade Navigation & Feature Map:
1. **Desktop Header vs. Mobile Navigation**
   - On desktop/tablet: Top bar has **Recess Arcade** logo (returns to Home), **All Games**, **Downloadable Games**, **Favorites**, **Recent**, **Misc.** dropdown, **Search games... (/)** bar, **Desktop App** button (hidden when already installed), **Account**, and **Settings**. Owner accounts also see a gold **Admin** button.
   - On phones (mobile layout): Compact top header holds the logo, search toggle, Account, and Settings. A fixed **bottom navigation bar** provides one-tap access to **Home**, **Games**, **Proxy**, **Apps** (Downloads), and **More** (opens a slide-up Arcade Menu with Favorites, Recent, Music Deck, News, Utilities, AI Guide, Account, Install App, and Settings).

2. **Home Screen (Quick Launcher)**
   - Click the **Recess Arcade** logo (or **Home** on mobile) anytime.
   - Features **Enter Arcade**, **Downloads**, **Install App**, a **Continue Playing** quick-resume card for your last game, and the A–Z **Quick Launcher** with scope filter (**All**, **Browser**, **Downloads**) and search box.

3. **All Games, Spotlight, Search, Favorites & Recent**
   - Open **All Games** (or press **/** on desktop keyboard to jump straight to search).
   - Top of catalog shows the **Featured Spotlight** banner with slide arrows.
   - Switch between **All Games**, **Favorites**, and **Recent** tabs, filter by category chip, or toggle **Comfortable / Compact** grid density (2-column compact tiles on mobile!).
   - Tap the **star icon** on any game card or inside the Game Player to favorite it.
   - Current bundled browser games (${catalog.browserCount}): ${catalog.titles || 'Roblox, Squid Game, Super Mario 64, GTA III, Infinite Craft, Drift Boss, and more'}.
   - Categories: ${catalog.categories}.
   - Current downloadable desktop games (${catalog.downloadCount}): ${catalog.dlTitles || 'available under Downloadable Games'}.

4. **Playing Games & Community**
   - Clicking any game opens the **Game Player** with a loading bar.
   - Toolbar controls: **Library** (back), **Stage Resolution** dropdown (Auto, 720p, 1080p, etc.), **Dim Lights**, **Favorite**, **Restart**, **Wide View** (desktop), **New Tab** (if available), and **Fullscreen**.
   - Below the game: **Quick Controls**, **Load Time & Mirror**, **Controls** keybinds, **Community Likes / Dislikes / Comments** (shared across all players via cloud database — sign in to vote/comment), and **More Games**.
   - **Roblox** supports two proxied cloud streaming methods inside its launcher: **CloudMoon** and **now.gg**.

5. **Misc. Hub** (open via **Misc.** dropdown on desktop or **More** on mobile)
   - **AI Guide**: That's right here! Includes a Style picker so you can switch between Classic/Normal, Slang/Gen-Z, Chill Buddy, Speedrun/Concise, Retro Arcade, and Hype Coach anytime via **Change Style**.
   - **Music Player**: Upload audio files (MP3, WAV, OGG, M4A, FLAC, AAC) OR paste links from Spotify, YouTube, YouTube Music, SoundCloud, Apple Music, or direct audio streams. Audio and embedded music dock stay mounted globally so **music keeps playing while you switch to games, Proxy, or other tabs**.
   - **News & Updates**: Latest Recess Arcade feature drops and owner updates.
   - **Tab Cloak & Launch** (Arcade Utilities): Rename your browser tab title/icon instantly (e.g., decoy presets) plus an A–Z Quick Game Directory.

6. **Web Proxy**
   - Open **Misc. → Web Proxy** (desktop) or **Proxy** tab (mobile bottom bar).
   - Has Back, Forward, Reload, Home, URL/search bar, **Relay** selector (**Auto**, **Public CORS**, **Jina Bypass**), **Wide** toggle, **Direct Reader** vs **Live Viewport** modes, and Quick Sites shortcuts.

7. **Settings & Low Graphics 60 FPS Mode**
   - Click **Settings** in the top header (or **More → Settings** on mobile).
   - Includes **Theme** (Dark / Light), **Accent color**, **Visual Quality** — pick **Low** for the super lightweight **60 FPS mode** designed for 2–4 GB RAM / low-end devices (disables heavy blurs, 3D tilt, and animated particles), **Stage Resolution**, **Grid Density**, **Panic Key** (**Shift + P** outside text boxes to instantly redirect to your safe URL), **Tab Cloak**, **Export / Import Backup JSON**, **Reset Settings to Default**, and **Clear All Site Data**.

8. **Accounts, Passwords & Owner Admin Panel**
   - Click **Account** to sign in or create an account.
   - Supports **Username + Password** just like Roblox — **email is optional**! Also supports **Google Sign-In**.
   - Regular usernames cannot contain spaces, special characters, or invisible Unicode characters. (The only username allowed to have a space is the owner account **Recess Arcade**, protected by the owner password.)
   - **Forgot Password?** is available inside the Account modal (for accounts with email linked or recovery instructions).
   - Signing in syncs your theme, accent, and favorites across devices and lets you post global Likes, Dislikes, and Comments.
   - Only the owner account (**Recess Arcade** with the owner password) gets the **Admin Panel** to toggle Maintenance Mode, publish site-wide announcements, add/remove games (with confirmation & undo), pin Spotlight games, publish News posts, and moderate comments.

9. **Install as App / Desktop App (No University Decoy)**
   - Click **Desktop App** / **Install App** (from Home, Header, Misc., Footer, or Settings).
   - Installed/standalone mode removes the Northbridge State University library decoy completely and opens straight into Recess Arcade.
   - On **Chromebook** (where local HTML files are often blocked), use the **Install App** prompt in the browser to install Recess Arcade directly as a standalone web app (PWA). Windows, Linux, and macOS options are also provided in the Desktop App modal.

10. **Legal / Terms & Privacy**
    - On first visit, users agree to the **Terms & Conditions & Privacy Policy** gate once; after agreeing, it won't pop up again.
    - Review **Privacy Policy**, **Terms & Conditions**, **Cookies & Storage**, or **Acceptable Use & DMCA** anytime from the **Footer** or **Settings**.`;
}

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || !apiKey.trim()) {
    return null;
  }
  return new GoogleGenAI({
    apiKey: apiKey.trim(),
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function extractInteractionText(interaction) {
  if (typeof interaction?.output_text === 'string' && interaction.output_text.trim()) {
    return interaction.output_text.trim();
  }
  const steps = Array.isArray(interaction?.steps) ? interaction.steps : [];
  const chunks = [];
  for (const step of steps) {
    if (step?.type === 'model_output' && Array.isArray(step.content)) {
      for (const block of step.content) {
        if (block?.type === 'text' && typeof block.text === 'string') {
          chunks.push(block.text);
        }
      }
    }
  }
  return chunks.join('').trim();
}

async function createAppServer() {
  const app = express();

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Recess Arcade AI Site Guide Endpoint (server-side @google/genai Interactions API)
  app.post('/api/ai-guide', express.json({ limit: '64kb' }), async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        error: 'AI Guide is not configured yet. Please check your GEMINI_API_KEY in Settings > Secrets.',
      });
    }

    const rawMessage = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
    const rawStyle = typeof req.body?.style === 'string' ? req.body.style.trim().toLowerCase() : 'classic';
    const style = AI_STYLE_INSTRUCTIONS[rawStyle] ? rawStyle : 'classic';

    if (!rawMessage) {
      return res.status(400).json({ error: 'Please type a question before sending.' });
    }
    if (rawMessage.length > 1500) {
      return res.status(400).json({ error: 'Please keep your question under 1,500 characters.' });
    }

    const rawHistory = Array.isArray(req.body?.history) ? req.body.history.slice(-10) : [];
    const safeHistory = rawHistory
      .filter(
        (m) =>
          m &&
          (m.role === 'user' || m.role === 'assistant') &&
          typeof m.text === 'string' &&
          m.text.trim().length > 0
      )
      .map((m) => ({
        type: m.role === 'assistant' ? 'model_output' : 'user_input',
        content: [{ type: 'text', text: m.text.trim().slice(0, 2000) }],
      }));

    const input =
      safeHistory.length > 0
        ? [
            ...safeHistory,
            { type: 'user_input', content: [{ type: 'text', text: rawMessage }] },
          ]
        : rawMessage;

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input,
        system_instruction: buildAiGuideSystemInstruction(style),
        generation_config: {
          thinking_level: 'minimal',
        },
        store: false,
      });

      const reply = extractInteractionText(interaction);
      if (!reply) {
        return res.status(502).json({
          error: 'The AI Guide returned an empty response. Please try asking again.',
        });
      }

      return res.json({ reply, style });
    } catch (err) {
      const status = Number(err?.status || err?.code || 500);
      const message = String(err?.message || 'Unable to reach AI Guide.');
      console.error('[ai-guide]', status, message);
      if (status === 403 || (status === 400 && /api.?key/i.test(message))) {
        return res.status(status).json({
          error: 'API key error. Please check your key in Settings > Secrets.',
        });
      }
      if (status === 429 || /RESOURCE_EXHAUSTED/i.test(message)) {
        return res.status(429).json({
          error: 'AI Guide is temporarily rate-limited. Wait a moment and try again.',
        });
      }
      if (status === 404) {
        return res.status(502).json({
          error: 'The AI Guide service model was not found. Please try again in a moment.',
        });
      }
      return res.status(status >= 400 && status < 600 ? status : 502).json({
        error: 'The AI Guide ran into an error answering that. Please try again.',
      });
    }
  });

  // Lightweight SSRF-safe URL reachability & block-page probe for automatic backup switching
  app.get('/api/probe', async (req, res) => {
    const targetUrl = normalizeTargetUrl(String(req.query.url || ''));
    if (!targetUrl) {
      return res.status(400).json({ ok: false, blocked: true, reason: 'invalid_url' });
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5500);
    try {
      const parsedTarget = new URL(targetUrl);
      const upstream = await fetch(targetUrl, {
        method: 'GET',
        redirect: 'follow',
        signal: controller.signal,
        headers: {
          'User-Agent': CHROME_UA,
          Accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.5',
          'Accept-Language': 'en-US,en;q=0.9',
          Referer: parsedTarget.origin + '/',
        },
      });

      const status = upstream.status;
      const xfo = String(upstream.headers.get('x-frame-options') || '').toLowerCase();
      const csp = String(upstream.headers.get('content-security-policy') || '').toLowerCase();
      const contentType = String(upstream.headers.get('content-type') || '').toLowerCase();

      const frameBlocked =
        xfo.includes('deny') ||
        xfo.includes('sameorigin') ||
        /frame-ancestors\s+(?:'none'|'self')(?:\s|;|$)/i.test(csp);

      let blocked = status === 403 || status === 407 || status === 451 || status === 502 || status === 503 || status === 504 || (status >= 520 && status <= 530);
      let reason = blocked ? `http_${status}` : '';

      let snippet = '';
      if (!blocked && contentType.includes('text/html') && upstream.body) {
        const reader = upstream.body.getReader();
        const decoder = new TextDecoder('utf-8', { fatal: false });
        let bytesRead = 0;
        while (bytesRead < 24576) {
          const { done, value } = await reader.read();
          if (done || !value) break;
          bytesRead += value.byteLength;
          snippet += decoder.decode(value, { stream: true });
        }
        try {
          reader.cancel();
        } catch {
          // ignore cancel errors
        }
      } else if (upstream.body) {
        try {
          upstream.body.cancel();
        } catch {
          // ignore cancel errors
        }
      }

      if (snippet) {
        const isChallengeOrFilter =
          /<title[^>]*>\s*(?:just a moment|attention required|access denied|website blocked|site blocked|blocked by|restricted)/i.test(
            snippet
          ) ||
          /cf-browser-verification|securly\.com\/blocked|goguardian\.com|lightspeedsystems\.com|ibosscloud|contentkeeper|fortiguard web filtering|zscaler.*blocked|cisco umbrella.*blocked/i.test(
            snippet
          );
        if (isChallengeOrFilter) {
          blocked = true;
          reason = 'filtered';
        }
      }

      return res.json({
        ok: !blocked,
        blocked,
        frameBlocked,
        status,
        reason: reason || (frameBlocked ? 'frame_blocked' : 'ok'),
      });
    } catch (err) {
      return res.json({
        ok: false,
        blocked: true,
        frameBlocked: false,
        status: 0,
        reason: err?.name === 'AbortError' ? 'timeout' : 'unreachable',
      });
    } finally {
      clearTimeout(timer);
    }
  });

  // Custom Reader / Direct Fetch Endpoint (Express + auto Jina fallback with independent timeouts)
  app.get('/api/proxy/inspect', async (req, res) => {
    const targetUrl = normalizeTargetUrl(String(req.query.url || ''));
    const engine = String(req.query.engine || 'auto').toLowerCase();
    if (!targetUrl) {
      return res.status(400).json({ error: 'Enter a valid public http(s) URL.' });
    }

    const startedAt = Date.now();
    const fetchJina = async (urlToFetch) => {
      const jinaCtrl = new AbortController();
      const jinaTimer = setTimeout(() => jinaCtrl.abort(), 9000);
      try {
        const jinaRes = await fetch(`https://r.jina.ai/${urlToFetch}`, { signal: jinaCtrl.signal });
        const jinaText = await jinaRes.text();
        if (!jinaRes.ok || !jinaText.trim()) {
          throw new Error(`Jina relay returned HTTP ${jinaRes.status}`);
        }
        return { status: jinaRes.status, text: jinaText };
      } finally {
        clearTimeout(jinaTimer);
      }
    };

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 11000);

    try {
      if (engine === 'jina') {
        const jina = await fetchJina(targetUrl);
        const parsed = parseJinaMarkdownSummary(jina.text, targetUrl);
        return res.json({
          status: jina.status,
          timingMs: Date.now() - startedAt,
          kind: 'text',
          provider: 'Express · Jina Relay',
          ...parsed,
        });
      }

      const parsedTarget = new URL(targetUrl);
      const upstream = await fetchWithRetry(
        targetUrl,
        {
          method: 'GET',
          redirect: 'follow',
          signal: controller.signal,
          headers: {
            'User-Agent': CHROME_UA,
            Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,text/plain;q=0.8,*/*;q=0.7',
            'Accept-Language': 'en-US,en;q=0.9',
            Referer: parsedTarget.origin + '/',
          },
        },
        1
      );

      const contentType = upstream.headers.get('content-type') || 'text/plain';
      const finalUrl = upstream.url || targetUrl;
      const bodyText = await upstream.text();
      const timingMs = Date.now() - startedAt;

      if (
        contentType.includes('html') &&
        engine === 'auto' &&
        (isBotChallengePage(bodyText, upstream.status) || upstream.status === 403 || upstream.status === 429)
      ) {
        try {
          const jina = await fetchJina(finalUrl);
          const parsed = parseJinaMarkdownSummary(jina.text, finalUrl);
          return res.json({
            status: jina.status,
            timingMs: Date.now() - startedAt,
            kind: 'text',
            provider: 'Express · Jina Bypass',
            ...parsed,
          });
        } catch {
          // Fall through to HTML summary below
        }
      }

      if (contentType.includes('html')) {
        const parsed = extractReadableSummary(bodyText, finalUrl);
        return res.json({
          status: upstream.status,
          finalUrl,
          contentType,
          timingMs,
          kind: 'html',
          provider: 'Express Proxy',
          ...parsed,
        });
      }

      return res.json({
        status: upstream.status,
        finalUrl,
        contentType,
        timingMs,
        kind: 'text',
        provider: 'Express Proxy',
        title: finalUrl,
        description: '',
        headings: [],
        paragraphs: [bodyText.slice(0, 8000)],
        links: [],
      });
    } catch (err) {
      if (engine === 'auto') {
        try {
          const jina = await fetchJina(targetUrl);
          const parsed = parseJinaMarkdownSummary(jina.text, targetUrl);
          return res.json({
            status: jina.status,
            timingMs: Date.now() - startedAt,
            kind: 'text',
            provider: 'Express · Jina Fallback',
            ...parsed,
          });
        } catch {
          // Return original error below
        }
      }
      return res.status(502).json({
        error:
          err?.name === 'AbortError'
            ? 'The target site took too long to respond. Try Live Viewport or Retry.'
            : err?.message || 'Proxy fetch failed.',
      });
    } finally {
      clearTimeout(timeout);
    }
  });

  // Custom Full Rewriting Web Proxy Endpoint (all methods + raw body forwarding)
  app.all('/api/proxy', express.raw({ type: '*/*', limit: '10mb' }), async (req, res) => {
    if (req.method === 'OPTIONS') {
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Allow-Headers', '*');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
      return res.status(204).end();
    }

    const rawUrl = String(req.query.url || '');
    const targetUrl = normalizeTargetUrl(rawUrl);
    if (!targetUrl) {
      return res.status(400).send('Invalid or restricted URL.');
    }

    return handleProxyRequest(req, res, targetUrl);
  });

  // Transparent Referer-aware subresource proxy for root-relative paths emitted by proxied SPAs (/_next, /assets, etc.)
  app.use(express.raw({ type: '*/*', limit: '10mb' }), (req, res, next) => {
    const refererTarget = resolveRefererSubresource(req);
    if (!refererTarget) {
      return next();
    }
    return handleProxyRequest(req, res, refererTarget);
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
        watch: null,
      },
      appType: 'spa',
    });
    app.get('/@vite/client', async (req, res, next) => {
      try {
        const transformed = await vite.transformRequest('/@vite/client');
        if (!transformed?.code) return next();
        const patched = transformed.code.replace(
          /\btransport\.connect\(createHMRHandler\(handleMessage\)\);?/,
          'void 0;'
        );
        res.setHeader('Content-Type', 'application/javascript');
        res.setHeader('Cache-Control', 'no-cache');
        return res.send(patched);
      } catch {
        return next();
      }
    });
    app.get('/manifest.webmanifest', (_req, res) => {
      res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
      res.json({
        id: '/',
        name: 'Recess Arcade',
        short_name: 'RecessArcade',
        description: 'Fast, distraction-free browser games storefront, proxy, and desktop app.',
        theme_color: '#020617',
        background_color: '#020617',
        display: 'standalone',
        start_url: '/?app=desktop',
        scope: '/',
        icons: [
          {
            src: '/pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/pwa-maskable-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      });
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

createAppServer();
