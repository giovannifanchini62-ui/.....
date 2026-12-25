import { useEffect, useRef, useState } from 'react';
import { Eye, EyeOff, Paintbrush, RotateCcw, X } from './Icons';
import type { CustomElementStyle, EditableFontFamily } from '../game/types';

export const EDITABLE_FONT_OPTIONS: Array<{ id: EditableFontFamily; label: string; css: string }> = [
  { id: 'default', label: 'Par défaut', css: '' },
  { id: 'display', label: 'GD Display', css: "'Russo One', 'Orbitron', sans-serif" },
  { id: 'cinzel', label: 'Cinzel Royal', css: "'Cinzel', Georgia, serif" },
  { id: 'serif', label: 'Serif Classique', css: "Georgia, 'Times New Roman', serif" },
  { id: 'sans', label: 'Sans Moderne', css: "system-ui, -apple-system, 'Segoe UI', sans-serif" },
  { id: 'mono', label: 'Mono Code', css: "ui-monospace, SFMono-Regular, Menlo, monospace" },
  { id: 'italic', label: 'Italique Élégant', css: "Georgia, serif" },
];

export function resolveEditableStyle(style?: CustomElementStyle): React.CSSProperties {
  if (!style) return {};
  const css: React.CSSProperties = {};
  if (style.fontFamily && style.fontFamily !== 'default') {
    const found = EDITABLE_FONT_OPTIONS.find((f) => f.id === style.fontFamily);
    if (found?.css) css.fontFamily = found.css;
    if (style.fontFamily === 'italic') css.fontStyle = 'italic';
  }
  if (style.fontSizeMult && Math.abs(style.fontSizeMult - 1) > 0.01) {
    css.fontSize = `${Math.round(style.fontSizeMult * 100)}%`;
  }
  if (style.color) css.color = style.color;
  if (style.bgColor) css.backgroundColor = style.bgColor;
  if (style.borderColor) {
    css.borderColor = style.borderColor;
    css.borderStyle = 'solid';
  }
  if (typeof style.borderRadius === 'number') css.borderRadius = `${style.borderRadius}px`;
  if (style.scale && Math.abs(style.scale - 1) > 0.01) css.transform = `scale(${style.scale})`;
  if (style.shadowGlow) {
    css.boxShadow = `0 0 22px ${style.shadowGlow}`;
    css.textShadow = `0 0 14px ${style.shadowGlow}`;
  }
  if (style.hidden) css.opacity = 0.18;
  return css;
}

interface LiveStyleEditorOverlayProps {
  active: boolean;
  elementStyles: Record<string, CustomElementStyle>;
  onToggleActive: () => void;
  onUpdateElementStyle: (id: string, next: CustomElementStyle | null) => void;
  onResetAllStyles: () => void;
}

const ELEMENT_LABELS: Record<string, string> = {
  'menu-title-top': 'Titre Haut',
  'menu-title-main': 'Titre Principal',
  'menu-subtitle': 'Sous-titre',
  'menu-logo': 'Logo Central',
  'btn-play': 'Bouton Jouer',
  'btn-icons': 'Bouton Skins',
  'btn-editor': 'Bouton Éditeur',
  'btn-tuto': 'Bouton Tuto',
  'btn-shop': 'Bouton Boutique',
  'btn-account': 'Bouton Compte',
  'btn-top_settings': 'Bouton Réglages (Haut)',
  'btn-settings': 'Bouton Réglages',
  'btn-stats': 'Bouton Stats',
  'btn-trophies': 'Bouton Trophées',
  'btn-levels': 'Bouton Niveaux',
  'btn-remix': 'Bouton Remix',
  'hud-title': 'Titre en jeu',
  'hud-percent': 'Pourcentage HUD',
};

export function LiveStyleEditorOverlay({
  active,
  elementStyles,
  onToggleActive,
  onUpdateElementStyle,
  onResetAllStyles,
}: LiveStyleEditorOverlayProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [highlightRect, setHighlightRect] = useState<DOMRect | null>(null);
  const pressTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!active) {
      setSelectedId(null);
      setHighlightRect(null);
      return;
    }

    const selectTarget = (target: EventTarget | null) => {
      if (!(target instanceof Element)) return null;
      if (target.closest('[data-live-editor-ui="true"]')) return null;
      const el = target.closest('[data-editable-id]');
      if (!el) return null;
      const id = el.getAttribute('data-editable-id');
      if (!id) return null;
      return { id, el };
    };

    const handleClick = (e: MouseEvent) => {
      const hit = selectTarget(e.target);
      if (!hit) return;
      e.preventDefault();
      e.stopPropagation();
      setSelectedId(hit.id);
      setHighlightRect(hit.el.getBoundingClientRect());
    };

    const handlePointerDown = (e: PointerEvent) => {
      const hit = selectTarget(e.target);
      if (!hit) return;
      if (pressTimerRef.current) window.clearTimeout(pressTimerRef.current);
      pressTimerRef.current = window.setTimeout(() => {
        setSelectedId(hit.id);
        setHighlightRect(hit.el.getBoundingClientRect());
      }, 400);
    };

    const clearPress = () => {
      if (pressTimerRef.current) {
        window.clearTimeout(pressTimerRef.current);
        pressTimerRef.current = null;
      }
    };

    document.addEventListener('click', handleClick, true);
    document.addEventListener('pointerdown', handlePointerDown, true);
    document.addEventListener('pointerup', clearPress, true);
    document.addEventListener('pointercancel', clearPress, true);
    return () => {
      document.removeEventListener('click', handleClick, true);
      document.removeEventListener('pointerdown', handlePointerDown, true);
      document.removeEventListener('pointerup', clearPress, true);
      document.removeEventListener('pointercancel', clearPress, true);
      clearPress();
    };
  }, [active]);

  useEffect(() => {
    if (!active || !selectedId) {
      setHighlightRect(null);
      return;
    }
    const updateRect = () => {
      const el = document.querySelector(`[data-editable-id="${selectedId}"]`);
      if (el) setHighlightRect(el.getBoundingClientRect());
    };
    updateRect();
    window.addEventListener('resize', updateRect);
    window.addEventListener('scroll', updateRect, true);
    return () => {
      window.removeEventListener('resize', updateRect);
      window.removeEventListener('scroll', updateRect, true);
    };
  }, [active, selectedId, elementStyles]);

  const current: CustomElementStyle = selectedId ? elementStyles[selectedId] ?? {} : {};
  const patch = (partial: Partial<CustomElementStyle>) => {
    if (!selectedId) return;
    onUpdateElementStyle(selectedId, { ...current, ...partial });
  };

  return (
    <div data-live-editor-ui="true">
      {/* Subtle floating Admin Edit Mode toggle button */}
      <button
        onClick={onToggleActive}
        title={active ? "Quitter le mode d'édition visuelle" : 'Modifier directement le menu (clic ou appui long)'}
        className={`fixed bottom-4 right-4 z-[70] flex items-center gap-1.5 px-3.5 py-2 rounded-full font-bold text-xs shadow-xl border-2 transition-all active:scale-95 ${
          active
            ? 'bg-[#ffd84a] text-[#110829] border-white shadow-[0_0_24px_rgba(255,216,74,0.65)]'
            : 'bg-[#1a1038]/90 text-[#ffe899] border-[#ffd84a]/70 hover:bg-[#2a1959]'
        }`}
      >
        <Paintbrush className="w-3.5 h-3.5" />
        {active ? 'Édition ON' : 'Modifier'}
      </button>

      {/* Active Edit Mode top helper banner */}
      {active && !selectedId && (
        <div className="fixed top-3 left-1/2 -translate-x-1/2 z-[69] flex items-center gap-2 px-4 py-2 rounded-full bg-[#120a2c]/92 border border-[#ffd84a]/80 text-[#fff3bf] text-xs font-semibold shadow-2xl whitespace-nowrap">
          <Paintbrush className="w-3.5 h-3.5 text-[#ffd84a]" />
          Clique ou maintiens appuyé sur un élément du menu pour le modifier
          {Object.keys(elementStyles).length > 0 && (
            <button
              onClick={onResetAllStyles}
              className="ml-2 px-2 py-0.5 rounded-full bg-white/12 hover:bg-white/25 text-[10px] text-white"
            >
              Tout réinit.
            </button>
          )}
        </div>
      )}

      {/* Dashed gold selection highlight box */}
      {active && highlightRect && (
        <div
          className="fixed z-[68] pointer-events-none rounded-xl border-2 border-dashed border-[#ffd84a] shadow-[0_0_18px_rgba(255,216,74,0.55)] transition-all duration-100"
          style={{
            left: highlightRect.left - 4,
            top: highlightRect.top - 4,
            width: highlightRect.width + 8,
            height: highlightRect.height + 8,
          }}
        />
      )}

      {/* Compact live style inspector panel */}
      {active && selectedId && (
        <div className="fixed bottom-16 right-4 z-[71] w-[295px] max-w-[calc(100vw-2rem)] max-h-[72vh] overflow-y-auto rounded-2xl bg-[#120a2c]/96 backdrop-blur-md border-2 border-[#ffd84a]/85 p-3.5 shadow-2xl text-white space-y-3">
          <div className="flex items-center justify-between gap-2 border-b border-white/12 pb-2">
            <div className="min-w-0">
              <div className="text-[10px] uppercase tracking-wider text-[#ffd84a] font-bold">Style en direct</div>
              <div className="text-sm font-bold truncate">{ELEMENT_LABELS[selectedId] ?? selectedId}</div>
            </div>
            <button
              onClick={() => setSelectedId(null)}
              className="p-1 rounded-lg bg-white/10 hover:bg-white/20 text-[#e0d4fa]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Text override */}
          <label className="block space-y-1">
            <span className="text-[11px] text-[#cbbce8] font-medium">Texte personnalisé</span>
            <input
              type="text"
              value={current.textOverride ?? ''}
              onChange={(e) => patch({ textOverride: e.target.value })}
              placeholder="(laisser vide = texte par défaut)"
              className="w-full rounded-lg bg-black/45 border border-white/15 focus:border-[#ffd84a] outline-none px-2.5 py-1.5 text-xs text-white"
            />
          </label>

          {/* Font family */}
          <label className="block space-y-1">
            <span className="text-[11px] text-[#cbbce8] font-medium">Typographie</span>
            <select
              value={current.fontFamily ?? 'default'}
              onChange={(e) => patch({ fontFamily: e.target.value as EditableFontFamily })}
              className="w-full rounded-lg bg-[#1d1142] border border-white/15 focus:border-[#ffd84a] outline-none px-2.5 py-1.5 text-xs text-white"
            >
              {EDITABLE_FONT_OPTIONS.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.label}
                </option>
              ))}
            </select>
          </label>

          {/* Colors grid */}
          <div className="grid grid-cols-2 gap-2">
            <label className="flex items-center justify-between gap-2 bg-white/6 rounded-lg px-2 py-1.5 text-[11px]">
              <span className="text-[#d7c9f2]">Texte</span>
              <input
                type="color"
                value={current.color ?? '#ffffff'}
                onChange={(e) => patch({ color: e.target.value })}
                className="w-6 h-5 bg-transparent cursor-pointer"
              />
            </label>
            <label className="flex items-center justify-between gap-2 bg-white/6 rounded-lg px-2 py-1.5 text-[11px]">
              <span className="text-[#d7c9f2]">Fond</span>
              <input
                type="color"
                value={current.bgColor ?? '#1b1140'}
                onChange={(e) => patch({ bgColor: e.target.value })}
                className="w-6 h-5 bg-transparent cursor-pointer"
              />
            </label>
            <label className="flex items-center justify-between gap-2 bg-white/6 rounded-lg px-2 py-1.5 text-[11px]">
              <span className="text-[#d7c9f2]">Bordure</span>
              <input
                type="color"
                value={current.borderColor ?? '#ffd84a'}
                onChange={(e) => patch({ borderColor: e.target.value })}
                className="w-6 h-5 bg-transparent cursor-pointer"
              />
            </label>
            <label className="flex items-center justify-between gap-2 bg-white/6 rounded-lg px-2 py-1.5 text-[11px]">
              <span className="text-[#d7c9f2]">Lueur</span>
              <input
                type="color"
                value={current.shadowGlow ?? '#ffd84a'}
                onChange={(e) => patch({ shadowGlow: e.target.value })}
                className="w-6 h-5 bg-transparent cursor-pointer"
              />
            </label>
          </div>

          {/* Sliders: font size, radius, scale */}
          <div className="space-y-2 text-[11px]">
            <label className="block">
              <div className="flex justify-between text-[#cbbce8] mb-0.5">
                <span>Taille police</span>
                <span className="font-mono text-[#ffd84a]">{Math.round((current.fontSizeMult ?? 1) * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.65}
                max={1.7}
                step={0.05}
                value={current.fontSizeMult ?? 1}
                onChange={(e) => patch({ fontSizeMult: Number(e.target.value) })}
                className="w-full accent-[#ffd84a]"
              />
            </label>
            <label className="block">
              <div className="flex justify-between text-[#cbbce8] mb-0.5">
                <span>Forme (arrondi)</span>
                <span className="font-mono text-[#ffd84a]">{current.borderRadius ?? 12}px</span>
              </div>
              <input
                type="range"
                min={0}
                max={40}
                step={1}
                value={current.borderRadius ?? 12}
                onChange={(e) => patch({ borderRadius: Number(e.target.value) })}
                className="w-full accent-[#ffd84a]"
              />
            </label>
            <label className="block">
              <div className="flex justify-between text-[#cbbce8] mb-0.5">
                <span>Échelle globale</span>
                <span className="font-mono text-[#ffd84a]">{Math.round((current.scale ?? 1) * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.7}
                max={1.45}
                step={0.05}
                value={current.scale ?? 1}
                onChange={(e) => patch({ scale: Number(e.target.value) })}
                className="w-full accent-[#ffd84a]"
              />
            </label>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 pt-1">
            <button
              onClick={() => patch({ hidden: !current.hidden })}
              className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-semibold"
            >
              {current.hidden ? <Eye className="w-3.5 h-3.5 text-emerald-300" /> : <EyeOff className="w-3.5 h-3.5 text-rose-300" />}
              {current.hidden ? 'Afficher' : 'Masquer'}
            </button>
            <button
              onClick={() => onUpdateElementStyle(selectedId, null)}
              className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-semibold"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Réinitialiser
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
