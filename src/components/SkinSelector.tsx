import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Check, Crown, Lock, X } from './Icons';
import { PLAYER_SKINS, SKIN_CATEGORIES, drawPlayer, getSkinById } from '../game/skins';
import type { GameMode, PlayerSkin, SkinCategory, SkinId, SkinOverride } from '../game/types';

interface SkinSelectorProps {
  selectedSkin: SkinId;
  skinOverrides?: Partial<Record<SkinId, SkinOverride>>;
  customSkins?: PlayerSkin[];
  exclusiveUnlocked: boolean;
  unlockedSkins?: Record<string, boolean>;
  completedCount: number;
  totalLevels: number;
  onSelect: (skinId: SkinId) => void;
  onOpenShop: () => void;
  onClose: () => void;
}

function SkinThumb({
  skinId,
  mode,
  skinOverrides,
}: {
  skinId: SkinId;
  mode: GameMode;
  skinOverrides?: Partial<Record<SkinId, SkinOverride>>;
}) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const size = 68;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);
    const skin = getSkinById(skinId, skinOverrides);
    ctx.save();
    ctx.translate(size / 2, size / 2);
    drawPlayer(ctx, skin, mode, mode === 'ship' ? 38 : 42, 0, 1, 0.5, mode === 'ship');
    ctx.restore();
  }, [skinId, mode, skinOverrides]);

  return <canvas ref={ref} className="w-[68px] h-[68px]" />;
}

export function SkinSelector({
  selectedSkin,
  skinOverrides,
  customSkins,
  exclusiveUnlocked,
  unlockedSkins,
  completedCount,
  totalLevels,
  onSelect,
  onOpenShop,
  onClose,
}: SkinSelectorProps) {
  const [previewMode, setPreviewMode] = useState<GameMode>('cube');
  const [category, setCategory] = useState<'all' | SkinCategory>('all');

  const allSkins = useMemo(
    () => [...PLAYER_SKINS, ...(customSkins ?? [])],
    [customSkins]
  );

  const filteredSkins = useMemo(
    () => (category === 'all' ? allSkins : allSkins.filter((s) => s.category === category)),
    [allSkins, category]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="safe-pad fixed inset-0 z-50 flex items-center justify-center bg-black/78 backdrop-blur-sm p-2.5 sm:p-4"
    >
      <div className="w-full max-w-4xl max-h-[92%] flex flex-col bg-[#120933] border-2 border-[#a86eff]/75 rounded-2xl shadow-2xl overflow-hidden">
        {/* Sticky responsive header with unclippable Back + Close buttons */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 sm:px-5 py-3 border-b border-white/15 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              onClick={onClose}
              aria-label="Retour au menu"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#ffd84a] text-[#110829] font-bold text-xs hover:bg-[#ffe478] active:scale-95 transition-transform shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              Retour
            </button>
            <h2 className="font-gd text-base sm:text-xl text-[#f5ecff] truncate">
              Skins ({PLAYER_SKINS.length})
            </h2>
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <div className="flex items-center gap-1 p-1 bg-white/8 rounded-lg">
              {(
                [
                  { id: 'cube', label: 'Cube' },
                  { id: 'ship', label: 'Vaisseau' },
                  { id: 'wave', label: 'Vague' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  onClick={() => setPreviewMode(m.id)}
                  className={`px-2 py-1 text-[11px] sm:text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    previewMode === m.id
                      ? 'bg-[#b460ff] text-white'
                      : 'text-[#cbbce8] hover:text-white'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
            <button
              onClick={onClose}
              aria-label="Fermer"
              className="p-1.5 sm:p-2 rounded-lg text-[#e0d4fa] hover:text-white bg-white/10 hover:bg-white/20 transition-colors shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Category filter bar */}
        <div className="flex items-center gap-1.5 px-3.5 sm:px-5 py-2 border-b border-white/10 overflow-x-auto shrink-0">
          {SKIN_CATEGORIES.map((cat) => {
            const count =
              cat.id === 'all'
                ? PLAYER_SKINS.length
                : PLAYER_SKINS.filter((s) => s.category === cat.id).length;
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setCategory(cat.id)}
                className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[#ffd84a] text-[#110829]'
                    : 'bg-white/8 text-[#cbbce8] hover:bg-white/15 hover:text-white'
                }`}
              >
                {cat.label} · {count}
              </button>
            );
          })}
        </div>

        {/* Scrollable skin grid */}
        <div className="p-3 sm:p-5 overflow-y-auto grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2.5 sm:gap-3">
          {filteredSkins.map((skin) => {
            const active = skin.id === selectedSkin;
            const isUnlocked =
              !skin.exclusive ||
              Boolean(unlockedSkins?.[skin.id]) ||
              (skin.id === 'maestro_sovereign' && exclusiveUnlocked);
            const locked = Boolean(skin.exclusive && !isUnlocked);
            return (
              <button
                key={skin.id}
                onClick={() => {
                  if (locked) {
                    onOpenShop();
                  } else {
                    onSelect(skin.id);
                  }
                }}
                className={`group relative flex flex-col items-center gap-1 p-2 sm:p-2.5 rounded-xl transition-colors border-2 ${
                  skin.exclusive
                    ? 'bg-gradient-to-b from-[#2f2008] to-[#1a1038] border-[#ffd84a]/80 hover:border-[#ffe985]'
                    : active
                      ? 'bg-[#2a156b] border-[#ffd84a]'
                      : 'bg-white/[0.04] border-white/10 hover:bg-white/[0.09] hover:border-[#b480ff]/60'
                }`}
              >
                {skin.exclusive && (
                  <span
                    className="absolute top-1.5 left-1.5 text-[#ffd84a]"
                    title="Exclusif Légendaire"
                  >
                    <Crown className="w-4 h-4 fill-current" />
                  </span>
                )}
                {locked ? (
                  <span
                    className="absolute top-1.5 right-1.5 text-[#ffd84a]"
                    aria-label="Verrouillé"
                  >
                    <Lock className="w-4 h-4" />
                  </span>
                ) : active ? (
                  <span className="absolute top-1.5 right-1.5 text-[#ffd84a]" aria-label="Sélectionné">
                    <Check className="w-4 h-4 stroke-[3]" />
                  </span>
                ) : null}
                <div className={locked ? 'opacity-80' : ''}>
                  <SkinThumb skinId={skin.id} mode={previewMode} skinOverrides={skinOverrides} />
                </div>
                <span className={`text-[11px] sm:text-xs font-semibold text-center leading-tight line-clamp-1 ${skin.exclusive ? 'text-[#ffe78a]' : 'text-[#f5ecff]'}`}>
                  {skinOverrides?.[skin.id]?.name ?? skin.name}
                </span>
                {locked && (
                  <span className="text-[10px] font-bold text-[#ffd84a]">
                    {skin.priceLabel ?? '1,99 €'}
                    {skin.id === 'rush_e_sovereign'
                      ? ' · Rush E'
                      : skin.id === 'maestro_sovereign'
                        ? ` · ${completedCount}/${totalLevels}`
                        : ' · Boutique'}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
