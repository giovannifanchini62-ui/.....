import type { ReactNode } from 'react';

/**
 * Faceted violet-crystal stepped cross-shaped Geometry Dash main menu button
 * with golden corner highlights and optional orbiting golden rings (PLAY button).
 */
export function GDCrossButton({
  size = 'md',
  label,
  orbitRings = false,
  onClick,
  children,
}: {
  size?: 'md' | 'lg';
  label: string;
  orbitRings?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  const boxCls =
    size === 'lg'
      ? 'gd-cross-box-lg w-[126px] h-[126px] sm:w-[186px] sm:h-[186px]'
      : 'gd-cross-box-md w-[90px] h-[90px] sm:w-[132px] sm:h-[132px]';
  return (
    <button
      onClick={onClick}
      aria-label={label}
      className="gd-cross-btn relative flex flex-col items-center justify-center focus:outline-none shrink-0"
    >
      <div className={`relative ${boxCls}`}>
        {/* Glowing tilted golden orbital rings behind PLAY button */}
        {orbitRings && (
          <svg
            viewBox="0 0 240 240"
            className="pointer-events-none absolute -inset-[22%] w-[144%] h-[144%] overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="gdOrbitGoldA" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#fff4a8" stopOpacity="0.95" />
                <stop offset="50%" stopColor="#ffbe28" stopOpacity="0.82" />
                <stop offset="100%" stopColor="#ffde78" stopOpacity="0.25" />
              </linearGradient>
              <linearGradient id="gdOrbitGoldB" x1="1" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ffe899" stopOpacity="0.85" />
                <stop offset="60%" stopColor="#a85cff" stopOpacity="0.6" />
                <stop offset="100%" stopColor="#ffd34a" stopOpacity="0.95" />
              </linearGradient>
            </defs>
            <g className="gd-orbit-slow" style={{ transformOrigin: '120px 120px' }}>
              <ellipse
                cx="120"
                cy="120"
                rx="106"
                ry="44"
                transform="rotate(-24 120 120)"
                fill="none"
                stroke="url(#gdOrbitGoldA)"
                strokeWidth="3.2"
                style={{ filter: 'drop-shadow(0 0 8px rgba(255,212,72,0.9))' }}
              />
              <circle cx="215" cy="82" r="4.5" fill="#fff6bd" style={{ filter: 'drop-shadow(0 0 8px #ffd84a)' }} />
            </g>
            <g className="gd-orbit-reverse" style={{ transformOrigin: '120px 120px' }}>
              <ellipse
                cx="120"
                cy="120"
                rx="102"
                ry="38"
                transform="rotate(28 120 120)"
                fill="none"
                stroke="url(#gdOrbitGoldB)"
                strokeWidth="2.4"
                style={{ filter: 'drop-shadow(0 0 7px rgba(255,204,76,0.75))' }}
              />
              <circle cx="32" cy="76" r="3.5" fill="#ffe785" style={{ filter: 'drop-shadow(0 0 7px #ffd84a)' }} />
            </g>
          </svg>
        )}

        <svg
          viewBox="0 0 140 140"
          className="relative z-10 w-full h-full drop-shadow-[0_0_24px_rgba(164,88,255,0.72)]"
        >
          <defs>
            <linearGradient id={`gdCrossOuter-${size}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f3d8ff" />
              <stop offset="28%" stopColor="#b568ff" />
              <stop offset="68%" stopColor="#ffd76a" />
              <stop offset="100%" stopColor="#c478ff" />
            </linearGradient>
            <linearGradient id={`gdCrossBody-${size}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#b54cff" />
              <stop offset="32%" stopColor="#7524ee" />
              <stop offset="72%" stopColor="#4210b3" />
              <stop offset="100%" stopColor="#21086e" />
            </linearGradient>
            <linearGradient id={`gdCrossFacet-${size}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f7dfff" stopOpacity="0.45" />
              <stop offset="50%" stopColor="#8d46ff" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#220863" stopOpacity="0.45" />
            </linearGradient>
            <linearGradient id={`gdCrossGlow-${size}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.88" />
              <stop offset="55%" stopColor="#d79eff" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#7b46ff" stopOpacity="0.05" />
            </linearGradient>
          </defs>

          {/* Outer luminous lavender-gold crystalline rim */}
          <path
            d="M42 6 H98 V18 H118 V38 H132 V102 H118 V122 H98 V134 H42 V122 H22 V102 H8 V38 H22 V18 H42 Z"
            fill="none"
            stroke={`url(#gdCrossOuter-${size})`}
            strokeWidth="4.6"
            strokeLinejoin="miter"
          />

          {/* Thick dark violet silhouette border */}
          <path
            d="M44 9 H96 V21 H115 V40 H129 V100 H115 V119 H96 V131 H44 V119 H25 V100 H11 V40 H25 V21 H44 Z"
            fill="#0a031d"
          />

          {/* Main beveled glossy royal-violet crystal cross fill */}
          <path
            d="M47 13 H93 V25 H111 V43 H125 V97 H111 V115 H93 V127 H47 V115 H29 V97 H15 V43 H29 V25 H47 Z"
            fill={`url(#gdCrossBody-${size})`}
            stroke="#e4c2ff"
            strokeWidth="2.2"
            strokeLinejoin="miter"
          />

          {/* Crystalline geometric facet planes */}
          <polygon points="47,13 93,13 70,56" fill="rgba(235,195,255,0.22)" />
          <polygon points="15,43 42,43 70,70 15,97" fill={`url(#gdCrossFacet-${size})`} />
          <polygon points="125,43 98,43 70,70 125,97" fill={`url(#gdCrossFacet-${size})`} />
          <polygon points="47,127 93,127 70,84" fill="rgba(16,4,52,0.48)" />

          {/* Crisp tiled square inner crystal grid */}
          <g fill="rgba(20, 6, 66, 0.28)" stroke="rgba(220, 178, 255, 0.34)" strokeWidth="1.3">
            <rect x="33" y="29" width="24" height="24" rx="2" />
            <rect x="58" y="29" width="24" height="24" rx="2" />
            <rect x="83" y="29" width="24" height="24" rx="2" />
            <rect x="33" y="54" width="24" height="32" rx="2" />
            <rect x="58" y="54" width="24" height="32" rx="2" />
            <rect x="83" y="54" width="24" height="32" rx="2" />
            <rect x="33" y="87" width="24" height="24" rx="2" />
            <rect x="58" y="87" width="24" height="24" rx="2" />
            <rect x="83" y="87" width="24" height="24" rx="2" />
          </g>

          {/* Left/Right wing stepped highlights */}
          <rect x="19" y="47" width="11" height="46" rx="2" fill="rgba(195, 118, 255, 0.36)" stroke="rgba(244,218,255,0.52)" strokeWidth="1.1" />
          <rect x="110" y="47" width="11" height="46" rx="2" fill="rgba(195, 118, 255, 0.36)" stroke="rgba(244,218,255,0.52)" strokeWidth="1.1" />

          {/* Top glossy bevel strip */}
          <rect x="50" y="16" width="40" height="9" rx="3" fill={`url(#gdCrossGlow-${size})`} />

          {/* Small golden facet glint dots on corners */}
          <circle cx="42" cy="6" r="2.2" fill="#ffe78c" />
          <circle cx="98" cy="6" r="2.2" fill="#ffe78c" />
          <circle cx="132" cy="38" r="2.1" fill="#ffe78c" />
          <circle cx="8" cy="102" r="2.1" fill="#ffe78c" />
        </svg>

        {/* Center icon graphic */}
        <div
          className={`pointer-events-none absolute inset-0 z-20 flex items-center justify-center ${
            size === 'lg'
              ? 'gd-cross-icon-lg -translate-y-2 scale-[0.76] sm:scale-[1.08]'
              : 'gd-cross-icon-md -translate-y-1.5 scale-[0.72] sm:scale-[1.0]'
          }`}
        >
          {children}
        </div>
      </div>

      {/* Outlined uppercase label tucked tightly along bottom edge */}
      <span
        className={`gd-stroke-label pointer-events-none relative z-20 leading-none font-gd ${
          size === 'lg'
            ? 'gd-cross-label-lg text-xl sm:text-[28px] -mt-6 sm:-mt-9 tracking-wider'
            : 'gd-cross-label-md text-[11px] sm:text-[19px] -mt-4 sm:-mt-6 tracking-wide'
        }`}
      >
        {label}
      </span>
    </button>
  );
}

/**
 * Glossy circular gold-rimmed royal-purple Geometry Dash button matching the
 * screenshot's SETTINGS / STATS / TROPHÉES / NIVEAUX / PLUS row with golden sparkles.
 */
export function GDCircleButton({
  label,
  onClick,
  size = 64,
  sparkle = true,
  children,
}: {
  label?: string;
  onClick: () => void;
  size?: number;
  sparkle?: boolean;
  children: ReactNode;
}) {
  const responsiveSize =
    size <= 54
      ? 'gd-circle-box-sm w-[46px] h-[46px] sm:w-[56px] sm:h-[56px]'
      : 'gd-circle-box-md w-[52px] h-[52px] sm:w-[70px] sm:h-[70px]';
  return (
    <button
      onClick={onClick}
      aria-label={label ?? 'Bouton'}
      className="gd-circle-btn flex flex-col items-center gap-0.5 sm:gap-1 focus:outline-none shrink-0"
    >
      <div
        className={`relative flex items-center justify-center rounded-full p-[3px] shadow-[0_0_20px_rgba(255,204,68,0.42),0_0_26px_rgba(148,68,255,0.68),0_6px_18px_rgba(20,6,60,0.85)] ${responsiveSize}`}
        style={{
          background: 'linear-gradient(160deg, #fff1a8 0%, #f5b92a 38%, #9e6000 72%, #ffe070 100%)',
        }}
      >
        <div
          className="relative w-full h-full flex items-center justify-center rounded-full border-[2.5px] border-[#0b0420]"
          style={{
            background: 'radial-gradient(circle at 50% 22%, #c95eff 0%, #6f22ea 52%, #240a70 100%)',
          }}
        >
          <div
            className="absolute inset-[2px] rounded-full border border-[#edd5ff]/60 pointer-events-none"
            style={{
              background:
                'linear-gradient(180deg, rgba(255,255,255,0.34) 0%, rgba(255,255,255,0.04) 44%, rgba(0,0,0,0.22) 100%)',
            }}
          />
          <div className="gd-circle-glyph relative z-10 scale-[0.82] sm:scale-100">{children}</div>
        </div>
      </div>
      {label && (
        <span className="gd-circle-label gd-stroke-label text-[8.5px] sm:text-[12px] whitespace-nowrap font-gd-sub">
          {label}
        </span>
      )}
      {label && sparkle && (
        <GDGoldSparkle className="w-2.5 h-2.5 sm:w-3 sm:h-3 -mt-0.5 text-[#ffe170] opacity-90" />
      )}
    </button>
  );
}

/**
 * Tiny glowing 4-point golden diamond sparkle star.
 */
export function GDGoldSparkle({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="currentColor"
      aria-hidden="true"
      style={{ filter: 'drop-shadow(0 0 6px rgba(255, 212, 74, 0.9))' }}
    >
      <path d="M12 1 L14.8 9.2 L23 12 L14.8 14.8 L12 23 L9.2 14.8 L1 12 L9.2 9.2 Z" />
    </svg>
  );
}

/**
 * Glowing golden royal crown badge centered above "THE SONATE OF".
 */
export function GDCrownBadge({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 88 52"
      className={className}
      fill="none"
      aria-hidden="true"
      style={{ filter: 'drop-shadow(0 0 12px rgba(255, 206, 68, 0.85))' }}
    >
      <defs>
        <linearGradient id="gdCrownGold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff7b5" />
          <stop offset="45%" stopColor="#ffcb2e" />
          <stop offset="100%" stopColor="#c47400" />
        </linearGradient>
      </defs>
      <path
        d="M12 40 L6 14 L26 26 L44 6 L62 26 L82 14 L76 40 Z"
        fill="url(#gdCrownGold)"
        stroke="#0c041e"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <rect x="12" y="40" width="64" height="7" rx="3" fill="url(#gdCrownGold)" stroke="#0c041e" strokeWidth="3" />
      <circle cx="44" cy="6" r="3.5" fill="#fff9c4" />
      <circle cx="6" cy="14" r="3" fill="#ffe785" />
      <circle cx="82" cy="14" r="3" fill="#ffe785" />
      <circle cx="44" cy="29" r="3.2" fill="#fff3aa" opacity="0.85" />
    </svg>
  );
}

/**
 * Tall luminous warm-gold Treble Clef matching the screenshot's left edge.
 */
export function GDTrebleClef({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 92 162" className={className} fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="clefGradGold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff7bd" />
          <stop offset="42%" stopColor="#ffd142" />
          <stop offset="78%" stopColor="#ff9f1c" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
      </defs>
      <path
        d="M52 146 C48 156 34 156 32 144 C30 134 42 128 50 134 M49 148 L47 22 C47 8 66 6 66 28 C66 50 20 68 20 98 C20 122 50 130 66 114 C78 102 74 74 52 72 C36 70 30 86 38 96 C44 102 54 100 57 92"
        stroke="#0a031d"
        strokeWidth="15"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.72"
      />
      <path
        d="M52 146 C48 156 34 156 32 144 C30 134 42 128 50 134 M49 148 L47 22 C47 8 66 6 66 28 C66 50 20 68 20 98 C20 122 50 130 66 114 C78 102 74 74 52 72 C36 70 30 86 38 96 C44 102 54 100 57 92"
        stroke="url(#clefGradGold)"
        strokeWidth="8.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ filter: 'drop-shadow(0 0 14px rgba(255, 206, 68, 0.95))' }}
      />
      <path
        d="M48 140 L47 26 C47 16 61 13 62 28 C62 46 25 65 24 96"
        stroke="#ffffff"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.7"
      />
    </svg>
  );
}
