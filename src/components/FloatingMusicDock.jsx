import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ChevronDown,
  ChevronUp,
  GripHorizontal,
  Maximize2,
  Minimize2,
  Music2,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { formatAudioTime } from '../utils/musicParser.js';
import { getMusicDockPos, saveMusicDockPos } from '../utils/storage.js';

const EDGE_MARGIN = 12;

function getDefaultPos(width, height) {
  if (typeof window === 'undefined') return { x: 16, y: 16 };
  const isMobile = window.innerWidth < 768;
  const bottomOffset = isMobile ? 84 : 20;
  return {
    x: EDGE_MARGIN,
    y: Math.max(EDGE_MARGIN, window.innerHeight - height - bottomOffset),
  };
}

function clampPos(pos, width, height) {
  if (typeof window === 'undefined') return pos;
  const maxX = Math.max(EDGE_MARGIN, window.innerWidth - width - EDGE_MARGIN);
  const maxY = Math.max(EDGE_MARGIN, window.innerHeight - height - EDGE_MARGIN);
  return {
    x: Math.min(Math.max(EDGE_MARGIN, pos.x), maxX),
    y: Math.min(Math.max(EDGE_MARGIN, pos.y), maxY),
  };
}

export default function FloatingMusicDock({
  mode, // 'embed' | 'native'
  activeTrack,
  tracksCount = 0,
  isPlaying = false,
  progress = 0,
  duration = 0,
  volume = 0.85,
  muted = false,
  repeatMode = 'off', // 'off' | 'all' | 'one'
  shuffle = false,
  speed = 1,
  dockExpanded = true,
  reducedMotion = false,
  lowQuality = false,
  onTogglePlay,
  onPrevTrack,
  onNextTrack,
  onSeek,
  onChangeVolume,
  onToggleMute,
  onCycleRepeat,
  onToggleShuffle,
  onCycleSpeed,
  onToggleDockExpanded,
  onOpenDeck,
  onClose,
}) {
  const dockRef = useRef(null);
  const dragRef = useRef({
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
    lastX: 0,
    lastTime: 0,
  });
  const tiltTimerRef = useRef(null);

  const [pos, setPos] = useState(() => {
    const saved = getMusicDockPos();
    if (saved) return saved;
    return getDefaultPos(mode === 'embed' ? 320 : 300, mode === 'embed' ? 200 : 120);
  });
  const [dragging, setDragging] = useState(false);
  const [dragTilt, setDragTilt] = useState(0);
  const [controlsOpen, setControlsOpen] = useState(false);
  const [hasMeasured, setHasMeasured] = useState(false);

  const disableMotion = reducedMotion || lowQuality;

  const reclampToViewport = useCallback(() => {
    const el = dockRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    setPos((prev) => {
      const next = clampPos(prev, rect.width, rect.height);
      if (next.x === prev.x && next.y === prev.y) return prev;
      return next;
    });
  }, []);

  useLayoutEffect(() => {
    const el = dockRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (!hasMeasured) {
      const saved = getMusicDockPos();
      const base = saved || getDefaultPos(rect.width, rect.height);
      setPos(clampPos(base, rect.width, rect.height));
      setHasMeasured(true);
    } else {
      reclampToViewport();
    }
  }, [mode, dockExpanded, controlsOpen, hasMeasured, reclampToViewport]);

  useEffect(() => {
    const onResize = () => reclampToViewport();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [reclampToViewport]);

  useEffect(() => {
    return () => {
      if (tiltTimerRef.current) clearTimeout(tiltTimerRef.current);
    };
  }, []);

  const handlePointerDown = (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    // Don't hijack clicks on buttons, links, or sliders inside the header bar
    if (e.target.closest('button, a, input, select')) return;
    const el = dockRef.current;
    if (!el) return;

    e.preventDefault();
    el.setPointerCapture?.(e.pointerId);

    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: pos.x,
      originY: pos.y,
      lastX: e.clientX,
      lastTime: performance.now(),
    };
    setDragging(true);
    setDragTilt(0);
  };

  const handlePointerMove = (e) => {
    const drag = dragRef.current;
    if (!drag.active || drag.pointerId !== e.pointerId) return;
    const el = dockRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    const next = clampPos(
      { x: drag.originX + dx, y: drag.originY + dy },
      rect.width,
      rect.height
    );
    setPos(next);

    if (!disableMotion) {
      const now = performance.now();
      const dt = Math.max(8, now - drag.lastTime);
      const vx = (e.clientX - drag.lastX) / dt; // px/ms
      const nextTilt = Math.max(-3.2, Math.min(3.2, vx * 2.1));
      setDragTilt(nextTilt);
      drag.lastX = e.clientX;
      drag.lastTime = now;

      if (tiltTimerRef.current) clearTimeout(tiltTimerRef.current);
      tiltTimerRef.current = setTimeout(() => {
        if (dragRef.current.active) setDragTilt(0);
      }, 90);
    }
  };

  const endDrag = (e) => {
    const drag = dragRef.current;
    if (!drag.active || (e && drag.pointerId !== e.pointerId)) return;
    const el = dockRef.current;
    if (el && e?.pointerId !== undefined) {
      try {
        el.releasePointerCapture?.(e.pointerId);
      } catch {
        // Ignore capture release errors
      }
    }
    dragRef.current.active = false;
    dragRef.current.pointerId = null;
    setDragging(false);
    setDragTilt(0);
    saveMusicDockPos(pos);
  };

  const repeatLabel =
    repeatMode === 'one' ? 'Repeat One' : repeatMode === 'all' ? 'Repeat All' : 'Repeat Off';

  const dockWidthClass =
    mode === 'embed'
      ? dockExpanded
        ? 'w-[calc(100vw-1.5rem)] max-w-[344px] sm:w-[356px]'
        : 'w-[272px] sm:w-[296px]'
      : 'w-[calc(100vw-1.5rem)] max-w-[324px] sm:w-[320px]';

  const frameStyle = {
    left: 0,
    top: 0,
    transform: `translate3d(${Math.round(pos.x)}px, ${Math.round(pos.y)}px, 0)`,
    touchAction: 'none',
    visibility: hasMeasured ? 'visible' : 'hidden',
  };

  return (
    <div
      ref={dockRef}
      style={frameStyle}
      className={`fixed z-40 select-none ${dockWidthClass}`}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
    >
      <motion.div
        initial={disableMotion ? false : { opacity: 0, scale: 0.94, y: 10 }}
        animate={
          disableMotion
            ? { opacity: 1, scale: 1, rotate: 0 }
            : {
                opacity: 1,
                scale: dragging ? 1.03 : 1,
                rotate: dragging ? dragTilt : 0,
                y: dragging ? -2 : 0,
              }
        }
        exit={disableMotion ? undefined : { opacity: 0, scale: 0.94, y: 10 }}
        transition={
          disableMotion
            ? { duration: 0 }
            : {
                scale: { type: 'spring', stiffness: 460, damping: 28 },
                rotate: { type: 'spring', stiffness: 320, damping: 22 },
                y: { type: 'spring', stiffness: 420, damping: 28 },
                opacity: { duration: 0.16 },
              }
        }
        className={`relative rounded-2xl overflow-hidden border ${
          dragging
            ? 'border-cyan-400/75 shadow-[0_24px_56px_-10px_rgba(2,6,23,0.75)] ring-2 ring-cyan-500/25'
            : 'border-slate-200 dark:border-slate-700/90 shadow-2xl'
        } bg-white/95 dark:bg-slate-900/95 cinema-header`}
      >
        {/* Drag Handle Header */}
        <div
          onPointerDown={handlePointerDown}
          title="Drag to move mini music player"
          className={`flex items-center justify-between gap-2 px-3 py-2 border-b border-slate-200/80 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-950/85 ${
            dragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <GripHorizontal
              className={`w-4 h-4 shrink-0 ${
                dragging ? 'text-cyan-500' : 'text-slate-400 dark:text-slate-500'
              }`}
              aria-hidden="true"
            />
            <button
              type="button"
              onClick={onOpenDeck}
              className="min-w-0 flex items-center gap-2 text-left flex-1 cursor-pointer"
              title="Open Music Player"
            >
              <span className="w-6 h-6 rounded-md accent-soft-box border flex items-center justify-center shrink-0">
                <Music2 className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <div className="text-[10px] font-bold uppercase tracking-wider accent-fg truncate leading-tight">
                  {mode === 'embed'
                    ? `${activeTrack?.provider || 'Music Deck'} · Live`
                    : isPlaying
                      ? 'Now Playing'
                      : 'Paused'}
                </div>
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate leading-tight">
                  {activeTrack?.title || 'Untitled Track'}
                </div>
              </div>
            </button>
          </div>

          <div className="flex items-center gap-0.5 shrink-0">
            {mode === 'embed' && tracksCount > 1 && (
              <>
                <button
                  type="button"
                  onClick={onPrevTrack}
                  aria-label="Previous track"
                  className="w-6 h-6 rounded-md inline-flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer"
                >
                  <SkipBack className="w-3 h-3" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={onNextTrack}
                  aria-label="Next track"
                  className="w-6 h-6 rounded-md inline-flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer"
                >
                  <SkipForward className="w-3 h-3" aria-hidden="true" />
                </button>
              </>
            )}

            {mode === 'embed' ? (
              <button
                type="button"
                onClick={onToggleDockExpanded}
                aria-label={dockExpanded ? 'Compact music dock' : 'Expand music dock'}
                title={dockExpanded ? 'Compact' : 'Expand'}
                className="w-6 h-6 rounded-md inline-flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer"
              >
                {dockExpanded ? (
                  <Minimize2 className="w-3 h-3" aria-hidden="true" />
                ) : (
                  <Maximize2 className="w-3 h-3" aria-hidden="true" />
                )}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setControlsOpen((v) => !v)}
                aria-label={controlsOpen ? 'Hide extra controls' : 'Show volume, repeat & speed'}
                title={controlsOpen ? 'Hide extra controls' : 'Volume, repeat & speed'}
                aria-expanded={controlsOpen}
                className="w-6 h-6 rounded-md inline-flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer"
              >
                {controlsOpen ? (
                  <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close music player"
              title="Close music player"
              className="w-6 h-6 rounded-md inline-flex items-center justify-center text-slate-400 hover:text-rose-500 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Body */}
        {mode === 'embed' && activeTrack?.embedUrl ? (
          <div className="relative bg-black">
            {/* Shield prevents the iframe from stealing pointer events mid-drag */}
            {dragging && <div className="absolute inset-0 z-10 cursor-grabbing" />}
            <iframe
              key={`dock-${activeTrack.id}`}
              src={activeTrack.embedUrl}
              title={activeTrack.title}
              width="100%"
              height={dockExpanded ? 152 : 80}
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              loading="lazy"
              className="border-0 w-full block"
            />
          </div>
        ) : (
          <div className="px-3 py-2.5 space-y-2.5">
            {/* Compact progress bar + timestamps */}
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono tabular-nums text-slate-500 dark:text-slate-400 w-8">
                {formatAudioTime(progress)}
              </span>
              <input
                type="range"
                min={0}
                max={duration > 0 ? duration : 100}
                step={0.1}
                value={Math.min(progress, duration || 100)}
                onChange={(e) => onSeek?.(Number(e.target.value))}
                aria-label="Track progress"
                className="flex-1 h-1.5 accent-cyan-500 cursor-pointer"
              />
              <span className="text-[10px] font-mono tabular-nums text-slate-500 dark:text-slate-400 w-8 text-right">
                {formatAudioTime(duration)}
              </span>
            </div>

            {/* Transport Row */}
            <div className="flex items-center justify-between gap-1.5">
              <button
                type="button"
                onClick={onToggleShuffle}
                aria-pressed={shuffle}
                aria-label={shuffle ? 'Shuffle on' : 'Shuffle off'}
                title={shuffle ? 'Shuffle: On' : 'Shuffle: Off'}
                className={`w-7 h-7 rounded-lg inline-flex items-center justify-center border cursor-pointer ${
                  shuffle
                    ? 'accent-soft-box'
                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
              </button>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={onPrevTrack}
                  disabled={tracksCount < 2}
                  aria-label="Previous track"
                  className="w-7 h-7 rounded-lg inline-flex items-center justify-center bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 disabled:opacity-40 cursor-pointer"
                >
                  <SkipBack className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={onTogglePlay}
                  aria-label={isPlaying ? 'Pause music' : 'Play music'}
                  className="w-9 h-9 rounded-lg accent-solid-btn flex items-center justify-center shrink-0 cursor-pointer"
                >
                  {isPlaying ? (
                    <Pause className="w-4 h-4 fill-current" aria-hidden="true" />
                  ) : (
                    <Play className="w-4 h-4 fill-current ml-0.5" aria-hidden="true" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={onNextTrack}
                  disabled={tracksCount < 2}
                  aria-label="Next track"
                  className="w-7 h-7 rounded-lg inline-flex items-center justify-center bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 disabled:opacity-40 cursor-pointer"
                >
                  <SkipForward className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>

              <button
                type="button"
                onClick={onCycleRepeat}
                aria-label={repeatLabel}
                title={repeatLabel}
                className={`w-7 h-7 rounded-lg inline-flex items-center justify-center border cursor-pointer ${
                  repeatMode !== 'off'
                    ? 'accent-soft-box'
                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {repeatMode === 'one' ? (
                  <Repeat1 className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Repeat className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </button>
            </div>

            {/* Extra Controls (Volume + Mute + Speed) */}
            {controlsOpen && (
              <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800 flex items-center gap-2">
                <button
                  type="button"
                  onClick={onToggleMute}
                  aria-label={muted ? 'Unmute' : 'Mute'}
                  className="w-7 h-7 rounded-lg inline-flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
                >
                  {muted || volume === 0 ? (
                    <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                </button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.02}
                  value={muted ? 0 : volume}
                  onChange={(e) => onChangeVolume?.(Number(e.target.value))}
                  aria-label="Volume"
                  className="flex-1 h-1.5 accent-cyan-500 cursor-pointer"
                />
                <span className="text-[10px] font-mono tabular-nums text-slate-500 dark:text-slate-400 w-7 text-right shrink-0">
                  {muted ? '0%' : `${Math.round(volume * 100)}%`}
                </span>
                <button
                  type="button"
                  onClick={onCycleSpeed}
                  aria-label={`Playback speed ${speed}x`}
                  title="Change playback speed"
                  className="px-2 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-[10px] font-bold font-mono text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer shrink-0"
                >
                  {speed}x
                </button>
              </div>
            )}
          </div>
        )}
      </motion.div>
    </div>
  );
}
