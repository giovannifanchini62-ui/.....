import React, { useEffect, useRef, useState } from 'react';
import { Crown, Play, RotateCcw, Sparkles } from './Icons';
import { drawPlayer } from '../game/skins';
import type { PlayerSkin } from '../game/types';

interface LevelOutroCinematicProps {
  skin: PlayerSkin;
  levelNumber: string;
  levelTitle: string;
  composer: string;
  difficulty: string;
  accentColor: string;
  biomeTop: string;
  biomeBottom: string;
  sceneArtUrl?: string;
  attempts: number;
  elapsedSec: number;
  coins: [boolean, boolean, boolean];
  isNewBest: boolean;
  hasNextLevel: boolean;
  nextLevelTitle?: string;
  onReplay: () => void;
  onNextLevel: () => void;
  onMenu: () => void;
}

function formatDuration(sec: number): string {
  const safe = Math.max(0, sec);
  const mins = Math.floor(safe / 60);
  const rem = Math.floor(safe % 60);
  const tenths = Math.floor((safe * 10) % 10);
  return mins > 0
    ? `${mins}:${String(rem).padStart(2, '0')}.${tenths}`
    : `${rem}.${tenths}s`;
}

function computeRank(attempts: number, coinsCount: number): { letter: string; label: string; color: string } {
  if (attempts === 1 && coinsCount >= 3) {
    return { letter: 'S+', label: 'Perfection Absolue', color: '#fff3b8' };
  }
  if (attempts <= 2 || coinsCount >= 3) {
    return { letter: 'S', label: 'Virtuose', color: '#ffd966' };
  }
  if (attempts <= 6 || coinsCount >= 2) {
    return { letter: 'A', label: 'Maestro', color: '#9ee6ff' };
  }
  return { letter: 'B', label: 'Œuvre Maîtrisée', color: '#e2d4f5' };
}

export const LevelOutroCinematic: React.FC<LevelOutroCinematicProps> = ({
  skin,
  levelNumber,
  levelTitle,
  composer,
  difficulty,
  accentColor,
  biomeTop,
  biomeBottom,
  sceneArtUrl,
  attempts,
  elapsedSec,
  coins,
  isNewBest,
  hasNextLevel,
  nextLevelTitle,
  onReplay,
  onNextLevel,
  onMenu,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<'burst' | 'moon' | 'seal'>('burst');
  const coinsCount = coins.filter(Boolean).length;
  const rank = computeRank(attempts, coinsCount);

  useEffect(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setPhase('seal');
      return;
    }
    const t1 = window.setTimeout(() => setPhase('moon'), 850);
    const t2 = window.setTimeout(() => setPhase('seal'), 1950);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (phase !== 'seal') setPhase('seal');
        else if (hasNextLevel) onNextLevel();
        else onReplay();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onMenu();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, hasNextLevel, onNextLevel, onReplay, onMenu]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    const start = performance.now();
    const petals = Array.from({ length: 34 }, (_, i) => ({
      seed: i * 2.13 + 0.7,
      rx: ((i * 73) % 100) / 100,
      ry: ((i * 41) % 100) / 100,
      spd: 0.04 + (i % 5) * 0.015,
      size: 4 + (i % 4) * 2.2,
      crimson: i % 3 === 0,
    }));
    const sparks = Array.from({ length: 48 }, (_, i) => ({
      ang: (i / 48) * Math.PI * 2 + (i % 3) * 0.06,
      spd: 90 + (i % 7) * 55,
      size: 1.8 + (i % 4) * 1.1,
      gold: i % 2 === 0,
    }));

    const render = (now: number) => {
      const t = (now - start) / 1000;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth || window.innerWidth;
      const h = canvas.clientHeight || window.innerHeight;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // 1. Deep nocturnal cathedral sky wash
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#040207');
      bg.addColorStop(0.42, biomeTop);
      bg.addColorStop(1, '#050308');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Soft bottom biome glow horizon
      const horiz = ctx.createRadialGradient(w * 0.5, h * 0.88, 20, w * 0.5, h * 0.88, w * 0.65);
      horiz.addColorStop(0, `${biomeBottom}66`);
      horiz.addColorStop(0.5, `${accentColor}1c`);
      horiz.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = horiz;
      ctx.fillRect(0, 0, w, h);

      // 2. Giant pearl-ivory Full Moon ascending smoothly
      const ascend = Math.min(1, t / 2.2);
      const easeAscend = 1 - Math.pow(1 - ascend, 3);
      const moonX = w * 0.5;
      const moonY = h * (0.48 - 0.19 * easeAscend);
      const moonR = Math.min(w, h) * (0.14 + 0.08 * easeAscend);

      const moonHalo = ctx.createRadialGradient(moonX, moonY, moonR * 0.3, moonX, moonY, moonR * 2.5);
      moonHalo.addColorStop(0, 'rgba(255, 248, 224, 0.42)');
      moonHalo.addColorStop(0.38, 'rgba(255, 212, 130, 0.16)');
      moonHalo.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = moonHalo;
      ctx.beginPath();
      ctx.arc(moonX, moonY, moonR * 2.5, 0, Math.PI * 2);
      ctx.fill();

      const moonDisk = ctx.createRadialGradient(moonX - moonR * 0.2, moonY - moonR * 0.2, 6, moonX, moonY, moonR);
      moonDisk.addColorStop(0, 'rgba(255, 253, 245, 0.88)');
      moonDisk.addColorStop(0.7, 'rgba(232, 214, 178, 0.55)');
      moonDisk.addColorStop(1, 'rgba(186, 150, 96, 0.08)');
      ctx.fillStyle = moonDisk;
      ctx.beginPath();
      ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
      ctx.fill();

      // 3. Swirling golden orbital musical staves
      ctx.save();
      ctx.translate(moonX, moonY);
      ctx.rotate(t * 0.08);
      for (let s = 0; s < 5; s++) {
        ctx.strokeStyle = `rgba(255, 224, 150, ${0.14 + (s === 2 ? 0.14 : 0)})`;
        ctx.lineWidth = s === 2 ? 1.5 : 1.0;
        ctx.beginPath();
        ctx.ellipse(0, 0, moonR * (1.35 + s * 0.11), moonR * (0.42 + s * 0.04), -0.18, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      // 4. Perspective receding piano keybed floor lit in golden crescendo waves
      const horizonY = h * 0.72;
      const keyCount = 16;
      const floorH = h - horizonY;
      ctx.save();
      for (let i = 0; i < keyCount; i++) {
        const u0 = (i / keyCount - 0.5) * 2.2;
        const u1 = ((i + 1) / keyCount - 0.5) * 2.2;
        const dist = Math.abs((i + 0.5) / keyCount - 0.5) * 2;
        const wave = Math.max(0, Math.sin(t * 4.5 - dist * 5.2));
        ctx.fillStyle = wave > 0.35
          ? `rgba(255, 226, 148, ${0.14 + wave * 0.24})`
          : i % 2 === 0
            ? 'rgba(255, 255, 255, 0.04)'
            : 'rgba(10, 8, 16, 0.45)';
        ctx.beginPath();
        ctx.moveTo(w * 0.5 + u0 * w * 0.22, horizonY);
        ctx.lineTo(w * 0.5 + u1 * w * 0.22, horizonY);
        ctx.lineTo(w * 0.5 + u1 * w * 0.68, horizonY + floorH);
        ctx.lineTo(w * 0.5 + u0 * w * 0.68, horizonY + floorH);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 220, 142, 0.18)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      ctx.restore();

      // 5. Act I radial supernova shockwave + anamorphic gold streak
      if (t < 1.8) {
        const p = Math.min(1, t / 1.4);
        const r = Math.max(w, h) * 0.72 * (1 - Math.pow(1 - p, 3));
        ctx.save();
        ctx.strokeStyle = `rgba(255, 236, 178, ${(1 - p) * 0.75})`;
        ctx.lineWidth = 8 * (1 - p) + 1;
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.46, r, 0, Math.PI * 2);
        ctx.stroke();

        ctx.globalCompositeOperation = 'screen';
        const streak = ctx.createLinearGradient(0, h * 0.46, w, h * 0.46);
        streak.addColorStop(0, 'rgba(255, 220, 130, 0)');
        streak.addColorStop(0.5, `rgba(255, 248, 220, ${(1 - p) * 0.85})`);
        streak.addColorStop(1, 'rgba(255, 220, 130, 0)');
        ctx.fillStyle = streak;
        ctx.fillRect(0, h * 0.46 - 4, w, 8);
        ctx.restore();
      }

      // 6. Exploding gold spark burst (first 2.2s)
      if (t < 2.6) {
        const spAlpha = Math.max(0, 1 - t / 2.6);
        ctx.save();
        for (const s of sparks) {
          const dist = s.spd * (1 - Math.exp(-t * 2.4)) * 1.1;
          const x = w * 0.5 + Math.cos(s.ang) * dist;
          const y = h * 0.46 + Math.sin(s.ang) * dist + t * t * 18;
          ctx.fillStyle = s.gold ? '#ffe49a' : accentColor;
          ctx.globalAlpha = spAlpha * 0.85;
          ctx.beginPath();
          ctx.arc(x, y, s.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // 7. Continuous drifting crimson rose petals & golden dust motes
      for (const pt of petals) {
        const px = ((pt.rx * w + Math.sin(t * 0.7 + pt.seed) * 42 - t * 28) % (w + 60) + (w + 60)) % (w + 60) - 30;
        const py = ((pt.ry * h + t * pt.spd * h * 0.9) % (h + 60)) - 30;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(t * 1.1 + pt.seed);
        ctx.fillStyle = pt.crimson ? 'rgba(190, 28, 56, 0.72)' : 'rgba(255, 228, 152, 0.75)';
        ctx.beginPath();
        if (pt.crimson) ctx.ellipse(0, 0, pt.size, pt.size * 0.48, 0.2, 0, Math.PI * 2);
        else ctx.arc(0, 0, pt.size * 0.34, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 8. Ascending hero cube floating gracefully inside the moon halo
      ctx.save();
      const cubeY = moonY + Math.sin(t * 2.0) * 6;
      const cubeGlow = ctx.createRadialGradient(moonX, cubeY, 6, moonX, cubeY, 64);
      cubeGlow.addColorStop(0, `${accentColor}66`);
      cubeGlow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = cubeGlow;
      ctx.beginPath();
      ctx.arc(moonX, cubeY, 64, 0, Math.PI * 2);
      ctx.fill();
      ctx.translate(moonX, cubeY);
      drawPlayer(ctx, skin, 'cube', 54, Math.sin(t * 1.2) * 0.12, 1, t, true);
      ctx.restore();

      // Letterbox cinema bars
      const barH = Math.min(54, h * 0.08);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.88)';
      ctx.fillRect(0, 0, w, barH);
      ctx.fillRect(0, h - barH, w, barH);

      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [skin, accentColor, biomeTop, biomeBottom]);

  return (
    <div
      className="safe-pad fixed inset-0 z-40 flex flex-col items-center justify-center overflow-hidden bg-[#040207]"
      onClick={() => {
        if (phase !== 'seal') setPhase('seal');
      }}
    >
      {sceneArtUrl && (
        <img
          src={sceneArtUrl}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover opacity-15 pointer-events-none select-none"
        />
      )}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block pointer-events-none" />

      {/* Center Grand Finale Seal */}
      <div
        className={`relative z-10 w-full max-w-xl px-6 flex flex-col items-center text-center transition-all duration-700 ease-out ${
          phase === 'burst'
            ? 'opacity-0 scale-95 translate-y-4'
            : phase === 'moon'
              ? 'opacity-90 scale-100 translate-y-12'
              : 'opacity-100 scale-100 translate-y-14'
        }`}
      >
        {/* Ornamental Rank Seal */}
        <div className="flex items-center gap-3 mb-2">
          <span className="h-[1px] w-12 bg-gradient-to-r from-transparent to-[#ffe18e]/80" />
          <Crown className="w-6 h-6 text-[#ffe18e] drop-shadow-[0_0_16px_rgba(255,216,74,0.85)]" />
          <span
            className="font-display text-3xl sm:text-4xl font-bold tracking-wider"
            style={{ color: rank.color, textShadow: `0 0 24px ${rank.color}99` }}
          >
            {rank.letter}
          </span>
          <span className="h-[1px] w-12 bg-gradient-to-l from-transparent to-[#ffe18e]/80" />
        </div>

        {/* Quiet unboxed metadata line */}
        <div className="flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm text-[#e8d9be]/85 tracking-wide">
          <span>Mouvement {levelNumber}</span>
          <span aria-hidden="true">·</span>
          <span>{difficulty}</span>
          <span aria-hidden="true">·</span>
          <span>{rank.label}</span>
          {isNewBest && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#ffe28a] font-semibold">Nouveau record</span>
            </>
          )}
        </div>

        <h2
          className="mt-2 font-gd text-3xl sm:text-5xl leading-[1.02] text-white tracking-tight"
          style={{
            textWrap: 'balance',
            textShadow: `0 6px 26px rgba(0,0,0,0.95), 0 0 32px ${accentColor}66`,
          }}
        >
          {levelTitle}
        </h2>
        <div className="mt-1 text-xs sm:text-sm tracking-[0.2em] uppercase text-[#ffdca0]/85 font-gd-sub">
          {composer}
        </div>

        {/* Clean tabular stats row (unboxed, hairline divider) */}
        <div className="mt-5 w-full max-w-md border-y border-[#ffe0a0]/25 py-3 grid grid-cols-3 gap-4 tabular-nums">
          <div className="flex flex-col items-center">
            <span className="text-[11px] uppercase tracking-widest text-white/55">Temps</span>
            <span className="mt-0.5 text-lg sm:text-xl font-bold text-white">{formatDuration(elapsedSec)}</span>
          </div>
          <div className="flex flex-col items-center border-x border-[#ffe0a0]/15">
            <span className="text-[11px] uppercase tracking-widest text-white/55">Essais</span>
            <span className="mt-0.5 text-lg sm:text-xl font-bold text-white">{attempts}</span>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-[11px] uppercase tracking-widest text-white/55">Pièces</span>
            <div className="mt-1 flex items-center gap-1.5">
              {coins.map((got, idx) => (
                <Sparkles
                  key={idx}
                  className={`w-4 h-4 ${got ? 'text-[#ffd84a] drop-shadow-[0_0_8px_rgba(255,216,74,0.85)]' : 'text-white/20'}`}
                />
              ))}
              <span className="text-sm font-bold text-[#ffe59e] ml-0.5">{coinsCount}/3</span>
            </div>
          </div>
        </div>

        {/* Action buttons — always crisp single-line & immediately clickable */}
        <div
          className="mt-6 flex flex-wrap items-center justify-center gap-3 pointer-events-auto"
          onClick={(e) => e.stopPropagation()}
        >
          {hasNextLevel && (
            <button
              type="button"
              onClick={onNextLevel}
              className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-gradient-to-r from-[#ffdf85] via-[#ffc344] to-[#ffdf85] text-[#12081e] font-gd-sub font-black text-sm uppercase tracking-wider shadow-[0_0_28px_rgba(255,216,84,0.55)] hover:brightness-110 active:scale-95 transition-all whitespace-nowrap shrink-0"
              title={nextLevelTitle ? `Lancer ${nextLevelTitle}` : 'Niveau suivant'}
            >
              <Play className="w-4 h-4 fill-current" />
              Niveau suivant
            </button>
          )}
          <button
            type="button"
            onClick={onReplay}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#ffe09c]/65 bg-[#0e0918]/85 text-[#fff2d2] font-gd-sub font-bold text-sm uppercase tracking-wider hover:bg-[#1e1430] active:scale-95 transition-all whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-4 h-4" />
            Rejouer
          </button>
          <button
            type="button"
            onClick={onMenu}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full border border-white/25 bg-black/55 text-white/85 font-gd-sub font-bold text-sm uppercase tracking-wider hover:bg-white/10 hover:text-white active:scale-95 transition-all whitespace-nowrap shrink-0"
          >
            Menu
          </button>
        </div>
      </div>
    </div>
  );
};
