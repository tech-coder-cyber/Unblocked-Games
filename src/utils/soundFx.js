// Subtle Web Audio API synthesized arcade UI sound effects (no external audio files)

const DEFAULT_CONFIG = {
  enabled: true,
  volume: 0.5,
};

let audioCtx = null;
let config = { ...DEFAULT_CONFIG };
let lastSfxTime = 0;
let lastExplicitTime = 0;

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor) return null;
  if (!audioCtx) {
    try {
      audioCtx = new AudioCtor();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {
      // Autoplay policies may keep context suspended until a direct gesture
    });
  }
  return audioCtx;
}

export function setSoundFxConfig(next = {}) {
  config = {
    enabled: typeof next.enabled === 'boolean' ? next.enabled : DEFAULT_CONFIG.enabled,
    volume:
      typeof next.volume === 'number' && Number.isFinite(next.volume)
        ? Math.min(1, Math.max(0, next.volume))
        : DEFAULT_CONFIG.volume,
  };
}

export function getSoundFxConfig() {
  return { ...config };
}

function scheduleTone(ctx, { type = 'triangle', startFreq, endFreq, startOffset = 0, duration = 0.055, gain = 0.06 }) {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(Math.max(40, startFreq), now);
  if (endFreq && endFreq !== startFreq) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
  }

  const peak = Math.max(0.0005, gain * config.volume * 0.22);
  amp.gain.setValueAtTime(0.0001, now);
  amp.gain.exponentialRampToValueAtTime(peak, now + 0.006);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(amp);
  amp.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.015);
}

const SFX_RECIPES = {
  // Subtle tactile blip for standard button clicks
  click(ctx) {
    scheduleTone(ctx, {
      type: 'triangle',
      startFreq: 540,
      endFreq: 700,
      duration: 0.042,
      gain: 0.52,
    });
  },

  // Gentle upward 2-note chirp for navigation, tabs, and menu items
  nav(ctx) {
    scheduleTone(ctx, {
      type: 'sine',
      startFreq: 440,
      endFreq: 460,
      startOffset: 0,
      duration: 0.045,
      gain: 0.45,
    });
    scheduleTone(ctx, {
      type: 'triangle',
      startFreq: 660,
      endFreq: 680,
      startOffset: 0.036,
      duration: 0.052,
      gain: 0.36,
    });
  },

  // Light rising triad for opening modals, dropdowns, and drawers
  open(ctx) {
    scheduleTone(ctx, { type: 'sine', startFreq: 392, startOffset: 0, duration: 0.05, gain: 0.38 });
    scheduleTone(ctx, { type: 'sine', startFreq: 523.25, startOffset: 0.032, duration: 0.055, gain: 0.4 });
    scheduleTone(ctx, { type: 'triangle', startFreq: 659.25, startOffset: 0.064, duration: 0.075, gain: 0.34 });
  },

  // Soft falling chime for closing overlays, cancelling, or going back
  close(ctx) {
    scheduleTone(ctx, { type: 'sine', startFreq: 523.25, startOffset: 0, duration: 0.048, gain: 0.38 });
    scheduleTone(ctx, { type: 'sine', startFreq: 349.23, startOffset: 0.038, duration: 0.062, gain: 0.34 });
  },

  // Bright confirmation chime when enabling toggles or saving favorites
  toggleOn(ctx) {
    scheduleTone(ctx, { type: 'triangle', startFreq: 587.33, startOffset: 0, duration: 0.048, gain: 0.44 });
    scheduleTone(ctx, { type: 'sine', startFreq: 880, startOffset: 0.036, duration: 0.068, gain: 0.46 });
  },

  // Low subtle tick when disabling toggles or removing favorites
  toggleOff(ctx) {
    scheduleTone(ctx, { type: 'triangle', startFreq: 420, endFreq: 300, duration: 0.06, gain: 0.4 });
  },

  // Subtle classic arcade coin/start flourish when launching a game
  launch(ctx) {
    scheduleTone(ctx, { type: 'triangle', startFreq: 523.25, startOffset: 0, duration: 0.055, gain: 0.46 });
    scheduleTone(ctx, { type: 'triangle', startFreq: 659.25, startOffset: 0.05, duration: 0.06, gain: 0.5 });
    scheduleTone(ctx, { type: 'sine', startFreq: 1046.5, startOffset: 0.1, duration: 0.14, gain: 0.52 });
  },
};

export function playArcadeSfx(name = 'click', options = {}) {
  const { force = false, explicit = false } = options;
  if (!force && (!config.enabled || config.volume <= 0.001)) return;

  const recipe = SFX_RECIPES[name] || SFX_RECIPES.click;
  const nowMs = performance.now();

  // Prevent double-firing when an explicit action triggers right before/after delegated click
  if (!force) {
    if (!explicit && nowMs - lastExplicitTime < 120) return;
    if (nowMs - lastSfxTime < 32) return;
  }

  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    recipe(ctx);
    lastSfxTime = nowMs;
    if (explicit) lastExplicitTime = nowMs;
  } catch {
    // Ignore transient Web Audio scheduling issues
  }
}

export function classifyClickSfx(target) {
  if (!target || typeof target.closest !== 'function') return null;
  if (target.closest('[data-sfx="none"]')) return null;

  const el = target.closest('button, [role="button"], [role="tab"], [role="menuitem"], [role="switch"], [role="radio"], a[href]');
  if (!el) return null;

  if (el.disabled || el.getAttribute('aria-disabled') === 'true') return null;

  const custom = el.getAttribute('data-sfx');
  if (custom === 'none') return null;
  if (custom && SFX_RECIPES[custom]) return custom;

  const role = el.getAttribute('role');
  if (role === 'switch') {
    return el.getAttribute('aria-checked') === 'true' ? 'toggleOff' : 'toggleOn';
  }
  if (role === 'tab' || role === 'menuitem') {
    return 'nav';
  }

  if (el.hasAttribute('aria-haspopup')) {
    return el.getAttribute('aria-expanded') === 'true' ? 'close' : 'open';
  }

  const label = `${el.getAttribute('aria-label') || ''} ${el.getAttribute('title') || ''}`.toLowerCase();
  if (/\b(close|dismiss|cancel|exit)\b/.test(label)) {
    return 'close';
  }
  if (/\b(settings|menu|more)\b/.test(label) && !el.closest('[role="dialog"]')) {
    return 'open';
  }

  if (el.closest('nav') || el.closest('header nav')) {
    return 'nav';
  }

  return 'click';
}

export function installGlobalArcadeSfx() {
  if (typeof document === 'undefined') return () => {};

  const handleClick = (event) => {
    if (!config.enabled || config.volume <= 0.001) return;
    // Only respond to real user clicks (pointer or keyboard-triggered Enter/Space button clicks)
    if (event.isTrusted === false) return;
    const sfxName = classifyClickSfx(event.target);
    if (sfxName) {
      playArcadeSfx(sfxName);
    }
  };

  document.addEventListener('click', handleClick, true);
  return () => {
    document.removeEventListener('click', handleClick, true);
  };
}
