import { useEffect, useState } from 'react';
import { Coins, Music2, ShieldAlert, Sparkles, Swords, X } from './Icons';
import { audioEngine } from '../game/audio';

interface TutorialModalProps {
  onClose: () => void;
}

type TutTab = 'controls' | 'traps' | 'coins' | 'boss';

const LANE_KEYS = ['Q / A', 'S', 'D', 'F'];
const LANE_COLORS = [
  'from-[#38bdf8] to-[#0284c7] border-[#7dd3fc]',
  'from-[#f472b6] to-[#db2777] border-[#fbcfe8]',
  'from-[#facc15] to-[#ca8a04] border-[#fef08a]',
  'from-[#a78bfa] to-[#7c3aed] border-[#ddd6fe]',
];

export function TutorialModal({ onClose }: TutorialModalProps) {
  const [tab, setTab] = useState<TutTab>('controls');
  const [jumping, setJumping] = useState(false);
  const [activeLane, setActiveLane] = useState<number | null>(null);
  const [testHits, setTestHits] = useState(0);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.code === 'Space' && tab === 'controls') {
        e.preventDefault();
        triggerPracticeJump();
      } else if (tab === 'boss') {
        const k = e.key.toLowerCase();
        const lane = k === 'q' || k === 'a' || k === '1' ? 0 : k === 's' || k === '2' ? 1 : k === 'd' || k === '3' ? 2 : k === 'f' || k === '4' ? 3 : -1;
        if (lane >= 0) {
          e.preventDefault();
          triggerLane(lane);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, tab]);

  const triggerPracticeJump = () => {
    if (jumping) return;
    audioEngine.playJumpSfx();
    setJumping(true);
    window.setTimeout(() => setJumping(false), 460);
  };

  const triggerLane = (lane: number) => {
    audioEngine.playClickSfx();
    setActiveLane(lane);
    setTestHits((h) => h + 1);
    window.setTimeout(() => setActiveLane((cur) => (cur === lane ? null : cur)), 180);
  };

  const tabs: { id: TutTab; label: string; icon: typeof Music2 }[] = [
    { id: 'controls', label: 'Contrôles', icon: Music2 },
    { id: 'traps', label: 'Pièges', icon: ShieldAlert },
    { id: 'coins', label: '3 Pièces', icon: Coins },
    { id: 'boss', label: 'Boss', icon: Swords },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#8e6bff]/70 bg-gradient-to-b from-[#170f38] via-[#0e0924] to-[#080514] shadow-[0_20px_70px_rgba(92,52,255,0.45)] text-[#f5ecff]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/15">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#ffd84a] to-[#ff8c24] flex items-center justify-center shadow-[0_0_20px_rgba(255,216,74,0.4)]">
              <Sparkles className="w-5 h-5 text-[#170f38]" />
            </div>
            <div>
              <h2 className="font-gd-sub font-black text-lg sm:text-xl tracking-wide uppercase text-[#ffd84a]">
                Tutoriel — Guide du Virtuose
              </h2>
              <p className="text-xs text-[#c7b8f5]">
                Apprends à sauter en rythme, esquiver les pièges et vaincre chaque boss
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Fermer le tutoriel"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab bar */}
        <div className="grid grid-cols-4 gap-1.5 px-4 pt-3">
          {tabs.map(({ id, label, icon: Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                onClick={() => {
                  audioEngine.playClickSfx();
                  setTab(id);
                }}
                className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl border text-xs sm:text-sm font-gd-sub font-bold uppercase transition-all ${
                  active
                    ? 'bg-gradient-to-b from-[#6e3aff] to-[#411ca8] border-[#ffd84a] text-[#fff6c2] shadow-[0_0_14px_rgba(142,107,255,0.5)]'
                    : 'bg-white/5 border-white/15 text-[#c7b8f5] hover:bg-white/10'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </div>

        {/* Content */}
        <div className="p-5 space-y-4">
          {tab === 'controls' && (
            <>
              <div className="grid sm:grid-cols-2 gap-3 text-sm">
                <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
                  <div className="font-bold text-[#ffd84a] mb-1">Mode Cube</div>
                  <p className="text-xs text-[#dfd5ff] leading-relaxed">
                    Appuie sur <span className="font-bold text-white">Espace / Clic / Écran</span> pour sauter sur chaque note forte. Maintiens pour enchaîner les sauts automatiquement.
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
                  <div className="font-bold text-[#48e5ff] mb-1">Vaisseau &amp; Vague</div>
                  <p className="text-xs text-[#dfd5ff] leading-relaxed">
                    <span className="font-bold text-white">Maintiens</span> pour monter, <span className="font-bold text-white">relâche</span> pour plonger. Suis les portails pour changer de forme ou de gravité.
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
                  <div className="font-bold text-[#f472b6] mb-1">Orbes &amp; Tremplins</div>
                  <p className="text-xs text-[#dfd5ff] leading-relaxed">
                    Clique dans les <span className="font-bold text-white">orbes jaunes/roses</span> en plein air pour rebondir, ou dans les <span className="font-bold text-white">orbes cyan</span> pour foncer tout droit.
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
                  <div className="font-bold text-[#34d399] mb-1">Mode Entraînement</div>
                  <p className="text-xs text-[#dfd5ff] leading-relaxed">
                    En jeu, appuie sur <span className="font-bold text-white">C</span> pour poser un repère (checkpoint) et t’entraîner sur les passages difficiles sans repartir de 0 %.
                  </p>
                </div>
              </div>

              {/* Interactive Mini Jump Sandbox */}
              <div className="p-4 rounded-xl bg-gradient-to-r from-[#120b2c] to-[#1f1347] border border-[#6ea8ff]/40 flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-[#48e5ff] mb-0.5">Zone d’essai</div>
                  <p className="text-xs text-[#dfd5ff]">Clique ou appuie sur <span className="font-bold text-white">Espace</span> pour tester le saut.</p>
                </div>
                <button
                  onClick={triggerPracticeJump}
                  className="relative w-36 h-20 rounded-xl bg-[#09061a] border border-white/20 overflow-hidden shrink-0 cursor-pointer"
                >
                  <div className="absolute bottom-2 inset-x-0 h-0.5 bg-[#48e5ff]/70" />
                  <div
                    className={`absolute left-1/2 -translate-x-1/2 w-8 h-8 rounded-md bg-gradient-to-br from-[#ffd84a] to-[#ff8c24] border-2 border-[#09061a] transition-all duration-300 ease-out ${
                      jumping ? 'bottom-11 rotate-180' : 'bottom-2.5 rotate-0'
                    }`}
                  />
                </button>
              </div>
            </>
          )}

          {tab === 'traps' && (
            <div className="space-y-3 text-sm">
              <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-400/40">
                <div className="font-bold text-[#ffd84a] mb-1">Zéro hasard — 100 % rythmique</div>
                <p className="text-xs text-[#f2e8c9] leading-relaxed">
                  Tous les pièges sont désormais synchronisés à la musique et à ta position. Ils réagissent exactement de la même manière à chaque tentative : tu peux apprendre le rythme à la perfection !
                </p>
              </div>
              <div className="grid sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                  <div className="font-bold text-[#fbbf24] mb-1">Télégraphe jaune</div>
                  <p className="text-[#dfd5ff]">Les grilles de pics, lasers et portails électriques brillent en <span className="text-[#fbbf24] font-bold">jaune</span> juste avant de se déclencher.</p>
                </div>
                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                  <div className="font-bold text-[#ff526d] mb-1">Lustres &amp; Marteaux</div>
                  <p className="text-[#dfd5ff]">Quand le pianiste abat son marteau ou fait tomber un lustre, une colonne lumineuse montre la zone exacte avant l’impact.</p>
                </div>
                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                  <div className="font-bold text-[#38bdf8] mb-1">Portails électriques</div>
                  <p className="text-[#dfd5ff]">Ils émettent une décharge brève puis s’ouvrent automatiquement sur le temps fort pour te laisser passer.</p>
                </div>
                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                  <div className="font-bold text-[#c084fc] mb-1">Changements de décors</div>
                  <p className="text-[#dfd5ff]">Chaque transition musicale déclenche un zoom, une inclinaison et une nouvelle ambiance lumineuse synchronisée à la mélodie.</p>
                </div>
              </div>
            </div>
          )}

          {tab === 'coins' && (
            <div className="space-y-3 text-sm">
              <div className="p-4 rounded-xl bg-gradient-to-br from-amber-500/15 to-orange-500/5 border border-[#ffd84a]/50 flex items-start gap-3">
                <div className="flex gap-1.5 mt-0.5 shrink-0">
                  {[0, 1, 2].map((i) => (
                    <span
                      key={i}
                      className="w-6 h-6 rounded-full bg-gradient-to-b from-[#fff7b2] via-[#facc15] to-[#d97706] border border-[#fef08a] shadow-[0_0_10px_rgba(253,224,71,0.75)] inline-flex items-center justify-center"
                    >
                      <span className="w-2.5 h-2.5 rotate-45 bg-[#fef9c3]" />
                    </span>
                  ))}
                </div>
                <div>
                  <div className="font-bold text-[#ffd84a] mb-1">3 Pièces d’Or par niveau</div>
                  <p className="text-xs text-[#f3e9c8] leading-relaxed">
                    Chaque morceau cache exactement trois pièces dorées. Elles sont sauvegardées automatiquement et s’affichent dans la sélection des niveaux et dans ton HUD.
                  </p>
                </div>
              </div>
              <div className="grid sm:grid-cols-3 gap-2.5 text-xs">
                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                  <div className="font-bold text-[#fde047] mb-1">Pièce 1 — Voie rythmique</div>
                  <p className="text-[#dfd5ff]">Placée en hauteur sur une séquence d’orbes ou de sauts précis. Ose prendre la trajectoire haute !</p>
                </div>
                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                  <div className="font-bold text-[#fb923c] mb-1">Pièce 2 — Passage secret</div>
                  <p className="text-[#dfd5ff]">Dissimulée derrière un chemin alternatif en vaisseau/vague ou au ras du plafond. Explore hors de la route principale.</p>
                </div>
                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                  <div className="font-bold text-[#f472b6] mb-1">Pièce 3 — Final audacieux</div>
                  <p className="text-[#dfd5ff]">Garde ton sang-froid dans la dernière partie avant le boss pour cueillir la pièce ultime.</p>
                </div>
              </div>
            </div>
          )}

          {tab === 'boss' && (
            <div className="space-y-3 text-sm">
              <div className="grid sm:grid-cols-3 gap-2.5 text-xs">
                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                  <div className="font-bold text-[#38bdf8] mb-1">Boss Piano Tiles</div>
                  <p className="text-[#dfd5ff]">Présent sur la majorité des niveaux : appuie sur <span className="font-bold text-white">Q/A, S, D, F</span> (ou touche la colonne) quand la note atteint la ligne dorée.</p>
                </div>
                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                  <div className="font-bold text-[#fbbf24] mb-1">Démon aux Ailes d’Or</div>
                  <p className="text-[#dfd5ff]">Esquive ses attaques dans la bonne direction puis assène 3 frappes pour continuer la musique vers l’outro.</p>
                </div>
                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                  <div className="font-bold text-[#f472b6] mb-1">Ange Suprême</div>
                  <p className="text-[#dfd5ff]">Boss final de <em>Winter Wind</em> : survie en 3 univers (normal, inversé et astral) au rythme exact du morceau.</p>
                </div>
              </div>

              {/* Interactive 4-lane Piano Tiles mini pad */}
              <div className="p-4 rounded-xl bg-[#09061a] border border-[#8e6bff]/50">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#ffd84a]">
                    Entraînement 4 touches (Q/A · S · D · F)
                  </span>
                  <span className="text-xs font-bold text-[#48e5ff]">Notes jouées : {testHits}</span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {LANE_KEYS.map((label, i) => (
                    <button
                      key={label}
                      onClick={() => triggerLane(i)}
                      className={`h-14 rounded-xl border font-gd-sub font-black text-sm text-white transition-all cursor-pointer bg-gradient-to-b ${LANE_COLORS[i]} ${
                        activeLane === i ? 'scale-95 brightness-150 shadow-[0_0_20px_rgba(255,255,255,0.65)]' : 'opacity-85 hover:opacity-100'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              <p className="text-[11px] text-center text-[#c7b8f5]">
                Après chaque boss vaincu, la musique continue sans coupure jusqu’à la porte finale et l’outro !
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-white/10 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-gradient-to-b from-[#ffd84a] to-[#f59e0b] text-[#170f38] font-gd-sub font-black text-sm uppercase hover:brightness-110 active:scale-95 transition-all"
          >
            C’est parti !
          </button>
        </div>
      </div>
    </div>
  );
}
