import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import net from 'net';
import path from 'path';
import { fileURLToPath } from 'url';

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
    .replace(/\b(?:window\.)?top\.location(?:\.href)?\s*=/g, 'window.self.location.href=')
    .replace(/\b(?:window\.)?parent\.location(?:\.href)?\s*=/g, 'window.self.location.href=')
    .replace(/\bwindow\.top\s*(!==|!=)\s*window\.self\b/g, 'false')
    .replace(/\bwindow\.self\s*(!==|!=)\s*window\.top\b/g, 'false')
    .replace(/\btop\s*(!==|!=)\s*self\b/g, 'false')
    .replace(/\bself\s*(!==|!=)\s*top\b/g, 'false');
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

  function notifyParent(url) {
    try {
      if (window.parent && window.parent !== window && url && /^https?:/i.test(url)) {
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

  // Intercept History API so SPA routers keep proxy context intact
  try {
    var origPush = history.pushState;
    var origReplace = history.replaceState;
    history.pushState = function(state, title, url) {
      if (url != null) {
        var resolved = toAbs(String(url));
        if (resolved) {
          CURRENT_URL = resolved;
          notifyParent(CURRENT_URL);
          url = toProxy(resolved);
        }
      }
      return origPush.call(this, state, title, url);
    };
    history.replaceState = function(state, title, url) {
      if (url != null) {
        var resolved = toAbs(String(url));
        if (resolved) {
          CURRENT_URL = resolved;
          notifyParent(CURRENT_URL);
          url = toProxy(resolved);
        }
      }
      return origReplace.call(this, state, title, url);
    };
  } catch(e) {}

  // Rewrite fetch()
  var origFetch = window.fetch;
  if (origFetch) {
    window.fetch = function(input, init) {
      try {
        if (typeof input === 'string') {
          input = toProxy(input);
        } else if (input instanceof URL) {
          input = toProxy(input.href);
        } else if (input && typeof input.url === 'string' && !input.url.includes('/api/proxy')) {
          input = new Request(toProxy(input.url), input);
        }
      } catch(e) {}
      return origFetch.call(this, input, init);
    };
  }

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

  // MutationObserver for dynamically injected elements
  try {
    function rewriteElement(el) {
      if (!el || el.nodeType !== 1) return;
      ['src', 'href', 'action', 'poster', 'data-src'].forEach(function(attr) {
        if (el.hasAttribute && el.hasAttribute(attr)) {
          var v = el.getAttribute(attr);
          if (v && !isSkippable(v)) {
            origSetAttr.call(el, attr, toProxy(v));
          }
        }
      });
    }
    var mo = new MutationObserver(function(mutations) {
      for (var i = 0; i < mutations.length; i++) {
        var m = mutations[i];
        if (m.type === 'childList') {
          for (var j = 0; j < m.addedNodes.length; j++) {
            var node = m.addedNodes[j];
            if (node.nodeType !== 1) continue;
            rewriteElement(node);
            if (node.querySelectorAll) {
              var nested = node.querySelectorAll('[src],[href],[action],[poster],[data-src]');
              for (var k = 0; k < nested.length; k++) rewriteElement(nested[k]);
            }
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
        const body = neutralizeFrameBusters(m[2]);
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

async function handleProxyRequest(req, res, targetUrl) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 18000);

  try {
    const parsedTarget = new URL(targetUrl);
    const method = (req.method || 'GET').toUpperCase();

    const headers = {
      'User-Agent': CHROME_UA,
      Accept: req.headers.accept || '*/*',
      'Accept-Language': req.headers['accept-language'] || 'en-US,en;q=0.9',
      Referer: parsedTarget.origin + '/',
      Origin: parsedTarget.origin,
    };

    if (req.headers['content-type']) {
      headers['Content-Type'] = String(req.headers['content-type']);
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

    const upstream = await fetch(targetUrl, fetchOptions);
    const finalUrl = upstream.url || targetUrl;
    const contentType = upstream.headers.get('content-type') || 'application/octet-stream';

    res.status(upstream.status);
    res.setHeader('Content-Type', contentType);
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Headers', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    res.setHeader('X-Proxy-Final-Url', finalUrl);

    if (contentType.includes('text/html') || contentType.includes('application/xhtml+xml')) {
      const html = await upstream.text();
      return res.send(rewriteHtml(html, finalUrl));
    }

    if (contentType.includes('text/css')) {
      const css = await upstream.text();
      return res.send(rewriteCssUrls(css, finalUrl));
    }

    if (contentType.includes('javascript') || contentType.includes('ecmascript')) {
      const js = await upstream.text();
      return res.send(neutralizeFrameBusters(js));
    }

    const arrayBuf = await upstream.arrayBuffer();
    return res.send(Buffer.from(arrayBuf));
  } catch (err) {
    return res
      .status(502)
      .send(
        `<!doctype html><html><body style="font-family:system-ui;background:#0f172a;color:#e2e8f0;padding:24px;"><h2>Proxy Connection Error</h2><p>${
          err?.name === 'AbortError' ? 'Target site timed out.' : String(err?.message || 'Unable to reach destination.')
        }</p></body></html>`
      );
  } finally {
    clearTimeout(timeout);
  }
}

function resolveRefererSubresource(req) {
  const referer = req.headers.referer;
  if (!referer || typeof referer !== 'string') return null;

  try {
    const refUrl = new URL(referer);
    if (refUrl.pathname !== '/api/proxy') return null;
    const baseTarget = refUrl.searchParams.get('url');
    if (!baseTarget) return null;

    if (
      req.path === '/api/health' ||
      req.path === '/api/proxy' ||
      req.path === '/api/proxy/inspect'
    ) {
      return null;
    }

    const resolved = new URL(req.originalUrl, baseTarget);
    if (resolved.protocol !== 'http:' && resolved.protocol !== 'https:') return null;
    if (isPrivateHostname(resolved.hostname)) return null;
    return resolved.href;
  } catch {
    return null;
  }
}

async function createAppServer() {
  const app = express();

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Custom Reader / Direct Fetch Endpoint (Express + auto Jina fallback for bot-walled pages)
  app.get('/api/proxy/inspect', async (req, res) => {
    const targetUrl = normalizeTargetUrl(String(req.query.url || ''));
    const engine = String(req.query.engine || 'auto').toLowerCase();
    if (!targetUrl) {
      return res.status(400).json({ error: 'Enter a valid public http(s) URL.' });
    }

    const startedAt = Date.now();
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 16000);

    try {
      if (engine === 'jina') {
        const jinaRes = await fetch(`https://r.jina.ai/${targetUrl}`, { signal: controller.signal });
        const jinaText = await jinaRes.text();
        if (!jinaRes.ok) {
          throw new Error(`Jina relay returned HTTP ${jinaRes.status}`);
        }
        const parsed = parseJinaMarkdownSummary(jinaText, targetUrl);
        return res.json({
          status: jinaRes.status,
          timingMs: Date.now() - startedAt,
          kind: 'text',
          provider: 'Express · Jina Relay',
          ...parsed,
        });
      }

      const parsedTarget = new URL(targetUrl);
      const upstream = await fetch(targetUrl, {
        method: 'GET',
        redirect: 'follow',
        signal: controller.signal,
        headers: {
          'User-Agent': CHROME_UA,
          Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,text/plain;q=0.8,*/*;q=0.7',
          'Accept-Language': 'en-US,en;q=0.9',
          Referer: parsedTarget.origin + '/',
        },
      });

      const contentType = upstream.headers.get('content-type') || 'text/plain';
      const finalUrl = upstream.url || targetUrl;
      const bodyText = await upstream.text();
      const timingMs = Date.now() - startedAt;

      if (contentType.includes('html') && engine === 'auto' && isBotChallengePage(bodyText, upstream.status)) {
        try {
          const jinaRes = await fetch(`https://r.jina.ai/${finalUrl}`, { signal: controller.signal });
          const jinaText = await jinaRes.text();
          if (jinaRes.ok && jinaText.trim()) {
            const parsed = parseJinaMarkdownSummary(jinaText, finalUrl);
            return res.json({
              status: jinaRes.status,
              timingMs: Date.now() - startedAt,
              kind: 'text',
              provider: 'Express · Jina Bypass',
              ...parsed,
            });
          }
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
      return res.status(502).json({
        error: err?.name === 'AbortError' ? 'Upstream request timed out.' : err?.message || 'Proxy fetch failed.',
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
      server: { middlewareMode: true },
      appType: 'spa',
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
