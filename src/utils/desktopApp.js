import { useEffect, useState } from 'react';

const DESKTOP_SESSION_KEY = 'recess_desktop_session';

export function isDesktopAppMode() {
  if (typeof window === 'undefined') return false;
  try {
    const standaloneMatch =
      window.matchMedia?.('(display-mode: standalone)')?.matches ||
      window.matchMedia?.('(display-mode: window-controls-overlay)')?.matches ||
      window.navigator?.standalone === true;

    const params = new URLSearchParams(window.location.search);
    const queryAppDesktop = params.get('app') === 'desktop';
    const sessionFlag = window.sessionStorage?.getItem(DESKTOP_SESSION_KEY) === '1';

    if (standaloneMatch || queryAppDesktop) {
      window.sessionStorage?.setItem(DESKTOP_SESSION_KEY, '1');
      return true;
    }
    return sessionFlag;
  } catch {
    return false;
  }
}

export function detectHostOS() {
  if (typeof navigator === 'undefined') return 'windows';
  const ua = (navigator.userAgent || '').toLowerCase();
  if (/cros/.test(ua)) return 'chromeos';
  if (/iphone|ipad|ipod/.test(ua)) return 'ios';
  if (/win/.test(ua)) return 'windows';
  if (/mac/.test(ua)) return 'macos';
  if (/linux/.test(ua)) return 'linux';
  return 'windows';
}

export function useDesktopInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(() => isDesktopAppMode());
  const [os] = useState(() => detectHostOS());
  const isIOS = os === 'ios';

  useEffect(() => {
    const desktopNow = isDesktopAppMode();
    if (desktopNow) {
      setIsInstalled(true);
    }

    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const installDesktopApp = async () => {
    if (!deferredPrompt) return { ok: false, reason: 'unavailable' };
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
      return { ok: true };
    }
    return { ok: false, reason: 'dismissed' };
  };

  return {
    isInstallable: Boolean(deferredPrompt),
    isInstalled,
    isDesktopMode: isDesktopAppMode(),
    isIOS,
    os,
    installDesktopApp,
  };
}

export function downloadPlatformLauncher(platform) {
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://recessarcade.app';
  const desktopUrl = `${origin}/?app=desktop`;

  let filename = 'Recess-Arcade-App.html';
  let mimeType = 'text/html;charset=utf-8';
  let content = '';

  if (platform === 'windows') {
    filename = 'Recess-Arcade-Windows.bat';
    mimeType = 'text/plain;charset=utf-8';
    content = `@echo off
title Recess Arcade Desktop
set "APP_URL=${desktopUrl}"

where msedge >nul 2>nul
if %ERRORLEVEL%==0 (
  start "" msedge --app="%APP_URL%" --new-window
  exit /b
)
if exist "%ProgramFiles(x86)%\\Microsoft\\Edge\\Application\\msedge.exe" (
  start "" "%ProgramFiles(x86)%\\Microsoft\\Edge\\Application\\msedge.exe" --app="%APP_URL%" --new-window
  exit /b
)
if exist "%ProgramFiles%\\Microsoft\\Edge\\Application\\msedge.exe" (
  start "" "%ProgramFiles%\\Microsoft\\Edge\\Application\\msedge.exe" --app="%APP_URL%" --new-window
  exit /b
)
if exist "%ProgramFiles%\\Google\\Chrome\\Application\\chrome.exe" (
  start "" "%ProgramFiles%\\Google\\Chrome\\Application\\chrome.exe" --app="%APP_URL%" --new-window
  exit /b
)
if exist "%ProgramFiles(x86)%\\Google\\Chrome\\Application\\chrome.exe" (
  start "" "%ProgramFiles(x86)%\\Google\\Chrome\\Application\\chrome.exe" --app="%APP_URL%" --new-window
  exit /b
)
start "" "%APP_URL%"
`;
  } else if (platform === 'linux') {
    filename = 'recess-arcade.desktop';
    mimeType = 'application/x-desktop;charset=utf-8';
    content = `[Desktop Entry]
Version=1.0
Type=Application
Name=Recess Arcade
Comment=Unblocked Browser Games, Proxy & Music Console
Exec=sh -c 'for b in google-chrome chromium chromium-browser microsoft-edge brave-browser; do if command -v "$b" >/dev/null 2>&1; then exec "$b" --app="${desktopUrl}"; fi; done; exec xdg-open "${desktopUrl}"'
Terminal=false
Categories=Game;ArcadeGame;
StartupNotify=true
`;
  } else {
    filename = 'Recess-Arcade-Launcher.html';
    mimeType = 'text/html;charset=utf-8';
    content = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Recess Arcade Desktop Launcher</title>
  <meta http-equiv="refresh" content="0; url=${desktopUrl}" />
  <style>
    body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #020617; color: #f8fafc; font-family: system-ui, -apple-system, sans-serif; }
    .card { text-align: center; padding: 32px; border-radius: 18px; background: #0f172a; border: 1px solid rgba(56,189,248,0.28); max-width: 420px; }
    a { display: inline-block; margin-top: 16px; padding: 12px 22px; border-radius: 10px; background: #06b6d4; color: #020617; font-weight: 700; text-decoration: none; }
  </style>
</head>
<body>
  <div class="card">
    <h1 style="margin:0 0 8px;font-size:22px;">Launching Recess Arcade</h1>
    <p style="margin:0;color:#94a3b8;font-size:14px;">Opening directly in Desktop App mode without the university cloak...</p>
    <a href="${desktopUrl}">Open Recess Arcade</a>
  </div>
  <script>window.location.replace(${JSON.stringify(desktopUrl)});</script>
</body>
</html>`;
  }

  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  return filename;
}
