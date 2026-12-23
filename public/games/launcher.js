(function () {
  function syncTheme() {
    try {
      var saved = localStorage.getItem('recess_theme');
      document.documentElement.classList.toggle('dark', saved !== 'light');
    } catch (e) {
      document.documentElement.classList.add('dark');
    }
  }

  var parentFullscreen = false;
  var pseudoFullscreen = false;

  function isDarkThemeActive() {
    return document.documentElement.classList.contains('dark');
  }

  function isAnyFullscreen() {
    return Boolean(
      document.fullscreenElement ||
        document.webkitFullscreenElement ||
        document.mozFullScreenElement ||
        parentFullscreen ||
        pseudoFullscreen
    );
  }

  function postToInnerFrame(message) {
    var container = document.getElementById('gameContainer');
    var activeFrame = container ? container.querySelector('iframe') : null;
    if (activeFrame && activeFrame.contentWindow) {
      try {
        activeFrame.contentWindow.postMessage(message, '*');
      } catch (e) {}
    }
  }

  function updateFullscreenClass() {
    var active = isAnyFullscreen();
    document.documentElement.classList.toggle('is-fullscreen', active);
    document.documentElement.classList.toggle('is-pseudo-fullscreen', pseudoFullscreen && !parentFullscreen);
    postToInnerFrame({ type: 'RECESS_FULLSCREEN', isFullscreen: active });
  }

  function enablePseudoFullscreenFallback() {
    var isEmbedded = window.self !== window.top;
    if (isEmbedded) {
      try {
        window.parent.postMessage({ type: 'RECESS_REQUEST_FULLSCREEN', isFullscreen: true }, '*');
      } catch (e) {}
    }
    pseudoFullscreen = true;
    updateFullscreenClass();
    if (!isEmbedded && !document.getElementById('recessPseudoFsExit')) {
      var exitBtn = document.createElement('button');
      exitBtn.id = 'recessPseudoFsExit';
      exitBtn.type = 'button';
      exitBtn.className = 'pseudo-fs-exit';
      exitBtn.textContent = 'Exit Fullscreen';
      exitBtn.addEventListener('click', function () {
        pseudoFullscreen = false;
        updateFullscreenClass();
        if (exitBtn.parentNode) exitBtn.parentNode.removeChild(exitBtn);
      });
      document.body.appendChild(exitBtn);
    }
  }

  function requestLauncherFullscreen(targetEl) {
    if (window.self !== window.top) {
      // Let parent GamePlayer handle unified desktop/mobile fullscreen so exit button always sits cleanly on top
      try {
        window.parent.postMessage({ type: 'RECESS_REQUEST_FULLSCREEN', isFullscreen: true }, '*');
        return;
      } catch (e) {}
    }
    if (targetEl && targetEl.requestFullscreen) {
      try {
        var res = targetEl.requestFullscreen();
        if (res && typeof res.catch === 'function') {
          res.catch(enablePseudoFullscreenFallback);
        }
        return;
      } catch (e) {
        enablePseudoFullscreenFallback();
        return;
      }
    }
    if (targetEl && targetEl.webkitRequestFullscreen) {
      try {
        targetEl.webkitRequestFullscreen();
        window.setTimeout(function () {
          if (!document.fullscreenElement && !document.webkitFullscreenElement) {
            enablePseudoFullscreenFallback();
          }
        }, 250);
        return;
      } catch (e) {}
    }
    enablePseudoFullscreenFallback();
  }

  syncTheme();
  updateFullscreenClass();
  window.addEventListener('storage', syncTheme);
  document.addEventListener('fullscreenchange', updateFullscreenClass);
  document.addEventListener('webkitfullscreenchange', updateFullscreenClass);
  document.addEventListener('mozfullscreenchange', updateFullscreenClass);
  window.addEventListener('message', function (ev) {
    if (!ev.data) return;
    if (ev.data.type === 'RECESS_THEME') {
      document.documentElement.classList.toggle('dark', ev.data.theme !== 'light');
      postToInnerFrame({ type: 'RECESS_THEME', theme: ev.data.theme });
    } else if (ev.data.type === 'RECESS_FULLSCREEN') {
      parentFullscreen = Boolean(ev.data.isFullscreen);
      updateFullscreenClass();
    }
  });

  // Forward global Panic shortcut (Shift + P) even inside search bars, inputs, and embedded games
  (function installLauncherPanicForwarder() {
    function handlePanicKey(e) {
      if (!e.shiftKey || e.ctrlKey || e.metaKey || e.altKey) return;
      var k = String(e.key || '');
      if (k !== 'P' && k !== 'p' && e.code !== 'KeyP') return;
      var isEnabled = false;
      var panicUrl = 'https://classroom.google.com';
      try {
        var raw = localStorage.getItem('recess_prefs');
        if (raw) {
          var parsed = JSON.parse(raw);
          isEnabled = Boolean(parsed && parsed.panicEnabled);
          if (parsed && typeof parsed.panicUrl === 'string' && /^https?:\/\//i.test(parsed.panicUrl)) {
            panicUrl = parsed.panicUrl;
          }
        }
      } catch (err) {}
      if (!isEnabled && window.self === window.top) return;
      e.preventDefault();
      e.stopPropagation();
      if (typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();
      try {
        if (window.parent && window.parent !== window) {
          window.parent.postMessage({ type: 'RECESS_PANIC' }, '*');
        }
        if (window.top && window.top !== window && window.top !== window.parent) {
          window.top.postMessage({ type: 'RECESS_PANIC' }, '*');
        }
      } catch (err) {}
      if (window.self === window.top && isEnabled) {
        try { window.onbeforeunload = null; } catch (err) {}
        window.location.replace(panicUrl);
      }
    }
    window.addEventListener('keydown', handlePanicKey, true);
    document.addEventListener('keydown', handlePanicKey, true);
  })();

  window.initGameLauncher = function initGameLauncher(config) {
    var gameContainer = document.getElementById('gameContainer');
    var playPrimaryInlineBtn = document.getElementById('playPrimaryInline');
    var playPrimaryFullscreenBtn = document.getElementById('playPrimaryFullscreen');
    var playAltInlineBtn = document.getElementById('playAltInline');
    var playAltFullscreenBtn = document.getElementById('playAltFullscreen');
    var statusNote = document.getElementById('statusNote');

    var googleScriptUrl = config.googleScriptUrl;
    var gameXmlUrl = config.gameXmlUrl;
    var altUrl = config.altUrl;
    var primaryLabel = config.primaryLabel || 'Main version';
    var altLabel = config.altLabel || 'Backup version';
    var fallbackUrls = Array.isArray(config.fallbackUrls) ? config.fallbackUrls : [];
    var primaryIsXml = !googleScriptUrl && Boolean(gameXmlUrl);
    var faviconUrl = config.faviconUrl || 'https://ssl.gstatic.com/classroom/favicon.png';
    var pageTitle = config.pageTitle || config.title || 'Game';
    var allowAttrs = config.allow || 'fullscreen; autoplay; encrypted-media; pointer-lock; gamepad';

    var readyHtmlContent = null;
    var xmlPrepFailed = false;
    var activeBlobUrl = null;
    var activeToastEl = null;
    var toastHideTimer = null;
    var activeProbeCleanup = null;

    // Auto-balance the remaining clean action buttons after hiding manual backup/alt/proxy buttons
    (function balanceActionsGrid() {
      var grids = gameContainer ? gameContainer.querySelectorAll('.actions-grid') : [];
      var hiddenIds = {
        playAltInline: true,
        playAltFullscreen: true,
        openPrimaryProxyBtn: true,
        openAltProxyBtn: true,
        openProxyBtn: true,
        openPrimaryStageBtn: true,
        openGeForceBtn: true,
        openCloudMoonProxyBtn: true,
        openNowGgProxyBtn: true,
      };
      for (var gi = 0; gi < grids.length; gi++) {
        var grid = grids[gi];
        var visibleCount = 0;
        for (var ci = 0; ci < grid.children.length; ci++) {
          var child = grid.children[ci];
          if (child.id && hiddenIds[child.id]) {
            child.setAttribute('aria-hidden', 'true');
            continue;
          }
          visibleCount += 1;
        }
        grid.classList.remove('actions-grid--3', 'actions-grid--clean', 'actions-grid--clean-2');
        if (visibleCount === 2) {
          grid.classList.add('actions-grid--clean-2');
        } else if (visibleCount >= 3) {
          grid.classList.add('actions-grid--clean');
        }
      }
      if (playPrimaryInlineBtn && /^▶\s*Play\s+Direct\s*\(Bypass Pizza Edition\)$/i.test(playPrimaryInlineBtn.textContent.trim())) {
        playPrimaryInlineBtn.textContent = '▶ Play Here';
      }
    })();

    function clearActiveToast() {
      if (toastHideTimer) {
        window.clearTimeout(toastHideTimer);
        toastHideTimer = null;
      }
      if (activeToastEl && activeToastEl.parentNode) {
        activeToastEl.parentNode.removeChild(activeToastEl);
      }
      activeToastEl = null;
    }

    function showSwitchToast(message, isOk, autoHideMs) {
      clearActiveToast();
      if (!gameContainer) return;
      var toast = document.createElement('div');
      toast.className = 'switch-toast' + (isOk ? ' is-ok' : '');
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');

      var dot = document.createElement('span');
      dot.className = 'switch-toast-dot';
      dot.setAttribute('aria-hidden', 'true');

      var textSpan = document.createElement('span');
      textSpan.textContent = message;

      toast.appendChild(dot);
      toast.appendChild(textSpan);
      gameContainer.appendChild(toast);
      activeToastEl = toast;

      if (autoHideMs && autoHideMs > 0) {
        toastHideTimer = window.setTimeout(function () {
          clearActiveToast();
        }, autoHideMs);
      }
    }

    function stopActiveProbes() {
      if (typeof activeProbeCleanup === 'function') {
        activeProbeCleanup();
        activeProbeCleanup = null;
      }
    }

    function extractRawHttpTarget(url) {
      if (!url || typeof url !== 'string') return '';
      var trimmed = url.trim();
      if (/^https?:\/\//i.test(trimmed)) return trimmed;
      if (trimmed.indexOf('/api/proxy') === 0) {
        try {
          var parsed = new URL(trimmed, window.location.origin);
          var inner = parsed.searchParams.get('url') || '';
          if (/^https?:\/\//i.test(inner)) return inner;
        } catch (e) {}
      }
      return '';
    }

    function isBlockPageText(titleText, bodyText) {
      var title = String(titleText || '').trim();
      var body = String(bodyText || '').slice(0, 1800);
      if (/^(proxy connection error|just a moment|attention required|access denied|website blocked|site blocked|403 forbidden|502 bad gateway)/i.test(title)) {
        return true;
      }
      if (/cf-browser-verification|securly\.com\/blocked|goguardian\.com|lightspeedsystems\.com|ibosscloud|contentkeeper|fortiguard web filtering|proxy connection error|blocked by administrator/i.test(body)) {
        return true;
      }
      return false;
    }

    function buildDefaultSources() {
      var list = [];
      var seen = {};
      function add(entry) {
        if (!entry || !entry.url) return;
        var key = entry.type + ':' + entry.url;
        if (seen[key]) return;
        seen[key] = true;
        list.push(entry);
      }

      if (primaryIsXml) {
        add({ label: primaryLabel, url: gameXmlUrl, rawUrl: '', type: 'xml' });
      } else if (typeof googleScriptUrl === 'string' && googleScriptUrl.indexOf('data:') === 0) {
        add({ label: primaryLabel, url: googleScriptUrl, rawUrl: '', type: 'data' });
      } else if (googleScriptUrl) {
        add({
          label: primaryLabel,
          url: googleScriptUrl,
          rawUrl: extractRawHttpTarget(googleScriptUrl),
          type: 'url',
        });
      }

      if (altUrl && !primaryIsXml) {
        add({
          label: altLabel,
          url: altUrl,
          rawUrl: extractRawHttpTarget(altUrl),
          type: 'url',
        });
      } else if (gameXmlUrl && !primaryIsXml) {
        add({ label: altLabel, url: gameXmlUrl, rawUrl: '', type: 'xml' });
      }

      for (var fi = 0; fi < fallbackUrls.length; fi++) {
        var item = fallbackUrls[fi];
        if (typeof item === 'string' && item.trim()) {
          add({
            label: 'Backup ' + (fi + 1),
            url: item.trim(),
            rawUrl: extractRawHttpTarget(item.trim()),
            type: 'url',
          });
        } else if (item && typeof item.url === 'string' && item.url.trim()) {
          add({
            label: item.label || 'Backup ' + (fi + 1),
            url: item.url.trim(),
            rawUrl: extractRawHttpTarget(item.url.trim()),
            type: 'url',
          });
        }
      }

      return list;
    }

    function renderBlockedScreen(sources, fullscreen) {
      stopActiveProbes();
      clearActiveToast();
      revokeActiveBlob();
      if (!gameContainer) return;
      gameContainer.innerHTML = '';

      var wrap = document.createElement('div');
      wrap.className = 'blocked-screen';

      var card = document.createElement('div');
      card.className = 'blocked-card';
      card.setAttribute('role', 'alert');

      var icon = document.createElement('div');
      icon.className = 'blocked-icon';
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = '!';

      var title = document.createElement('h2');
      title.className = 'blocked-title';
      title.textContent = 'Game is not playable right now';

      var desc = document.createElement('p');
      desc.className = 'blocked-desc';
      desc.textContent =
        sources.length > 1
          ? 'This game appears to be blocked, and the backup version was also blocked. You can still try again though.'
          : 'This game appears to be blocked on your network and could not be loaded. You can still try again though.';

      var actions = document.createElement('div');
      actions.className = 'blocked-actions';

      var retryBtn = document.createElement('button');
      retryBtn.type = 'button';
      retryBtn.className = 'btn btn-primary';
      retryBtn.textContent = 'Try Again';
      retryBtn.addEventListener('click', function () {
        if (primaryIsXml && xmlPrepFailed) {
          xmlPrepFailed = false;
          prepareGameContent().then(function () {
            launchSources(sources, 0, fullscreen, '');
          });
          return;
        }
        launchSources(sources, 0, fullscreen, '');
      });

      var backBtn = document.createElement('button');
      backBtn.type = 'button';
      backBtn.className = 'btn btn-secondary';
      backBtn.textContent = 'Go Back';
      backBtn.addEventListener('click', function () {
        window.location.reload();
      });

      actions.appendChild(retryBtn);
      actions.appendChild(backBtn);

      var extHref = '';
      for (var ei = 0; ei < sources.length; ei++) {
        if (sources[ei].rawUrl && /^https?:\/\//i.test(sources[ei].rawUrl)) {
          extHref = sources[ei].rawUrl;
          break;
        }
      }
      if (extHref) {
        var openLink = document.createElement('a');
        openLink.className = 'btn btn-secondary';
        openLink.href = extHref;
        openLink.target = '_blank';
        openLink.rel = 'noopener noreferrer';
        openLink.textContent = 'Open in New Tab';
        actions.appendChild(openLink);
      }

      card.appendChild(icon);
      card.appendChild(title);
      card.appendChild(desc);
      card.appendChild(actions);
      wrap.appendChild(card);
      gameContainer.appendChild(wrap);
    }

    function revokeActiveBlob() {
      if (activeBlobUrl) {
        try {
          URL.revokeObjectURL(activeBlobUrl);
        } catch (e) {}
        activeBlobUrl = null;
      }
    }

    window.addEventListener('pagehide', revokeActiveBlob);

    function decodeBase64Utf8(b64) {
      var clean = String(b64 || '').replace(/\s+/g, '');
      var bin = window.atob(clean);
      var bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) {
        bytes[i] = bin.charCodeAt(i);
      }
      if (typeof TextDecoder !== 'undefined') {
        return new TextDecoder('utf-8').decode(bytes);
      }
      var pct = '';
      for (var j = 0; j < bytes.length; j++) {
        pct += '%' + ('00' + bytes[j].toString(16)).slice(-2);
      }
      return decodeURIComponent(pct);
    }

    function decodeDataUri(dataUri) {
      var commaIdx = dataUri.indexOf(',');
      if (commaIdx === -1) return dataUri;
      var header = dataUri.slice(0, commaIdx).toLowerCase();
      var payload = dataUri.slice(commaIdx + 1);
      if (header.indexOf(';base64') !== -1) {
        return decodeBase64Utf8(payload);
      }
      return decodeURIComponent(payload);
    }

    function mountIframe(srcUrl, fullscreen, opts) {
      var options = opts || {};
      var onBlocked = typeof options.onBlocked === 'function' ? options.onBlocked : null;
      var rawTarget = options.rawUrl || extractRawHttpTarget(srcUrl);
      var sourceType = options.sourceType || (typeof srcUrl === 'string' && srcUrl.indexOf('blob:') === 0 ? 'blob' : 'url');
      var switchNotice = options.switchNotice || '';

      stopActiveProbes();

      if (fullscreen) {
        requestLauncherFullscreen(gameContainer);
      }

      gameContainer.innerHTML = '';

      var loader = document.createElement('div');
      loader.className = 'frame-loading';

      var iframeLoaded = false;
      var playingMiniGame = false;
      var dismissed = false;
      var settledBlocked = false;
      var stopMiniGame = null;
      var autoDismissTimer = null;
      var noLoadTimer = null;
      var probeHealthy = false;
      var probeAbort = typeof AbortController !== 'undefined' ? new AbortController() : null;

      function triggerBlocked(reason) {
        if (settledBlocked) return;
        settledBlocked = true;
        dismissed = true;
        stopActiveProbes();
        if (noLoadTimer) {
          window.clearTimeout(noLoadTimer);
          noLoadTimer = null;
        }
        if (autoDismissTimer) {
          window.clearTimeout(autoDismissTimer);
          autoDismissTimer = null;
        }
        if (progressTimer) {
          window.clearInterval(progressTimer);
          progressTimer = null;
        }
        if (stopMiniGame) {
          stopMiniGame();
          stopMiniGame = null;
        }
        if (probeAbort) {
          try { probeAbort.abort(); } catch (e) {}
        }
        if (onBlocked) {
          onBlocked(reason);
        }
      }

      activeProbeCleanup = function () {
        if (noLoadTimer) {
          window.clearTimeout(noLoadTimer);
          noLoadTimer = null;
        }
        if (probeAbort) {
          try { probeAbort.abort(); } catch (e) {}
        }
      };

      var frame = document.createElement('iframe');
      frame.src = srcUrl;
      frame.title = config.title || 'Game Frame';
      frame.allow = allowAttrs;
      frame.allowFullscreen = true;
      if (config.allowScroll) {
        frame.setAttribute('scrolling', 'yes');
      }
      if (config.sandbox) {
        frame.setAttribute('sandbox', config.sandbox);
      }
      if (config.credentialless) {
        frame.setAttribute('credentialless', '');
      }
      if (config.referrerPolicy) {
        frame.referrerPolicy = config.referrerPolicy;
      }

      function enterRealGame() {
        if (dismissed || settledBlocked) return;
        dismissed = true;
        if (autoDismissTimer) {
          window.clearTimeout(autoDismissTimer);
          autoDismissTimer = null;
        }
        if (progressTimer) {
          window.clearInterval(progressTimer);
          progressTimer = null;
        }
        if (stopMiniGame) {
          stopMiniGame();
          stopMiniGame = null;
        }
        if (loader.parentNode) {
          loader.style.opacity = '0';
          window.setTimeout(function () {
            if (loader.parentNode) loader.parentNode.removeChild(loader);
          }, 220);
        }
        try {
          frame.focus();
        } catch (e) {}
        if (frame.contentWindow) {
          try {
            frame.contentWindow.postMessage(
              { type: 'RECESS_THEME', theme: isDarkThemeActive() ? 'dark' : 'light' },
              '*'
            );
            frame.contentWindow.postMessage(
              { type: 'RECESS_FULLSCREEN', isFullscreen: isAnyFullscreen() },
              '*'
            );
          } catch (e) {}
        }
      }

      // Default Loading Status View with Progress Loading Bar
      var spinner = document.createElement('div');
      spinner.className = 'frame-spinner';
      spinner.setAttribute('aria-hidden', 'true');

      var loadText = document.createElement('div');
      loadText.className = 'wait-status-title';
      loadText.textContent = 'Loading ' + (config.title || 'game') + '...';

      var progressWrap = document.createElement('div');
      progressWrap.className = 'wait-progress-wrap';

      var progressMeta = document.createElement('div');
      progressMeta.className = 'wait-progress-meta';
      var progressStage = document.createElement('span');
      progressStage.textContent = 'Connecting to game host...';
      var progressPct = document.createElement('span');
      progressPct.className = 'wait-progress-pct';
      progressPct.textContent = '6%';
      progressMeta.appendChild(progressStage);
      progressMeta.appendChild(progressPct);

      var progressTrack = document.createElement('div');
      progressTrack.className = 'wait-progress-track';
      progressTrack.setAttribute('role', 'progressbar');
      progressTrack.setAttribute('aria-valuemin', '0');
      progressTrack.setAttribute('aria-valuemax', '100');
      progressTrack.setAttribute('aria-valuenow', '6');

      var progressFill = document.createElement('div');
      progressFill.className = 'wait-progress-fill';
      progressTrack.appendChild(progressFill);

      progressWrap.appendChild(progressMeta);
      progressWrap.appendChild(progressTrack);

      var defaultActions = document.createElement('div');
      defaultActions.className = 'wait-actions';

      var playWaitBtn = document.createElement('button');
      playWaitBtn.type = 'button';
      playWaitBtn.className = 'wait-btn wait-btn-play';
      playWaitBtn.textContent = 'Play a Game While You Wait';

      var skipBtn = document.createElement('button');
      skipBtn.type = 'button';
      skipBtn.className = 'wait-btn wait-btn-skip';
      skipBtn.textContent = 'Skip Loading (Not Recommended)';

      defaultActions.appendChild(playWaitBtn);
      defaultActions.appendChild(skipBtn);

      loader.appendChild(spinner);
      loader.appendChild(loadText);
      loader.appendChild(progressWrap);
      loader.appendChild(defaultActions);

      // Interactive Orb Dodge Mini-Game View
      var miniBox = document.createElement('div');
      miniBox.className = 'wait-game-box';
      miniBox.style.display = 'none';

      var topBar = document.createElement('div');
      topBar.className = 'wait-game-topbar';

      var statusWrap = document.createElement('div');
      statusWrap.className = 'wait-game-status';
      var miniSpin = document.createElement('span');
      miniSpin.className = 'wait-mini-spinner';
      var miniStatusText = document.createElement('span');
      miniStatusText.textContent = 'Loading ' + (config.title || 'game') + '... 6%';
      statusWrap.appendChild(miniSpin);
      statusWrap.appendChild(miniStatusText);

      var miniActionBtn = document.createElement('button');
      miniActionBtn.type = 'button';
      miniActionBtn.className = 'wait-btn wait-btn-skip';
      miniActionBtn.textContent = 'Skip Loading (Not Recommended)';
      miniActionBtn.addEventListener('click', enterRealGame);

      topBar.appendChild(statusWrap);
      topBar.appendChild(miniActionBtn);

      var miniProgressTrack = document.createElement('div');
      miniProgressTrack.className = 'wait-mini-progress-track';
      var miniProgressFill = document.createElement('div');
      miniProgressFill.className = 'wait-mini-progress-fill';
      miniProgressTrack.appendChild(miniProgressFill);

      var scoreboard = document.createElement('div');
      scoreboard.className = 'wait-scoreboard';
      var labelSpan = document.createElement('span');
      labelSpan.textContent = 'Orb Dodge';
      labelSpan.style.color = '#38bdf8';
      labelSpan.style.fontWeight = '700';
      var scoresSpan = document.createElement('span');
      var bestKey = 'recess-arcade-wait-best-v1';
      var bestVal = 0;
      try {
        bestVal = Number(localStorage.getItem(bestKey) || 0) || 0;
      } catch (e) {}
      scoresSpan.textContent = 'Score: 0 · Best: ' + bestVal;
      scoreboard.appendChild(labelSpan);
      scoreboard.appendChild(scoresSpan);

      var canvasWrap = document.createElement('div');
      canvasWrap.className = 'wait-canvas-wrap';
      var canvas = document.createElement('canvas');
      canvas.className = 'wait-canvas';
      var gameOverOverlay = document.createElement('div');
      gameOverOverlay.className = 'wait-gameover';
      var overText = document.createElement('div');
      overText.style.fontWeight = '700';
      overText.style.fontSize = '15px';
      var retryBtn = document.createElement('button');
      retryBtn.type = 'button';
      retryBtn.className = 'wait-btn wait-btn-play';
      retryBtn.textContent = 'Play Again';
      gameOverOverlay.appendChild(overText);
      gameOverOverlay.appendChild(retryBtn);
      canvasWrap.appendChild(canvas);
      canvasWrap.appendChild(gameOverOverlay);

      var hint = document.createElement('p');
      hint.className = 'wait-hint';
      hint.textContent = 'Move cursor / touch or use Arrow / WASD keys to grab green orbs & dodge red meteors.';

      var backBtn = document.createElement('button');
      backBtn.type = 'button';
      backBtn.className = 'wait-btn-back';
      backBtn.textContent = 'Back to loading screen';

      miniBox.appendChild(topBar);
      miniBox.appendChild(miniProgressTrack);
      miniBox.appendChild(scoreboard);
      miniBox.appendChild(canvasWrap);
      miniBox.appendChild(hint);
      loader.appendChild(miniBox);
      loader.appendChild(backBtn);
      backBtn.style.display = 'none';

      var currentProgress = 6;
      function applyProgressUi(pctValue, stageLabel) {
        var clamped = Math.max(0, Math.min(100, Math.round(pctValue)));
        currentProgress = clamped;
        progressFill.style.width = clamped + '%';
        miniProgressFill.style.width = clamped + '%';
        progressTrack.setAttribute('aria-valuenow', String(clamped));
        progressPct.textContent = clamped + '%';
        if (stageLabel) {
          progressStage.textContent = stageLabel;
        }
        if (!iframeLoaded) {
          miniStatusText.textContent = 'Loading ' + (config.title || 'game') + '... ' + clamped + '%';
        }
      }

      var progressTimer = window.setInterval(function () {
        if (iframeLoaded || dismissed) {
          window.clearInterval(progressTimer);
          return;
        }
        var next = currentProgress;
        if (next < 45) {
          next += 7 + Math.random() * 6;
        } else if (next < 78) {
          next += 2.5 + Math.random() * 3.5;
        } else if (next < 94) {
          next += 0.6 + Math.random() * 1.1;
        }
        next = Math.min(94, next);
        var label = 'Connecting to game host...';
        if (next >= 72) label = 'Initializing game engine...';
        else if (next >= 36) label = 'Downloading game assets...';
        applyProgressUi(next, label);
      }, 240);

      function startMiniGameLoop() {
        var ctx = canvas.getContext('2d');
        if (!ctx) return null;
        var W = 480;
        var H = 230;
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = W * dpr;
        canvas.height = H * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        var rafId = 0;
        var lastTime = performance.now();
        var elapsed = 0;
        var score = 0;
        var isOver = false;
        var hazardTimer = 0;
        var orbTimer = 0;
        var player = { x: W / 2, y: H - 40, tx: W / 2, ty: H - 40, r: 10, ptr: false };
        var keys = { l: false, r: false, u: false, d: false };
        var hazards = [];
        var orbs = [];

        function updateScoreHud() {
          if (score > bestVal) {
            bestVal = score;
            try {
              localStorage.setItem(bestKey, String(bestVal));
            } catch (e) {}
          }
          scoresSpan.textContent = 'Score: ' + score + ' · Best: ' + bestVal;
        }

        function resetGame() {
          score = 0;
          isOver = false;
          hazardTimer = 0;
          orbTimer = 0;
          hazards = [];
          orbs = [];
          player.x = W / 2;
          player.y = H - 40;
          player.tx = W / 2;
          player.ty = H - 40;
          gameOverOverlay.classList.remove('is-open');
          updateScoreHud();
          orbs.push({ x: 30 + Math.random() * (W - 60), y: -12, r: 7, vy: 95 + Math.random() * 45 });
        }

        resetGame();

        function onPtr(e) {
          var rect = canvas.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          player.ptr = true;
          player.tx = ((e.clientX - rect.left) / rect.width) * W;
          player.ty = ((e.clientY - rect.top) / rect.height) * H;
        }
        function onKD(e) {
          var k = e.key.toLowerCase();
          if (k === 'arrowleft' || k === 'a') { e.preventDefault(); keys.l = true; player.ptr = false; }
          else if (k === 'arrowright' || k === 'd') { e.preventDefault(); keys.r = true; player.ptr = false; }
          else if (k === 'arrowup' || k === 'w') { e.preventDefault(); keys.u = true; player.ptr = false; }
          else if (k === 'arrowdown' || k === 's') { e.preventDefault(); keys.d = true; player.ptr = false; }
        }
        function onKU(e) {
          var k = e.key.toLowerCase();
          if (k === 'arrowleft' || k === 'a') keys.l = false;
          else if (k === 'arrowright' || k === 'd') keys.r = false;
          else if (k === 'arrowup' || k === 'w') keys.u = false;
          else if (k === 'arrowdown' || k === 's') keys.d = false;
        }

        retryBtn.onclick = resetGame;
        canvas.addEventListener('pointermove', onPtr);
        canvas.addEventListener('pointerdown', onPtr);
        window.addEventListener('keydown', onKD);
        window.addEventListener('keyup', onKU);

        function tick(now) {
          var dt = Math.min(0.04, (now - lastTime) / 1000);
          lastTime = now;

          if (!isOver) {
            elapsed += dt;
            hazardTimer += dt;
            orbTimer += dt;
            var rate = Math.max(0.28, 0.72 - score * 0.0025);
            if (hazardTimer >= rate) {
              hazardTimer = 0;
              hazards.push({
                x: 18 + Math.random() * (W - 36),
                y: -16,
                r: 9 + Math.random() * 7,
                vy: 120 + Math.random() * 85 + Math.min(180, score * 1.15),
                vx: (Math.random() - 0.5) * 38,
              });
            }
            if (orbTimer >= 1.25) {
              orbTimer = 0;
              orbs.push({ x: 24 + Math.random() * (W - 48), y: -14, r: 7, vy: 95 + Math.random() * 45 });
            }

            if (player.ptr) {
              player.x += (player.tx - player.x) * Math.min(1, dt * 15);
              player.y += (player.ty - player.y) * Math.min(1, dt * 15);
            } else {
              var spd = 285;
              if (keys.l) player.x -= spd * dt;
              if (keys.r) player.x += spd * dt;
              if (keys.u) player.y -= spd * dt;
              if (keys.d) player.y += spd * dt;
            }
            player.x = Math.max(player.r + 4, Math.min(W - player.r - 4, player.x));
            player.y = Math.max(player.r + 4, Math.min(H - player.r - 4, player.y));

            for (var oi = orbs.length - 1; oi >= 0; oi--) {
              var ob = orbs[oi];
              ob.y += ob.vy * dt;
              var odx = ob.x - player.x;
              var ody = ob.y - player.y;
              if (odx * odx + ody * ody <= (ob.r + player.r + 3) * (ob.r + player.r + 3)) {
                score += 10;
                updateScoreHud();
                orbs.splice(oi, 1);
              } else if (ob.y > H + 20) {
                orbs.splice(oi, 1);
              }
            }

            for (var hi = hazards.length - 1; hi >= 0; hi--) {
              var hz = hazards[hi];
              hz.x += hz.vx * dt;
              hz.y += hz.vy * dt;
              if (hz.x < hz.r || hz.x > W - hz.r) hz.vx *= -1;
              var hdx = hz.x - player.x;
              var hdy = hz.y - player.y;
              if (hdx * hdx + hdy * hdy <= (hz.r + player.r - 2) * (hz.r + player.r - 2)) {
                isOver = true;
                overText.textContent = 'Crashed · ' + score + ' pts';
                gameOverOverlay.classList.add('is-open');
                break;
              } else if (hz.y > H + 24) {
                score += 1;
                updateScoreHud();
                hazards.splice(hi, 1);
              }
            }
          }

          ctx.fillStyle = '#060c1a';
          ctx.fillRect(0, 0, W, H);
          ctx.strokeStyle = 'rgba(34, 211, 238, 0.08)';
          ctx.lineWidth = 1;
          var offset = (elapsed * 32) % 32;
          for (var gx = 0; gx <= W; gx += 32) {
            ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke();
          }
          for (var gy = offset; gy <= H; gy += 32) {
            ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
          }

          for (var k = 0; k < orbs.length; k++) {
            var o = orbs[k];
            ctx.beginPath();
            ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2);
            ctx.fillStyle = '#34d399';
            ctx.fill();
          }
          for (var m = 0; m < hazards.length; m++) {
            var h = hazards[m];
            ctx.beginPath();
            ctx.arc(h.x, h.y, h.r, 0, Math.PI * 2);
            ctx.fillStyle = '#f43f5e';
            ctx.fill();
            ctx.strokeStyle = '#fda4af';
            ctx.lineWidth = 1.5;
            ctx.stroke();
          }
          if (!isOver) {
            ctx.beginPath();
            ctx.moveTo(player.x, player.y - player.r - 3);
            ctx.lineTo(player.x + player.r, player.y + player.r);
            ctx.lineTo(player.x, player.y + player.r - 4);
            ctx.lineTo(player.x - player.r, player.y + player.r);
            ctx.closePath();
            ctx.fillStyle = '#22d3ee';
            ctx.fill();
            ctx.strokeStyle = '#ecfeff';
            ctx.lineWidth = 1.5;
            ctx.stroke();
          }
          rafId = requestAnimationFrame(tick);
        }

        rafId = requestAnimationFrame(tick);

        return function cleanup() {
          cancelAnimationFrame(rafId);
          canvas.removeEventListener('pointermove', onPtr);
          canvas.removeEventListener('pointerdown', onPtr);
          window.removeEventListener('keydown', onKD);
          window.removeEventListener('keyup', onKU);
        };
      }

      playWaitBtn.addEventListener('click', function () {
        playingMiniGame = true;
        spinner.style.display = 'none';
        loadText.style.display = 'none';
        progressWrap.style.display = 'none';
        defaultActions.style.display = 'none';
        miniBox.style.display = 'flex';
        backBtn.style.display = 'inline-block';
        if (!stopMiniGame) {
          stopMiniGame = startMiniGameLoop();
        }
      });

      backBtn.addEventListener('click', function () {
        if (iframeLoaded) {
          enterRealGame();
          return;
        }
        playingMiniGame = false;
        if (stopMiniGame) {
          stopMiniGame();
          stopMiniGame = null;
        }
        miniBox.style.display = 'none';
        backBtn.style.display = 'none';
        spinner.style.display = '';
        loadText.style.display = '';
        progressWrap.style.display = 'flex';
        defaultActions.style.display = 'flex';
      });

      skipBtn.addEventListener('click', enterRealGame);

      frame.addEventListener('error', function () {
        triggerBlocked('iframe_error');
      });

      frame.addEventListener('load', function () {
        if (settledBlocked) return;
        // For same-origin /api/proxy iframes, check directly for proxy errors or web-filter pages
        var isProxiedFrame = typeof srcUrl === 'string' && srcUrl.indexOf('/api/proxy') === 0;
        if (isProxiedFrame) {
          try {
            var doc = frame.contentDocument;
            if (doc && isBlockPageText(doc.title, doc.body ? doc.body.innerText : '')) {
              triggerBlocked('proxy_blocked');
              return;
            }
          } catch (e) {}
        }

        iframeLoaded = true;
        if (noLoadTimer) {
          window.clearTimeout(noLoadTimer);
          noLoadTimer = null;
        }
        if (autoDismissTimer) {
          window.clearTimeout(autoDismissTimer);
          autoDismissTimer = null;
        }
        if (progressTimer) {
          window.clearInterval(progressTimer);
          progressTimer = null;
        }
        applyProgressUi(100, 'Ready!');
        if (switchNotice) {
          showSwitchToast('Switched to ' + (options.label || 'backup version') + '.', true, 3200);
        }
        if (!playingMiniGame) {
          window.setTimeout(enterRealGame, 160);
        } else {
          miniSpin.style.display = 'none';
          miniStatusText.className = 'wait-ready-badge';
          miniStatusText.textContent = (config.title || 'Game') + ' finished loading! (100%)';
          miniActionBtn.className = 'wait-btn wait-btn-enter';
          miniActionBtn.textContent = 'Enter Game';
        }
      });

      // Prevent proxied/cloud-streamed games (e.g. Roblox on CloudMoon/now.gg) from getting stuck forever on the loader
      var isProxySrc = typeof srcUrl === 'string' && srcUrl.indexOf('/api/proxy') !== -1;
      autoDismissTimer = window.setTimeout(function () {
        if (!dismissed && !playingMiniGame && !settledBlocked) {
          enterRealGame();
        }
      }, isProxySrc ? 9500 : 14000);

      // Run lightweight parallel block detection for external http(s) URLs
      if (sourceType === 'url' && rawTarget && /^https?:\/\//i.test(rawTarget)) {
        var signal = probeAbort ? probeAbort.signal : undefined;

        // 1) Server-side SSRF-safe HTTP/block-page/frame-header probe (silently skipped on static hosts)
        fetch('/api/probe?url=' + encodeURIComponent(rawTarget), {
          method: 'GET',
          signal: signal,
        })
          .then(function (r) {
            var ct = r.headers.get('content-type') || '';
            if (!r.ok || ct.indexOf('application/json') === -1) return null;
            return r.json();
          })
          .then(function (data) {
            if (!data || settledBlocked) return;
            if (data.blocked === true) {
              triggerBlocked(data.reason || 'blocked');
              return;
            }
            if (data.frameBlocked === true && !isProxySrc) {
              triggerBlocked('frame_blocked');
              return;
            }
            if (data.ok === true) {
              probeHealthy = true;
            }
          })
          .catch(function () {});

        // 2) Client-side direct reachability check catches school/network filters on the user's device
        if (!isProxySrc) {
          var directTimer = window.setTimeout(function () {
            if (!iframeLoaded && !probeHealthy && !settledBlocked) {
              triggerBlocked('timeout');
            }
          }, 10500);
          fetch(rawTarget, {
            method: 'GET',
            mode: 'no-cors',
            cache: 'no-store',
            signal: signal,
          })
            .then(function () {
              window.clearTimeout(directTimer);
              probeHealthy = true;
            })
            .catch(function (err) {
              window.clearTimeout(directTimer);
              if (err && err.name === 'AbortError') return;
              if (!settledBlocked) {
                triggerBlocked('network_blocked');
              }
            });
        }

        // 3) Hard no-load safety watchdog
        noLoadTimer = window.setTimeout(function () {
          if (!iframeLoaded && !probeHealthy && !settledBlocked) {
            triggerBlocked('no_load');
          }
        }, 16500);
      }

      gameContainer.appendChild(loader);
      gameContainer.appendChild(frame);
      if (switchNotice) {
        showSwitchToast(switchNotice, false, 0);
      }
    }

    function launchSources(sources, startIndex, fullscreen, switchNotice) {
      var list = Array.isArray(sources) ? sources : [];
      var idx = Math.max(0, startIndex || 0);
      if (idx >= list.length) {
        renderBlockedScreen(list, fullscreen);
        return;
      }

      var current = list[idx];
      var handleBlocked = function () {
        if (idx + 1 < list.length) {
          var next = list[idx + 1];
          var notice =
            current.label + ' appears to be blocked — switching to ' + next.label + '...';
          showSwitchToast(notice, false, 0);
          window.setTimeout(function () {
            launchSources(list, idx + 1, fullscreen, notice);
          }, 1500);
        } else {
          renderBlockedScreen(list, fullscreen);
        }
      };

      revokeActiveBlob();

      if (current.type === 'xml') {
        if (!readyHtmlContent) {
          handleBlocked('xml_unavailable');
          return;
        }
        var xmlBlob = new Blob([readyHtmlContent], { type: 'text/html' });
        activeBlobUrl = URL.createObjectURL(xmlBlob);
        mountIframe(activeBlobUrl, fullscreen, {
          label: current.label,
          sourceType: 'blob',
          switchNotice: switchNotice,
          onBlocked: handleBlocked,
        });
        return;
      }

      if (current.type === 'data' || (typeof current.url === 'string' && current.url.indexOf('data:') === 0)) {
        try {
          var decodedHtml = decodeDataUri(current.url);
          var dataBlob = new Blob([decodedHtml], { type: 'text/html' });
          activeBlobUrl = URL.createObjectURL(dataBlob);
          mountIframe(activeBlobUrl, fullscreen, {
            label: current.label,
            sourceType: 'blob',
            switchNotice: switchNotice,
            onBlocked: handleBlocked,
          });
          return;
        } catch (e) {
          handleBlocked('data_error');
          return;
        }
      }

      mountIframe(current.url, fullscreen, {
        label: current.label,
        rawUrl: current.rawUrl || extractRawHttpTarget(current.url),
        sourceType: 'url',
        switchNotice: switchNotice,
        onBlocked: handleBlocked,
      });
    }

    function launchPrimary(fullscreen) {
      var sources = typeof config.getSources === 'function' ? config.getSources() : buildDefaultSources();
      if (!sources.length) {
        renderBlockedScreen([], fullscreen);
        return;
      }
      launchSources(sources, 0, fullscreen, '');
    }

    if (playPrimaryInlineBtn) {
      playPrimaryInlineBtn.addEventListener('click', function () {
        launchPrimary(false);
      });
    }

    if (playPrimaryFullscreenBtn) {
      playPrimaryFullscreenBtn.addEventListener('click', function () {
        launchPrimary(true);
      });
    }

    async function prepareGameContent() {
      if (!gameXmlUrl) {
        if (statusNote) {
          statusNote.textContent =
            altUrl || fallbackUrls.length
              ? config.readyNote || 'Ready to play. Backups switch automatically if blocked.'
              : config.readyNote || 'Ready to play.';
        }
        return;
      }

      if (primaryIsXml) {
        if (playPrimaryInlineBtn) playPrimaryInlineBtn.disabled = true;
        if (playPrimaryFullscreenBtn) playPrimaryFullscreenBtn.disabled = true;
      }

      try {
        var t;
        if (gameXmlUrl.indexOf('data:') === 0) {
          t = decodeDataUri(gameXmlUrl);
        } else {
          var res = await fetch(gameXmlUrl);
          if (!res.ok) throw new Error('Failed to load XML (' + res.status + ')');
          t = await res.text();
          if (t.trim().indexOf('PD94') === 0 || t.indexOf('<') === -1) {
            t = decodeBase64Utf8(t);
          }
        }

        var parser = new DOMParser();
        var rawHtml = t;
        for (var xmlDepth = 0; xmlDepth < 4; xmlDepth++) {
          var trimmedXml = String(rawHtml || '').trim();
          if (trimmedXml.indexOf('<?xml') !== 0 && trimmedXml.indexOf('<Module') !== 0) {
            break;
          }
          var xmlDoc = parser.parseFromString(trimmedXml, 'application/xml');
          var contentEl = xmlDoc.querySelector('Content');
          if (!contentEl) break;
          rawHtml = contentEl.textContent || '';
        }

        var doc = parser.parseFromString(rawHtml, 'text/html');
        if (!doc.head) {
          var h = doc.createElement('head');
          doc.documentElement.insertBefore(h, doc.documentElement.firstChild);
        }

        var existingScripts = doc.querySelectorAll('script');
        for (var si = 0; si < existingScripts.length; si++) {
          var sc = existingScripts[si];
          var scMeta =
            (sc.getAttribute('src') || '') +
            ' ' +
            (sc.getAttribute('id') || '') +
            ' ' +
            (sc.textContent || '');
          if (/st39\/sdk|gamemonetize-sdk|sdk\.showBanner/i.test(scMeta)) {
            if (sc.parentNode) sc.parentNode.removeChild(sc);
          }
        }

        var titleEl = doc.querySelector('title');
        if (!titleEl) {
          titleEl = doc.createElement('title');
          doc.head.appendChild(titleEl);
        }
        titleEl.textContent = pageTitle;

        var iconLink = doc.createElement('link');
        iconLink.rel = 'icon';
        iconLink.href = faviconUrl;
        doc.head.appendChild(iconLink);

        var fsHideRule =
          'html.is-fullscreen #unity-fullscreen-button,' +
          'html.is-fullscreen .unity-fullscreen-button,' +
          'html.is-fullscreen .fullscreen-button,' +
          'html.is-fullscreen [id*="fullscreen-button"],' +
          'html.is-fullscreen [class*="fullscreen-button"]{display:none!important}';

        var styleReset = doc.createElement('style');
        if (config.portraitFit) {
          styleReset.textContent =
            'html,body{margin:0!important;padding:0!important;width:100%!important;' +
            (config.allowScroll
              ? 'height:auto!important;min-height:100%!important;overflow-x:hidden!important;overflow-y:auto!important;'
              : 'height:100%!important;overflow:hidden!important;') +
            'background:#090d16!important;display:flex!important;justify-content:center!important;align-items:' +
            (config.allowScroll ? 'flex-start' : 'center') +
            '!important}' +
            '#container{margin:0;padding:0;width:100%!important;min-height:100%!important;display:flex!important;justify-content:center!important;align-items:flex-start!important}' +
            '#unity-container{position:relative!important;width:min(100%, max(340px, calc(100vh * 9 / 16)))!important;aspect-ratio:9 / 16!important;height:auto!important;min-height:min(100vh, 604px)!important;margin:0 auto!important;flex:0 0 auto!important;background:#000;box-shadow:0 0 36px rgba(0,0,0,.65)}' +
            '#unity-canvas{width:100%!important;height:100%!important;max-width:100%!important;max-height:none!important;display:block!important}' +
            '#loading-cover{width:100%!important;height:100%!important}' +
            '#ad-container{display:none!important}' +
            fsHideRule;
        } else if (config.allowScroll) {
          styleReset.textContent =
            'html,body{margin:0;padding:0;width:100%!important;height:auto!important;min-height:100%!important;overflow-x:hidden!important;overflow-y:auto!important}' +
            '#container{margin:0;padding:0;width:100%!important;min-height:100%!important}' +
            '#unity-container{width:100%!important;min-height:100vh!important;display:flex;align-items:center;justify-content:center}' +
            '#unity-canvas{max-width:100%!important}' +
            '#ad-container{display:none!important}' +
            fsHideRule;
        } else {
          styleReset.textContent =
            'html,body,#container,#game2,#openfl-content{margin:0!important;padding:0!important;width:100%!important;height:100%!important;float:none!important;overflow:hidden!important}' +
            '#unity-container{width:100%!important;height:100%!important;display:flex;align-items:center;justify-content:center}' +
            '#unity-canvas{max-width:100%!important;max-height:100%!important}' +
            '#ad-container,#preroll,#more,footer,[id^="soccerbros-gg_"],[id^="basketbros-io_"]{display:none!important}' +
            fsHideRule;
        }
        doc.head.appendChild(styleReset);

        var existingBaseEl = doc.querySelector('base[href]');
        var existingBaseHref = existingBaseEl ? existingBaseEl.getAttribute('href') : null;
        var existingBases = doc.querySelectorAll('base');
        for (var bi = 0; bi < existingBases.length; bi++) {
          existingBases[bi].parentNode.removeChild(existingBases[bi]);
        }

        var isDataXml = gameXmlUrl.substring(0, 5) === 'data:';
        var xmlBase = isDataXml
          ? window.location.href
          : gameXmlUrl.substring(0, gameXmlUrl.lastIndexOf('/') + 1);

        var discoveredBuildUrl = null;
        if (isDataXml) {
          try {
            var bMatch = rawHtml.match(/(?:const|var|let)\s+buildUrl\s*=\s*['"]([^'"]+)['"]/i);
            if (bMatch) discoveredBuildUrl = bMatch[1];
            if (!discoveredBuildUrl) {
              var loaderMatch = rawHtml.match(/(?:const|var|let)\s+loaderUrl\s*=\s*['"]([^'"]+)['"]/i);
              if (loaderMatch) {
                discoveredBuildUrl = loaderMatch[1].substring(0, loaderMatch[1].lastIndexOf('/') + 1);
              }
            }
            if (discoveredBuildUrl && discoveredBuildUrl.charAt(discoveredBuildUrl.length - 1) !== '/') {
              discoveredBuildUrl += '/';
            }
          } catch (e) {}
        }

        var baseHref = existingBaseHref || discoveredBuildUrl || xmlBase;
        var hostJson = JSON.stringify(window.location.hostname);
        var refJson = JSON.stringify('https://sites.google.com');
        var patchScript = doc.createElement('script');

        var scriptLines = [
          '(function(){',
          '  const siteUrl = ' + refJson + ';',
          '  const injectedDomain = ' + hostJson + ';',
          '  const BASE_FOR_REL = ' + JSON.stringify(baseHref) + ';',
          '  function absolutize(url){ try{ new URL(url); return url; }catch(e){ try { return new URL(url, BASE_FOR_REL).href; } catch(e2){ return url; } } }',
          '  if (typeof window.Worker === "function") {',
          '    const NativeWorker = window.Worker;',
          '    window.Worker = function(scriptURL, options) {',
          '      const raw = String(scriptURL || "");',
          '      if (/^(?:blob|data):/i.test(raw)) {',
          '        return new NativeWorker(scriptURL, options);',
          '      }',
          '      const absUrl = absolutize(raw);',
          '      const workerDir = absUrl.substring(0, absUrl.lastIndexOf("/") + 1);',
          '      try {',
          '        if (location.protocol !== "blob:" && new URL(absUrl, location.href).origin === location.origin) {',
          '          return new NativeWorker(absUrl, options);',
          '        }',
          '      } catch (e) {}',
          '      const isModule = options && options.type === "module";',
          '      const shimCode = isModule',
          '        ? "import " + JSON.stringify(absUrl) + ";"',
          '        : "(function(){const __dir=" + JSON.stringify(workerDir) + ";const __orig=self.importScripts;self.importScripts=function(){const args=[];for(let i=0;i<arguments.length;i++){const u=String(arguments[i]||\\"\\");try{new URL(u);args.push(u);}catch(e){try{args.push(new URL(u,__dir).href);}catch(e2){args.push(u);}}}return __orig.apply(self,args);};__orig.call(self," + JSON.stringify(absUrl) + ");})();";',
          '      const blobUrl = URL.createObjectURL(new Blob([shimCode], { type: "application/javascript" }));',
          '      return new NativeWorker(blobUrl, options);',
          '    };',
          '    window.Worker.prototype = NativeWorker.prototype;',
          '  }',
          '  function hookIMA() {',
          '    let _google = window.google;',
          '    Object.defineProperty(window, \'google\', {',
          '      configurable: true, enumerable: true,',
          '      get: function() { return _google; },',
          '      set: function(v) {',
          '        _google = v;',
          '        if (v && v.ima) {',
          '          if (v.ima.settings && v.ima.settings.setPageUrl) { v.ima.settings.setPageUrl(siteUrl); }',
          '          if (v.ima.AdsRequest && !v.ima.AdsRequest.__patched) {',
          '            const OriginalAdsRequest = v.ima.AdsRequest;',
          '            v.ima.AdsRequest = function() {',
          '              const req = new OriginalAdsRequest();',
          '              req.descriptionUrl = siteUrl; req.contentUrl = siteUrl; req.url = siteUrl; req.pageUrl = siteUrl;',
          '              return req;',
          '            };',
          '            v.ima.AdsRequest.prototype = OriginalAdsRequest.prototype;',
          '            v.ima.AdsRequest.__patched = true;',
          '          }',
          '        }',
          '      }',
          '    });',
          '  }',
          '  hookIMA();',
          "  const AD_HOSTS = ['gamemonetize.com', 'gamedistribution.com'];",
          '  function isAdHost(url){ try { return AD_HOSTS.some(h => url.includes(h)); } catch(e){ return false; } }',
          "  function patchDomainParamToUrl(u){ try{ if(!(u instanceof URL)) u=new URL(u,location.href); const cur=u.searchParams.get('domain'); if(!cur||cur.trim()===''||cur.toLowerCase().startsWith('blob')){ u.searchParams.set('domain', injectedDomain); } return u.toString(); }catch(e){ return u.toString?u.toString():u; } }",
          "  const _fetch=window.fetch; window.fetch=function(i,n){ try{ let u=null; if(typeof i==='string')u=i; else if(i instanceof Request)u=i.url; if(u && !/^(?:blob|data):/i.test(u)){ const orig=u; try{ new URL(u);}catch(e){u=absolutize(u);} if(isAdHost(u)){ u=patchDomainParamToUrl(new URL(u,location.href)); } if(u!==orig){ i=(typeof i==='string')?u:new Request(u,i); } } }catch(e){} return _fetch.call(this,i,n); };",
          '  try{ const _o=XMLHttpRequest.prototype.open; XMLHttpRequest.prototype.open=function(m,u,a,s,p){ try{ let f=u; if(typeof f==="string" && !/^(?:blob|data):/i.test(f)){ try{ new URL(f);}catch(e){ f=absolutize(f);} if(isAdHost(f)) f=patchDomainParamToUrl(new URL(f,location.href)); } return _o.call(this,m,f,a!==false,s,p); }catch(e){ return _o.apply(this,arguments);} }; }catch(e){}',
          '  try{ Object.defineProperty(document,\'referrer\',{ get:function(){ return siteUrl; }, configurable:true }); }catch(e){}',
          '  try{ if(location.protocol==="blob:"&&window.history){ const _ps=history.pushState,_rs=history.replaceState; history.pushState=function(){ try{ return _ps.apply(this,arguments); }catch(e){} }; history.replaceState=function(){ try{ return _rs.apply(this,arguments); }catch(e){} }; } }catch(e){}',
          '  (async function(){',
          '    const blobCache = new Map();',
          '    function makeAbsolute(u){ if(!u||/^(?:blob|data):/i.test(u)) return u; try{ new URL(u); return u; }catch(e){ try{ return new URL(u, BASE_FOR_REL).href; }catch(e2){ return u; } } }',
          '    async function toBlobUrl(url){ if(/^(?:blob|data):/i.test(url)) return url; if(blobCache.has(url)) return blobCache.get(url); try{ const r=await fetch(url); if(!r.ok) return url; const ab=await r.arrayBuffer(); const mime=/\\.wasm$/i.test(url)?"application/wasm":"application/octet-stream"; const b=URL.createObjectURL(new Blob([ab],{type:mime})); blobCache.set(url,b); return b; }catch(e){ return url; } }',
          '    async function mapUnityConfig(configOrUrl){ let cfg=typeof configOrUrl==="string"?await (await fetch(makeAbsolute(configOrUrl))).json():Object.assign({},configOrUrl); if(cfg.streamingAssetsUrl){ cfg.streamingAssetsUrl=(cfg.streamingAssetsUrl==="StreamingAssets"||cfg.streamingAssetsUrl==="StreamingAssets/")?new URL("StreamingAssets/",BASE_FOR_REL).toString():makeAbsolute(cfg.streamingAssetsUrl); } const blobKeys=["dataUrl","codeUrl","memoryUrl","symbolsUrl","wasmCodeUrl"]; const passthroughKeys=["frameworkUrl","wasmFrameworkUrl"]; for(const k of passthroughKeys){ if(cfg[k]&&typeof cfg[k]==="string"){ cfg[k]=makeAbsolute(cfg[k]); } } for(const k of blobKeys){ if(cfg[k]&&typeof cfg[k]==="string"){ const abs=makeAbsolute(cfg[k]); if(!/^(?:blob|data):/i.test(abs) && /\\.wasm$|\\.data$|\\.mem$|\\.symbols$/i.test(abs)){ cfg[k]=await toBlobUrl(abs); } else { cfg[k]=abs; } } } return cfg; }',
          '    let originalCreate=null;',
          '    try{ Object.defineProperty(window,"createUnityInstance",{ configurable:true, enumerable:true, get:function(){ return async function(container,config,onProgress){ const start=Date.now(); while(!originalCreate&&Date.now()-start<8000){ await new Promise(r=>setTimeout(r,25)); } let mapped=config; try{ mapped=await mapUnityConfig(config); }catch(e){} if(originalCreate) return originalCreate(container,mapped,onProgress); if(typeof window.__createUnityInstance_orig==="function") return window.__createUnityInstance_orig(container,mapped,onProgress); throw new Error("createUnityInstance not found"); }; }, set:function(fn){ if(typeof fn==="function"){ originalCreate=fn; window.__createUnityInstance_orig=fn; } } }); }catch(e){}',
          '  })();',
          '  (function(){',
          '    var pFs=false;',
          '    function syncFs(){ try{ document.documentElement.classList.toggle("is-fullscreen", Boolean(document.fullscreenElement||document.webkitFullscreenElement||pFs)); }catch(e){} }',
          '    document.addEventListener("fullscreenchange", syncFs);',
          '    document.addEventListener("webkitfullscreenchange", syncFs);',
          '    window.addEventListener("message", function(ev){ if(ev.data && ev.data.type==="RECESS_FULLSCREEN"){ pFs=Boolean(ev.data.isFullscreen); syncFs(); } });',
          '    syncFs();',
          '  })();',
          '})();',
        ];

        patchScript.textContent = scriptLines.join('\n');
        doc.head.prepend(patchScript);

        var baseEl = doc.createElement('base');
        baseEl.href = baseHref;
        doc.head.prepend(baseEl);

        readyHtmlContent = doc.documentElement.outerHTML;
        if (primaryIsXml) {
          if (playPrimaryInlineBtn) playPrimaryInlineBtn.disabled = false;
          if (playPrimaryFullscreenBtn) playPrimaryFullscreenBtn.disabled = false;
        }
        if (statusNote) {
          statusNote.textContent = primaryIsXml
            ? (config.title || 'Game') + ' bundle ready. Click Play Here or Fullscreen to start.'
            : 'Ready to play. Backups switch automatically if blocked.';
        }
      } catch (err) {
        xmlPrepFailed = true;
        if (statusNote) {
          statusNote.textContent = primaryIsXml
            ? 'Failed to prepare game bundle (' + err.message + ').'
            : 'Ready to play.';
        }
      }
    }

    prepareGameContent();

    var api = {
      launchSources: launchSources,
      buildDefaultSources: buildDefaultSources,
    };
    window.__recessLauncher = api;
    return api;
  };
})();
