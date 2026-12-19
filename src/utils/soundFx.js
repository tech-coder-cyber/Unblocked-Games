// Smooth Web Audio API synthesized UI sound effects (no external audio files)

const DEFAULT_CONFIG = {
  enabled: true,
  volume: 0.5,
};

let audioCtx = null;
let masterFilter = null;
let masterBus = null;
let config = { ...DEFAULT_CONFIG };
let lastSfxTime = 0;
let lastExplicitTime = 0;
let clickStep = 0;
let navStep = 0;

// Gentle warm pentatonic pitches for subtle variation when clicked repeatedly
const CLICK_NOTES = [493.88, 523.25, 587.33, 523.25];
const NAV_INTERVALS = [
  [392.0, 523.25],
  [440.0, 587.33],
];

function getAudioChain() {
  if (typeof window === 'undefined') return null;
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor) return null;

  if (!audioCtx) {
    try {
      audioCtx = new AudioCtor();

      // Shared warm low-pass filter rolls off harsh upper partials
      masterFilter = audioCtx.createBiquadFilter();
      masterFilter.type = 'lowpass';
      masterFilter.frequency.value = 1750;
      masterFilter.Q.value = 0.6;

      // Soft compressor keeps overlapping rapid clicks silky and even
      if (typeof audioCtx.createDynamicsCompressor === 'function') {
        masterBus = audioCtx.createDynamicsCompressor();
        masterBus.threshold.value = -20;
        masterBus.knee.value = 18;
        masterBus.ratio.value = 4;
        masterBus.attack.value = 0.008;
        masterBus.release.value = 0.14;
        masterFilter.connect(masterBus);
        masterBus.connect(audioCtx.destination);
      } else {
        masterBus = masterFilter;
        masterFilter.connect(audioCtx.destination);
      }
    } catch {
      return null;
    }
  }

  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {
      // Autoplay policies may keep context suspended until a direct gesture
    });
  }

  return masterFilter ? { ctx: audioCtx, dest: masterFilter } : null;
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

function scheduleTone(
  chain,
  {
    type = 'sine',
    startFreq,
    endFreq,
    startOffset = 0,
    attack = 0.012,
    duration = 0.095,
    gain = 0.45,
    cutoff,
  }
) {
  const { ctx, dest } = chain;
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();

  osc.type = type;
  const safeStart = Math.max(60, startFreq);
  osc.frequency.setValueAtTime(safeStart, now);
  if (endFreq && endFreq !== startFreq) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(60, endFreq), now + duration * 0.85);
  }

  // Smooth rounded envelope prevents clicks and harsh transients
  const safeAttack = Math.min(attack, duration * 0.4);
  const peak = Math.max(0.0004, gain * config.volume * 0.19);
  amp.gain.setValueAtTime(0.0001, now);
  amp.gain.linearRampToValueAtTime(peak, now + safeAttack);
  amp.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak * 0.35), now + safeAttack + (duration - safeAttack) * 0.42);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  let node = osc;
  if (cutoff) {
    const toneFilter = ctx.createBiquadFilter();
    toneFilter.type = 'lowpass';
    toneFilter.frequency.setValueAtTime(cutoff, now);
    toneFilter.Q.value = 0.55;
    node.connect(toneFilter);
    node = toneFilter;
  }

  node.connect(amp);
  amp.connect(dest);

  osc.start(now);
  osc.stop(now + duration + 0.03);
}

const SFX_RECIPES = {
  // Soft water-drop tap with subtle melodic variation on repeated clicks
  click(chain) {
    const base = CLICK_NOTES[clickStep % CLICK_NOTES.length];
    clickStep += 1;
    const microShift = (Math.random() - 0.5) * 6;
    const freq = base + microShift;

    scheduleTone(chain, {
      type: 'sine',
      startFreq: freq * 0.94,
      endFreq: freq * 1.06,
      attack: 0.01,
      duration: 0.088,
      gain: 0.46,
      cutoff: 1600,
    });
    scheduleTone(chain, {
      type: 'sine',
      startFreq: freq * 0.5,
      endFreq: freq * 0.52,
      attack: 0.012,
      duration: 0.075,
      gain: 0.16,
    });
  },

  // Warm airy 2-note fifth for navigation, tabs, and menu items
  nav(chain) {
    const [low, high] = NAV_INTERVALS[navStep % NAV_INTERVALS.length];
    navStep += 1;
    scheduleTone(chain, {
      type: 'sine',
      startFreq: low,
      endFreq: low * 1.015,
      startOffset: 0,
      attack: 0.012,
      duration: 0.09,
      gain: 0.34,
    });
    scheduleTone(chain, {
      type: 'sine',
      startFreq: high,
      endFreq: high * 1.01,
      startOffset: 0.048,
      attack: 0.014,
      duration: 0.115,
      gain: 0.3,
    });
  },

  // Velvety rising triad for opening modals, dropdowns, and drawers
  open(chain) {
    scheduleTone(chain, { type: 'sine', startFreq: 392.0, startOffset: 0, attack: 0.014, duration: 0.1, gain: 0.3 });
    scheduleTone(chain, { type: 'sine', startFreq: 493.88, startOffset: 0.044, attack: 0.014, duration: 0.11, gain: 0.32 });
    scheduleTone(chain, { type: 'sine', startFreq: 659.25, startOffset: 0.088, attack: 0.016, duration: 0.14, gain: 0.28 });
  },

  // Calm falling interval for closing overlays, cancelling, or going back
  close(chain) {
    scheduleTone(chain, { type: 'sine', startFreq: 493.88, endFreq: 470, startOffset: 0, attack: 0.012, duration: 0.095, gain: 0.3 });
    scheduleTone(chain, { type: 'sine', startFreq: 349.23, endFreq: 330, startOffset: 0.048, attack: 0.014, duration: 0.125, gain: 0.26 });
  },

  // Gentle glassy chime when enabling toggles or saving favorites
  toggleOn(chain) {
    scheduleTone(chain, { type: 'sine', startFreq: 523.25, startOffset: 0, attack: 0.012, duration: 0.095, gain: 0.36 });
    scheduleTone(chain, { type: 'sine', startFreq: 783.99, startOffset: 0.046, attack: 0.014, duration: 0.135, gain: 0.32 });
  },

  // Soft muted drop when disabling toggles or removing favorites
  toggleOff(chain) {
    scheduleTone(chain, {
      type: 'sine',
      startFreq: 392.0,
      endFreq: 293.66,
      attack: 0.012,
      duration: 0.11,
      gain: 0.34,
      cutoff: 1200,
    });
  },

  // Smooth warm arcade chime when launching a game
  launch(chain) {
    scheduleTone(chain, { type: 'sine', startFreq: 440.0, startOffset: 0, attack: 0.014, duration: 0.11, gain: 0.34 });
    scheduleTone(chain, { type: 'sine', startFreq: 554.37, startOffset: 0.06, attack: 0.014, duration: 0.12, gain: 0.36 });
    scheduleTone(chain, { type: 'sine', startFreq: 880.0, startOffset: 0.12, attack: 0.018, duration: 0.22, gain: 0.32 });
    scheduleTone(chain, { type: 'sine', startFreq: 659.25, startOffset: 0.12, attack: 0.018, duration: 0.2, gain: 0.18 });
  },
};

export function playArcadeSfx(name = 'click', options = {}) {
  const { force = false, explicit = false } = options;
  if (!force && (!config.enabled || config.volume <= 0.001)) return;

  const recipe = SFX_RECIPES[name] || SFX_RECIPES.click;
  const nowMs = performance.now();

  // Prevent double-firing or harsh stacking when clicked rapidly
  if (!force) {
    if (!explicit && nowMs - lastExplicitTime < 130) return;
    if (nowMs - lastSfxTime < 48) return;
  }

  const chain = getAudioChain();
  if (!chain) return;

  try {
    recipe(chain);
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
