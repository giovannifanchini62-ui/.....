import { useEffect, useState } from 'react';
import { ChevronRight, Crown, Flame, Snowflake, Sparkles, Swords } from './Icons';

interface WinterWindMangaIntroProps {
  onComplete: () => void;
}

const CHAPTERS = [
  {
    kicker: 'CHOPIN · ÉTUDE OP. 25 N°11',
    title: 'WINTER WIND',
    subtitle: 'CHAPITRE SPÉCIAL — NIVEAU ULTIME',
    accent: '#7ce8ff',
    bg: 'from-[#02081a] via-[#07214d] to-[#020612]',
    kanji: '冬風',
    badge: 'ALGORITHME DE TEMPÊTE',
  },
  {
    kicker: 'AVERTISSEMENT OFFICIEL',
    title: 'RIEN À VOIR AVEC LES AUTRES',
    subtitle: 'Ce niveau est complètement différent : vitesse accrue, effets cinématographiques décuplés et dynamisme poussé à l’extrême.',
    accent: '#ffd84a',
    bg: 'from-[#050314] via-[#1c0c40] to-[#030510]',
    kanji: '覚醒',
    badge: 'NOUVELLE QUALITÉ GRAPHIQUE',
  },
  {
    kicker: 'EXIGENCE ABSOLUE',
    title: 'SOIS DÉTERMINÉ',
    subtitle: 'Au sommet t’attend l’ANGE SUPRÊME. Immobile face à lui, tes purs réflexes te feront survivre… à l’endroit, à l’envers, et dans un AUTRE UNIVERS.',
    accent: '#ff4f7a',
    bg: 'from-[#14020a] via-[#3a0720] to-[#070210]',
    kanji: '審判',
    badge: 'BOSS : ANGE SUPRÊME',
  },
  {
    kicker: 'RÉCOMPENSE LÉGENDAIRE',
    title: 'TRIOMPHE = SKIN PAYANT OFFERT',
    subtitle: 'Vaincs Winter Wind pour débloquer définitivement Maestro Souverain gratuitement.',
    accent: '#ffe478',
    bg: 'from-[#06021c] via-[#2c0d52] to-[#090418]',
    kanji: '王冠',
    badge: 'MAESTRO SOUVERAIN',
  },
];

export function WinterWindMangaIntro({ onComplete }: WinterWindMangaIntroProps) {
  const [step, setStep] = useState(0);
  const [flash, setFlash] = useState(true);

  useEffect(() => {
    const tFlash = window.setTimeout(() => setFlash(false), 180);
    return () => window.clearTimeout(tFlash);
  }, [step]);

  useEffect(() => {
    const durations = [1450, 1850, 2150, 1700];
    const timer = window.setTimeout(() => {
      if (step < CHAPTERS.length - 1) {
        setFlash(true);
        setStep((s) => s + 1);
      } else {
        onComplete();
      }
    }, durations[step]);
    return () => window.clearTimeout(timer);
  }, [step, onComplete]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter' || e.code === 'Escape') {
        e.preventDefault();
        onComplete();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onComplete]);

  const c = CHAPTERS[step];

  return (
    <div
      className={`fixed inset-0 z-50 overflow-hidden bg-gradient-to-br ${c.bg} select-none flex items-center justify-center`}
      style={{
        backgroundImage: undefined,
      }}
      onClick={() => {
        if (step < CHAPTERS.length - 1) {
          setFlash(true);
          setStep((s) => s + 1);
        } else {
          onComplete();
        }
      }}
    >
      {/* Manga halftone dot screen */}
      <div
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(${c.accent} 1.4px, transparent 1.4px)`,
          backgroundSize: '18px 18px',
        }}
      />

      {/* Dramatic radiating manga speedlines */}
      <svg
        viewBox="0 0 1000 600"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full pointer-events-none opacity-45"
      >
        <g transform="translate(500 300)">
          {Array.from({ length: 36 }).map((_, i) => {
            const a = (i / 36) * Math.PI * 2 + step * 0.3;
            const r1 = i % 2 === 0 ? 220 : 280;
            const r2 = 760;
            const w = i % 3 === 0 ? 0.032 : 0.014;
            return (
              <polygon
                key={i}
                points={`${Math.cos(a - w) * r1},${Math.sin(a - w) * r1} ${Math.cos(a) * r2},${Math.sin(a) * r2} ${Math.cos(a + w) * r1},${Math.sin(a + w) * r1}`}
                fill={i % 4 === 0 ? '#ffffff' : c.accent}
                opacity={i % 3 === 0 ? 0.55 : 0.24}
              />
            );
          })}
        </g>
      </svg>

      {/* Diagonal stark ink slashes framing the manga panel */}
      <div
        className="absolute -left-24 -top-24 w-[45vw] h-[140vh] bg-black/80 border-r-4 -rotate-12 pointer-events-none transition-all duration-300"
        style={{ borderColor: c.accent }}
      />
      <div
        className="absolute -right-28 -bottom-24 w-[38vw] h-[140vh] bg-black/75 border-l-4 -rotate-12 pointer-events-none transition-all duration-300"
        style={{ borderColor: c.accent }}
      />

      {/* Giant stylized backdrop kanji seal */}
      <div
        className="absolute right-6 sm:right-14 top-1/2 -translate-y-1/2 font-black text-[150px] sm:text-[260px] leading-none pointer-events-none opacity-12"
        style={{ color: c.accent }}
      >
        {c.kanji}
      </div>

      {/* Main Manga Panel Card */}
      <div
        key={step}
        className="relative z-10 w-[92%] max-w-3xl border-[4px] border-white bg-black/88 shadow-[12px_12px_0_rgba(0,0,0,0.92)] p-6 sm:p-10 -skew-x-3"
        style={{
          boxShadow: `10px 10px 0 ${c.accent}, 0 0 60px ${c.accent}55`,
          animation: 'wwMangaPop 0.28s cubic-bezier(0.16,1,0.3,1)',
        }}
      >
        {/* Top strip badge */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4 skew-x-3">
          <span
            className="inline-flex items-center gap-1.5 px-3 py-1 text-[11px] sm:text-xs font-black uppercase tracking-[0.22em] text-black"
            style={{ backgroundColor: c.accent }}
          >
            {step === 0 && <Snowflake className="w-3.5 h-3.5" />}
            {step === 1 && <Sparkles className="w-3.5 h-3.5" />}
            {step === 2 && <Swords className="w-3.5 h-3.5" />}
            {step === 3 && <Crown className="w-3.5 h-3.5" />}
            {c.badge}
          </span>
          <span className="font-mono text-xs font-bold tracking-widest text-white/70">
            0{step + 1} / 04
          </span>
        </div>

        <div className="skew-x-3">
          <div
            className="font-gd-sub font-extrabold text-xs sm:text-sm uppercase tracking-[0.3em] mb-2"
            style={{ color: c.accent }}
          >
            {c.kicker}
          </div>

          <h1
            className="font-gd text-4xl sm:text-6xl md:text-7xl leading-[0.92] text-white uppercase tracking-tight"
            style={{
              textShadow: `4px 4px 0 #000000, 0 0 26px ${c.accent}99`,
            }}
          >
            {c.title}
          </h1>

          <div
            className="h-1.5 w-28 my-4"
            style={{ backgroundColor: c.accent }}
          />

          <p className="text-sm sm:text-lg font-semibold text-white/92 max-w-2xl leading-relaxed">
            {c.subtitle}
          </p>

          {/* 3-Realm visual teaser on Chapter 3 */}
          {step === 2 && (
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 border-2 border-[#7ce8ff] bg-[#062442] text-[#b8f4ff] text-xs font-black uppercase tracking-wider">
                <Snowflake className="w-3.5 h-3.5" /> Normal
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 border-2 border-[#ff4f7a] bg-[#360618] text-[#ffb8cb] text-xs font-black uppercase tracking-wider">
                <Flame className="w-3.5 h-3.5" /> À l’envers
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 border-2 border-[#ffe478] bg-[#240a4a] text-[#fff3b0] text-xs font-black uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" /> Autre Univers
              </span>
            </div>
          )}
        </div>

        {/* Manga progress segments */}
        <div className="mt-6 flex items-center gap-2 skew-x-3">
          {CHAPTERS.map((ch, idx) => (
            <div
              key={ch.title}
              className="h-1.5 flex-1 bg-white/20 overflow-hidden"
            >
              <div
                className="h-full transition-all duration-300"
                style={{
                  width: idx <= step ? '100%' : '0%',
                  backgroundColor: idx === step ? c.accent : '#ffffff',
                }}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Skip button */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onComplete();
        }}
        className="fixed bottom-5 right-5 z-20 flex items-center gap-1.5 px-4 py-2 border-2 border-white bg-black/85 text-white font-gd-sub font-black text-xs uppercase tracking-widest hover:bg-white hover:text-black transition-colors"
      >
        Passer
        <ChevronRight className="w-4 h-4" />
      </button>

      {/* Crisp impact flash frame */}
      {flash && (
        <div
          className="fixed inset-0 z-30 pointer-events-none"
          style={{ backgroundColor: '#ffffff', opacity: 0.72 }}
        />
      )}

      <style>{`
        @keyframes wwMangaPop {
          0% { transform: scale(1.14) skewX(-6deg) translateY(18px); opacity: 0; }
          100% { transform: scale(1) skewX(-3deg) translateY(0); opacity: 1; }
        }
      `}</style>
    </div>
  );
}
