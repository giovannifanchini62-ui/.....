import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Keyboard,
  LayoutGrid,
  RotateCcw,
  Sliders,
  Smartphone,
} from './Icons';
import {
  DEFAULT_KEYBINDINGS,
  DEFAULT_MENU_LAYOUT,
  DEFAULT_PHYSICS_CONFIG,
  DEFAULT_TOUCH_CONFIG,
  formatKeyCode,
} from '../game/admin';
import type {
  AdminConfig,
  AdminKeyBindings,
  AdminMenuLayout,
  AdminPhysicsConfig,
  AdminTouchConfig,
  MenuButtonConfig,
} from '../game/types';

interface ControlsMenuPanelProps {
  adminConfig: AdminConfig;
  onUpdateConfig: (next: AdminConfig) => void;
  onNotice: (msg: string) => void;
}

const KEY_ROWS: { key: keyof AdminKeyBindings; label: string; group: string }[] = [
  { key: 'jump', label: 'Sauter / Voler / Vague', group: 'Jeu' },
  { key: 'restart', label: 'Recommencer', group: 'Jeu' },
  { key: 'checkpoint', label: 'Poser un repère (Entraînement)', group: 'Jeu' },
  { key: 'pause', label: 'Pause', group: 'Jeu' },
  { key: 'pianoLane0', label: 'Piano Tiles — Piste 1', group: 'Boss Piano Tiles' },
  { key: 'pianoLane1', label: 'Piano Tiles — Piste 2', group: 'Boss Piano Tiles' },
  { key: 'pianoLane2', label: 'Piano Tiles — Piste 3', group: 'Boss Piano Tiles' },
  { key: 'pianoLane3', label: 'Piano Tiles — Piste 4', group: 'Boss Piano Tiles' },
  { key: 'bossUp', label: 'Boss Ange — Haut', group: 'Boss Ange / Démon' },
  { key: 'bossDown', label: 'Boss Ange — Bas', group: 'Boss Ange / Démon' },
  { key: 'bossLeft', label: 'Boss — Gauche', group: 'Boss Ange / Démon' },
  { key: 'bossRight', label: 'Boss — Droite', group: 'Boss Ange / Démon' },
];

export function ControlsMenuPanel({
  adminConfig,
  onUpdateConfig,
  onNotice,
}: ControlsMenuPanelProps) {
  const [section, setSection] = useState<'keys' | 'touch' | 'menu' | 'physics'>('keys');
  const [capturing, setCapturing] = useState<keyof AdminKeyBindings | null>(null);

  useEffect(() => {
    if (!capturing) return;
    const onKey = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.code === 'Escape' && capturing !== 'pause') {
        setCapturing(null);
        return;
      }
      onUpdateConfig({
        ...adminConfig,
        keybindings: {
          ...adminConfig.keybindings,
          [capturing]: e.code,
        },
      });
      onNotice(`Touche « ${formatKeyCode(e.code)} » assignée !`);
      setCapturing(null);
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [adminConfig, capturing, onNotice, onUpdateConfig]);

  const patchTouch = (patch: Partial<AdminTouchConfig>) => {
    onUpdateConfig({
      ...adminConfig,
      touch: { ...adminConfig.touch, ...patch },
    });
  };

  const patchMenu = (patch: Partial<AdminMenuLayout>) => {
    onUpdateConfig({
      ...adminConfig,
      menuLayout: { ...adminConfig.menuLayout, ...patch },
    });
  };

  const patchPhysics = (patch: Partial<AdminPhysicsConfig>) => {
    onUpdateConfig({
      ...adminConfig,
      physics: { ...adminConfig.physics, ...patch },
    });
  };

  const applyPreset = (preset: 'azerty' | 'qwerty' | 'arrows') => {
    if (preset === 'azerty') {
      onUpdateConfig({
        ...adminConfig,
        keybindings: { ...DEFAULT_KEYBINDINGS, pianoLane0: 'KeyQ', pianoLane1: 'KeyS', pianoLane2: 'KeyD', pianoLane3: 'KeyF' },
        touch: { ...adminConfig.touch, pianoLaneLabels: ['Q', 'S', 'D', 'F'] },
      });
      onNotice('Préréglage AZERTY appliqué !');
    } else if (preset === 'qwerty') {
      onUpdateConfig({
        ...adminConfig,
        keybindings: { ...DEFAULT_KEYBINDINGS, pianoLane0: 'KeyA', pianoLane1: 'KeyS', pianoLane2: 'KeyD', pianoLane3: 'KeyF' },
        touch: { ...adminConfig.touch, pianoLaneLabels: ['A', 'S', 'D', 'F'] },
      });
      onNotice('Préréglage QWERTY appliqué !');
    } else {
      onUpdateConfig({
        ...adminConfig,
        keybindings: {
          ...DEFAULT_KEYBINDINGS,
          jump: 'ArrowUp',
          pianoLane0: 'ArrowLeft',
          pianoLane1: 'ArrowDown',
          pianoLane2: 'ArrowUp',
          pianoLane3: 'ArrowRight',
        },
        touch: { ...adminConfig.touch, pianoLaneLabels: ['←', '↓', '↑', '→'] },
      });
      onNotice('Préréglage Flèches appliqué !');
    }
  };

  const updateButtonList = (
    listKey: 'topButtons' | 'trioButtons' | 'bottomButtons',
    index: number,
    patch: Partial<MenuButtonConfig>
  ) => {
    const next = adminConfig.menuLayout[listKey].map((item, i) =>
      i === index ? { ...item, ...patch } : item
    );
    patchMenu({ [listKey]: next });
  };

  const moveButton = (
    listKey: 'topButtons' | 'trioButtons' | 'bottomButtons',
    index: number,
    dir: -1 | 1
  ) => {
    const list = [...adminConfig.menuLayout[listKey]];
    const target = index + dir;
    if (target < 0 || target >= list.length) return;
    [list[index], list[target]] = [list[target], list[index]];
    patchMenu({ [listKey]: list });
  };

  const renderMenuEditorGroup = (
    title: string,
    listKey: 'topButtons' | 'trioButtons' | 'bottomButtons'
  ) => (
    <div className="p-3 rounded-xl bg-white/[0.04] border border-white/10 space-y-2">
      <h4 className="font-bold text-[#ffd84a] text-xs">{title}</h4>
      <div className="space-y-1.5">
        {adminConfig.menuLayout[listKey].map((btn, idx) => (
          <div
            key={btn.id}
            className="flex items-center gap-2 p-1.5 rounded-lg bg-black/35 border border-white/10"
          >
            <button
              type="button"
              onClick={() => updateButtonList(listKey, idx, { visible: !btn.visible })}
              className={`p-1.5 rounded-md ${
                btn.visible ? 'bg-emerald-500/25 text-emerald-200' : 'bg-white/10 text-white/40'
              }`}
              title={btn.visible ? 'Masquer ce bouton' : 'Afficher ce bouton'}
            >
              {btn.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            </button>
            <span className="text-[10px] uppercase tracking-wider text-white/45 w-20 truncate">
              {btn.id}
            </span>
            <input
              value={btn.label}
              onChange={(e) => updateButtonList(listKey, idx, { label: e.target.value })}
              placeholder="Libellé…"
              className="flex-1 min-w-0 px-2 py-1 rounded bg-black/45 border border-white/15 text-white text-xs"
            />
            <button
              type="button"
              onClick={() => moveButton(listKey, idx, -1)}
              disabled={idx === 0}
              className="p-1 rounded bg-white/10 hover:bg-white/20 disabled:opacity-30"
              aria-label="Monter"
            >
              <ArrowUp className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={() => moveButton(listKey, idx, 1)}
              disabled={idx === adminConfig.menuLayout[listKey].length - 1}
              className="p-1 rounded bg-white/10 hover:bg-white/20 disabled:opacity-30"
              aria-label="Descendre"
            >
              <ArrowDown className="w-3 h-3" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="space-y-4 text-xs">
      {/* Sub-navigation */}
      <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-black/35">
        {[
          { id: 'keys', label: 'Clavier', icon: Keyboard },
          { id: 'touch', label: 'Tactile & HUD', icon: Smartphone },
          { id: 'menu', label: 'Composition du Menu', icon: LayoutGrid },
          { id: 'physics', label: 'Physique & Boss', icon: Sliders },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSection(item.id as 'keys' | 'touch' | 'menu' | 'physics')}
              className={`flex-1 min-w-[110px] flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg font-bold transition-colors ${
                section === item.id ? 'bg-[#ffd84a] text-[#110829]' : 'text-[#cbbce8] hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* KEYBOARD REMAP */}
      {section === 'keys' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-white/[0.04] border border-white/10">
            <span className="text-[#cbbce8]">
              Clique sur une touche puis appuie sur la nouvelle touche souhaitée.
            </span>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => applyPreset('azerty')}
                className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 font-bold"
              >
                AZERTY
              </button>
              <button
                type="button"
                onClick={() => applyPreset('qwerty')}
                className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 font-bold"
              >
                QWERTY
              </button>
              <button
                type="button"
                onClick={() => applyPreset('arrows')}
                className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 font-bold"
              >
                Flèches
              </button>
              <button
                type="button"
                onClick={() => {
                  onUpdateConfig({ ...adminConfig, keybindings: { ...DEFAULT_KEYBINDINGS } });
                  onNotice('Touches remises par défaut.');
                }}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20"
              >
                <RotateCcw className="w-3 h-3" /> Reset
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {KEY_ROWS.map((row) => {
              const isCap = capturing === row.key;
              return (
                <div
                  key={row.key}
                  className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10"
                >
                  <div>
                    <div className="font-semibold text-white">{row.label}</div>
                    <div className="text-[10px] text-white/45">{row.group}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCapturing(isCap ? null : row.key)}
                    className={`px-3 py-1.5 rounded-lg font-mono-nums font-bold min-w-[76px] border transition-colors ${
                      isCap
                        ? 'bg-[#ffd84a] text-[#110829] border-white animate-pulse'
                        : 'bg-black/45 border-white/20 text-[#52f0ff] hover:border-[#ffd84a]'
                    }`}
                  >
                    {isCap ? 'Appuie…' : formatKeyCode(adminConfig.keybindings[row.key])}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TOUCH & HUD */}
      {section === 'touch' && (
        <div className="space-y-3">
          <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-[#ffd84a]">Contrôles Tactiles & Bouton de Saut</h4>
              <button
                type="button"
                onClick={() => {
                  onUpdateConfig({
                    ...adminConfig,
                    touch: { ...DEFAULT_TOUCH_CONFIG, pianoLaneLabels: [...DEFAULT_TOUCH_CONFIG.pianoLaneLabels] as [string, string, string, string] },
                  });
                  onNotice('Tactile et HUD réinitialisés.');
                }}
                className="flex items-center gap-1 px-2 py-1 rounded bg-white/10 hover:bg-white/20 text-[10px]"
              >
                <RotateCcw className="w-3 h-3" /> Reset
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block">
                <span className="text-[#cbbce8]">Mode tactile</span>
                <select
                  value={adminConfig.touch.touchMode}
                  onChange={(e) => patchTouch({ touchMode: e.target.value as 'screen' | 'button' })}
                  className="mt-1 w-full px-2.5 py-2 rounded-lg bg-black/45 border border-white/15 text-white"
                >
                  <option value="screen" className="bg-[#110a2d]">Écran entier (tap partout)</option>
                  <option value="button" className="bg-[#110a2d]">Bouton dédié uniquement</option>
                </select>
              </label>

              <label className="flex items-center justify-between px-3 py-2 rounded-lg bg-black/35 border border-white/10 cursor-pointer self-end">
                <span className="text-[#cbbce8]">Afficher bouton Saut à l’écran</span>
                <input
                  type="checkbox"
                  checked={adminConfig.touch.showJumpButton}
                  onChange={(e) => patchTouch({ showJumpButton: e.target.checked })}
                  className="accent-[#ffd84a] w-4 h-4"
                />
              </label>

              <label className="block">
                <span className="text-[#cbbce8]">Position du bouton</span>
                <select
                  value={adminConfig.touch.jumpButtonSide}
                  onChange={(e) =>
                    patchTouch({ jumpButtonSide: e.target.value as 'left' | 'center' | 'right' })
                  }
                  className="mt-1 w-full px-2.5 py-2 rounded-lg bg-black/45 border border-white/15 text-white"
                >
                  <option value="left" className="bg-[#110a2d]">Bas Gauche</option>
                  <option value="center" className="bg-[#110a2d]">Bas Centre</option>
                  <option value="right" className="bg-[#110a2d]">Bas Droite</option>
                </select>
              </label>

              <label className="block">
                <span className="text-[#cbbce8]">Taille du bouton</span>
                <select
                  value={adminConfig.touch.jumpButtonSize}
                  onChange={(e) =>
                    patchTouch({ jumpButtonSize: e.target.value as 'sm' | 'md' | 'lg' })
                  }
                  className="mt-1 w-full px-2.5 py-2 rounded-lg bg-black/45 border border-white/15 text-white"
                >
                  <option value="sm" className="bg-[#110a2d]">Petit</option>
                  <option value="md" className="bg-[#110a2d]">Moyen</option>
                  <option value="lg" className="bg-[#110a2d]">Grand</option>
                </select>
              </label>

              <label className="block sm:col-span-2">
                <span className="text-[#cbbce8]">Texte du bouton Saut</span>
                <input
                  value={adminConfig.touch.jumpButtonLabel}
                  onChange={(e) => patchTouch({ jumpButtonLabel: e.target.value })}
                  className="mt-1 w-full px-3 py-1.5 rounded-lg bg-black/45 border border-white/15 text-white"
                />
              </label>
            </div>

            <div>
              <span className="text-[#cbbce8] block mb-1.5">Labels des 4 pistes Piano Tiles</span>
              <div className="grid grid-cols-4 gap-2">
                {[0, 1, 2, 3].map((idx) => (
                  <input
                    key={idx}
                    value={adminConfig.touch.pianoLaneLabels[idx]}
                    onChange={(e) => {
                      const next = [...adminConfig.touch.pianoLaneLabels] as [string, string, string, string];
                      next[idx] = e.target.value;
                      patchTouch({ pianoLaneLabels: next });
                    }}
                    className="px-2 py-1.5 text-center rounded-lg bg-black/45 border border-white/15 text-white font-bold"
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10 space-y-2.5">
            <h4 className="font-bold text-[#ffd84a]">Éléments visibles du HUD en jeu</h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(
                [
                  ['showProgressBar', 'Barre prog.'],
                  ['showLevelTitle', 'Titre niveau'],
                  ['showAttemptCounter', 'Nb essais'],
                  ['showCoinsHud', 'Pièces'],
                  ['showMuteBtn', 'Bouton Son'],
                  ['showRestartBtn', 'Bouton Restart'],
                  ['showPauseBtn', 'Bouton Pause'],
                  ['showControlsHint', 'Astuce touches'],
                ] as const
              ).map(([key, label]) => (
                <label
                  key={key}
                  className="flex items-center gap-2 px-2.5 py-2 rounded-lg bg-black/35 border border-white/10 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={adminConfig.touch[key]}
                    onChange={(e) => patchTouch({ [key]: e.target.checked })}
                    className="accent-[#ffd84a]"
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
            <label className="block">
              <span className="text-[#cbbce8]">Texte d’astuce personnalisé (laisser vide = auto)</span>
              <input
                value={adminConfig.touch.customHintText}
                onChange={(e) => patchTouch({ customHintText: e.target.value })}
                placeholder="Ex : Tape sur le rythme du piano !"
                className="mt-1 w-full px-3 py-1.5 rounded-lg bg-black/45 border border-white/15 text-white"
              />
            </label>
          </div>
        </div>
      )}

      {/* MENU COMPOSITION */}
      {section === 'menu' && (
        <div className="space-y-3">
          <div className="p-3 rounded-xl bg-white/[0.04] border border-white/10 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-bold text-[#ffd84a]">Éléments visuels du menu</h4>
              <button
                type="button"
                onClick={() => {
                  onUpdateConfig({ ...adminConfig, menuLayout: structuredClone(DEFAULT_MENU_LAYOUT) });
                  onNotice('Composition du menu remise par défaut.');
                }}
                className="flex items-center gap-1 px-2 py-1 rounded bg-white/10 hover:bg-white/20 text-[10px]"
              >
                <RotateCcw className="w-3 h-3" /> Reset menu
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(
                [
                  ['showLogo', 'Logo'],
                  ['showClef', 'Clé de sol'],
                  ['showNotes', 'Notes déco'],
                  ['showSubtitle', 'Sous-titre'],
                ] as const
              ).map(([key, label]) => (
                <label
                  key={key}
                  className="flex items-center gap-2 px-2.5 py-2 rounded-lg bg-black/35 border border-white/10 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={adminConfig.menuLayout[key]}
                    onChange={(e) => patchMenu({ [key]: e.target.checked })}
                    className="accent-[#ffd84a]"
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
            <label className="block">
              <div className="flex justify-between">
                <span className="text-[#cbbce8]">Échelle des boutons du menu</span>
                <span className="font-mono-nums text-[#ffd84a]">
                  ×{adminConfig.menuLayout.buttonScale.toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                min={0.75}
                max={1.25}
                step={0.05}
                value={adminConfig.menuLayout.buttonScale}
                onChange={(e) => patchMenu({ buttonScale: Number(e.target.value) })}
                className="mt-1.5 w-full accent-[#ffd84a]"
              />
            </label>
          </div>

          {renderMenuEditorGroup('Barre du haut (droite)', 'topButtons')}
          {renderMenuEditorGroup('Trio central (gros boutons)', 'trioButtons')}
          {renderMenuEditorGroup('Barre du bas (cercles)', 'bottomButtons')}
        </div>
      )}

      {/* PHYSICS & BOSS */}
      {section === 'physics' && (
        <div className="p-4 rounded-xl bg-white/[0.04] border border-white/10 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-[#ffd84a]">Réglages Physique & Gameplay avancés</h4>
            <button
              type="button"
              onClick={() => {
                onUpdateConfig({ ...adminConfig, physics: { ...DEFAULT_PHYSICS_CONFIG } });
                onNotice('Physique remise par défaut.');
              }}
              className="flex items-center gap-1 px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-[10px]"
            >
              <RotateCcw className="w-3 h-3" /> Reset
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(
              [
                ['cubeGravityMult', 'Gravité Cube', 0.6, 1.5, 0.05, '×'],
                ['cubeJumpMult', 'Puissance saut Cube', 0.75, 1.4, 0.05, '×'],
                ['shipGravityMult', 'Gravité Vaisseau', 0.5, 1.6, 0.05, '×'],
                ['shipThrustMult', 'Poussée Vaisseau', 0.65, 1.5, 0.05, '×'],
                ['waveSlopeMult', 'Pente Vague (Wave)', 0.6, 1.5, 0.05, '×'],
                ['hitboxForgiveness', 'Taille Hitbox (0.7 = facile)', 0.6, 1.3, 0.05, '×'],
                ['coyoteTimeSec', 'Coyote Time (marge bord)', 0.02, 0.16, 0.01, 's'],
                ['jumpBufferSec', 'Buffer de saut', 0.03, 0.25, 0.01, 's'],
              ] as const
            ).map(([field, label, min, max, step, unit]) => (
              <label key={field} className="block p-2.5 rounded-lg bg-black/30 border border-white/10">
                <div className="flex justify-between mb-1">
                  <span className="text-[#cbbce8]">{label}</span>
                  <span className="font-mono-nums text-[#ffd84a]">
                    {adminConfig.physics[field].toFixed(2)}{unit}
                  </span>
                </div>
                <input
                  type="range"
                  min={min}
                  max={max}
                  step={step}
                  value={adminConfig.physics[field]}
                  onChange={(e) => patchPhysics({ [field]: Number(e.target.value) })}
                  className="w-full accent-[#ffd84a]"
                />
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
