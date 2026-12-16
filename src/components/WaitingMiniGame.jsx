import { useEffect, useRef, useState } from 'react';
import { RotateCcw, Sparkles } from 'lucide-react';

const BEST_SCORE_KEY = 'recess-arcade-wait-best-v1';

function readBestScore() {
  try {
    const val = Number(window.localStorage.getItem(BEST_SCORE_KEY) || 0);
    return Number.isFinite(val) && val > 0 ? val : 0;
  } catch {
    return 0;
  }
}

function saveBestScore(score) {
  try {
    window.localStorage.setItem(BEST_SCORE_KEY, String(score));
  } catch {
    // ignore storage errors
  }
}

export default function WaitingMiniGame({ reducedMotion = false }) {
  const canvasRef = useRef(null);
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(() => readBestScore());
  const [gameOver, setGameOver] = useState(false);
  const [runNonce, setRunNonce] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const W = 480;
    const H = 230;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let currentScore = 0;
    let isOver = false;
    let hazardTimer = 0;
    let orbTimer = 0;

    const player = {
      x: W / 2,
      y: H - 42,
      targetX: W / 2,
      targetY: H - 42,
      r: 10,
      pointerActive: false,
    };

    const keys = { left: false, right: false, up: false, down: false };
    const hazards = [];
    const orbs = [];
    const particles = [];

    const spawnHazard = () => {
      const speedBoost = Math.min(180, currentScore * 1.15);
      hazards.push({
        x: 18 + Math.random() * (W - 36),
        y: -16,
        r: 9 + Math.random() * 7,
        vy: 120 + Math.random() * 85 + speedBoost,
        vx: (Math.random() - 0.5) * 38,
      });
    };

    const spawnOrb = () => {
      orbs.push({
        x: 24 + Math.random() * (W - 48),
        y: -14,
        r: 7,
        vy: 95 + Math.random() * 45,
        pulse: Math.random() * Math.PI * 2,
      });
    };

    const spawnBurst = (x, y, color, count) => {
      if (reducedMotion) return;
      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        const speed = 50 + Math.random() * 110;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0.45,
          maxLife: 0.45,
          color,
        });
      }
    };

    spawnOrb();
    spawnHazard();

    const updatePointer = (clientX, clientY) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      player.pointerActive = true;
      player.targetX = ((clientX - rect.left) / rect.width) * W;
      player.targetY = ((clientY - rect.top) / rect.height) * H;
    };

    const onPointerMove = (e) => updatePointer(e.clientX, e.clientY);
    const onPointerDown = (e) => updatePointer(e.clientX, e.clientY);

    const onKeyDown = (e) => {
      const k = e.key.toLowerCase();
      if (k === 'arrowleft' || k === 'a') {
        e.preventDefault();
        keys.left = true;
        player.pointerActive = false;
      } else if (k === 'arrowright' || k === 'd') {
        e.preventDefault();
        keys.right = true;
        player.pointerActive = false;
      } else if (k === 'arrowup' || k === 'w') {
        e.preventDefault();
        keys.up = true;
        player.pointerActive = false;
      } else if (k === 'arrowdown' || k === 's') {
        e.preventDefault();
        keys.down = true;
        player.pointerActive = false;
      }
    };

    const onKeyUp = (e) => {
      const k = e.key.toLowerCase();
      if (k === 'arrowleft' || k === 'a') keys.left = false;
      else if (k === 'arrowright' || k === 'd') keys.right = false;
      else if (k === 'arrowup' || k === 'w') keys.up = false;
      else if (k === 'arrowdown' || k === 's') keys.down = false;
    };

    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    const drawGrid = () => {
      ctx.fillStyle = '#060c1a';
      ctx.fillRect(0, 0, W, H);

      ctx.strokeStyle = 'rgba(34, 211, 238, 0.08)';
      ctx.lineWidth = 1;
      const offset = (elapsed * 32) % 32;
      for (let x = 0; x <= W; x += 32) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H);
        ctx.stroke();
      }
      for (let y = offset; y <= H; y += 32) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }
    };

    const tick = (now) => {
      const dt = Math.min(0.04, (now - lastTime) / 1000);
      lastTime = now;

      if (!isOver) {
        elapsed += dt;
        hazardTimer += dt;
        orbTimer += dt;

        const spawnRate = Math.max(0.28, 0.72 - currentScore * 0.0025);
        if (hazardTimer >= spawnRate) {
          hazardTimer = 0;
          spawnHazard();
        }
        if (orbTimer >= 1.25) {
          orbTimer = 0;
          spawnOrb();
        }

        const speed = 285;
        if (player.pointerActive) {
          player.x += (player.targetX - player.x) * Math.min(1, dt * 15);
          player.y += (player.targetY - player.y) * Math.min(1, dt * 15);
        } else {
          if (keys.left) player.x -= speed * dt;
          if (keys.right) player.x += speed * dt;
          if (keys.up) player.y -= speed * dt;
          if (keys.down) player.y += speed * dt;
        }

        player.x = Math.max(player.r + 4, Math.min(W - player.r - 4, player.x));
        player.y = Math.max(player.r + 4, Math.min(H - player.r - 4, player.y));

        for (let i = orbs.length - 1; i >= 0; i -= 1) {
          const orb = orbs[i];
          orb.y += orb.vy * dt;
          orb.pulse += dt * 5;
          const dx = orb.x - player.x;
          const dy = orb.y - player.y;
          if (dx * dx + dy * dy <= (orb.r + player.r + 3) ** 2) {
            currentScore += 10;
            setScore(currentScore);
            setBestScore((prev) => {
              const next = Math.max(prev, currentScore);
              if (next > prev) saveBestScore(next);
              return next;
            });
            spawnBurst(orb.x, orb.y, '#34d399', 8);
            orbs.splice(i, 1);
            continue;
          }
          if (orb.y > H + 20) {
            orbs.splice(i, 1);
          }
        }

        for (let i = hazards.length - 1; i >= 0; i -= 1) {
          const hz = hazards[i];
          hz.x += hz.vx * dt;
          hz.y += hz.vy * dt;
          if (hz.x < hz.r || hz.x > W - hz.r) hz.vx *= -1;

          const dx = hz.x - player.x;
          const dy = hz.y - player.y;
          if (dx * dx + dy * dy <= (hz.r + player.r - 2) ** 2) {
            isOver = true;
            setGameOver(true);
            spawnBurst(player.x, player.y, '#fb7185', 14);
            break;
          }
          if (hz.y > H + 24) {
            currentScore += 1;
            setScore(currentScore);
            setBestScore((prev) => {
              const next = Math.max(prev, currentScore);
              if (next > prev) saveBestScore(next);
              return next;
            });
            hazards.splice(i, 1);
          }
        }
      }

      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        if (p.life <= 0) particles.splice(i, 1);
      }

      drawGrid();

      // Orbs
      for (const orb of orbs) {
        const glowR = orb.r + Math.sin(orb.pulse) * 1.5;
        ctx.save();
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, glowR + 5, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(52, 211, 153, 0.18)';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, glowR, 0, Math.PI * 2);
        ctx.fillStyle = '#34d399';
        ctx.fill();
        ctx.restore();
      }

      // Hazards
      for (const hz of hazards) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(hz.x, hz.y, hz.r + 3, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(244, 63, 94, 0.2)';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(hz.x, hz.y, hz.r, 0, Math.PI * 2);
        ctx.fillStyle = '#f43f5e';
        ctx.fill();
        ctx.strokeStyle = '#fda4af';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();
      }

      // Particles
      for (const p of particles) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
        ctx.restore();
      }

      // Player ship
      if (!isOver) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(player.x, player.y, player.r + 6, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(34, 211, 238, 0.22)';
        ctx.fill();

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
        ctx.restore();
      }

      rafId = requestAnimationFrame(tick);
    };

    setScore(0);
    setGameOver(false);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [runNonce, reducedMotion]);

  return (
    <div className="w-full max-w-[500px] rounded-2xl border border-slate-300 dark:border-white/15 bg-slate-950 text-slate-100 p-3 shadow-2xl">
      <div className="flex items-center justify-between gap-3 px-1 pb-2 text-xs">
        <div className="flex items-center gap-1.5 font-semibold text-cyan-300">
          <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Orb Dodge</span>
        </div>
        <div className="flex items-center gap-3 font-mono tabular-nums text-slate-300">
          <span>Score: <strong className="text-white">{score}</strong></span>
          <span aria-hidden="true" className="text-slate-600">·</span>
          <span>Best: <strong className="text-emerald-400">{bestScore}</strong></span>
        </div>
      </div>

      <div className="relative rounded-xl overflow-hidden border border-slate-800 bg-[#060c1a]">
        <canvas
          ref={canvasRef}
          className="w-full aspect-[480/230] block touch-none cursor-crosshair"
        />
        {gameOver && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 bg-slate-950/80 backdrop-blur-[2px]">
            <p className="font-display text-base font-bold text-white">Crashed · {score} pts</p>
            <button
              type="button"
              onClick={() => setRunNonce((n) => n + 1)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg accent-solid-btn text-xs font-bold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Play Again</span>
            </button>
          </div>
        )}
      </div>

      <p className="mt-2 text-center text-[11px] text-slate-400">
        Move cursor / touch or use Arrow / WASD keys to collect green orbs and dodge red meteors.
      </p>
    </div>
  );
}
