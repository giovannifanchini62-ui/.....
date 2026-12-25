import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Copy,
  Image as ImageIcon,
  Plus,
  RotateCcw,
  Shuffle,
  Trash2,
  X,
} from './Icons';
import { PLAYER_SKINS, drawPlayer, getSkinById } from '../game/skins';
import type {
  AdminConfig,
  GameMode,
  PlayerSkin,
  SkinAccessory,
  SkinAuraStyle,
  SkinCategory,
  SkinCustomDesign,
  SkinEyeStyle,
  SkinId,
  SkinMouthStyle,
  SkinOverride,
  SkinPattern,
  SkinShape,
} from '../game/types';

const AURA_STYLES: { id: SkinAuraStyle; label: string }[] = [
  { id: 'default', label: 'Classique' },
  { id: 'spark', label: 'Étincelles' },
  { id: 'flame', label: 'Flamme' },
  { id: 'notes', label: 'Notes musicales' },
  { id: 'frost', label: 'Givre' },
  { id: 'lightning', label: 'Éclair' },
  { id: 'prism', label: 'Prisme RGB' },
];

const SHAPES: { id: SkinShape; label: string }[] = [
  { id: 'rounded', label: 'Arrondi' },
  { id: 'sharp', label: 'Carré net' },
  { id: 'chamfer', label: 'Biseauté' },
  { id: 'octagon', label: 'Octogone' },
];

const PATTERNS: { id: SkinPattern; label: string }[] = [
  { id: 'none', label: 'Aucun' },
  { id: 'gradient', label: 'Dégradé' },
  { id: 'stripes', label: 'Rayures' },
  { id: 'diagonal', label: 'Diagonales' },
  { id: 'grid', label: 'Grille' },
  { id: 'checker', label: 'Damier' },
  { id: 'diamond', label: 'Losange' },
  { id: 'dots', label: 'Points' },
  { id: 'cracks', label: 'Fissures' },
  { id: 'circuit', label: 'Circuit' },
  { id: 'pixel', label: 'Pixels' },
  { id: 'ring', label: 'Anneau' },
];

const EYE_STYLES: { id: SkinEyeStyle; label: string }[] = [
  { id: 'default', label: 'Origine' },
  { id: 'angry', label: 'Furieux' },
  { id: 'round', label: 'Ronds' },
  { id: 'visor', label: 'Visière' },
  { id: 'cyclops', label: 'Cyclope' },
  { id: 'diamond', label: 'Diamant' },
  { id: 'happy', label: 'Joyeux' },
  { id: 'x', label: 'Croix X' },
  { id: 'slit', label: 'Fente' },
  { id: 'pixel', label: 'Pixel' },
  { id: 'hollow', label: 'Creux' },
  { id: 'stars', label: 'Étoiles' },
  { id: 'none', label: 'Sans yeux' },
];

const MOUTH_STYLES: { id: SkinMouthStyle; label: string }[] = [
  { id: 'default', label: 'Origine' },
  { id: 'smile', label: 'Sourire' },
  { id: 'grin', label: 'Grand rire' },
  { id: 'fangs', label: 'Crocs' },
  { id: 'zigzag', label: 'Zigzag' },
  { id: 'smirk', label: 'Malin' },
  { id: 'equalizer', label: 'Égaliseur' },
  { id: 'line', label: 'Neutre' },
  { id: 'o', label: 'Surpris O' },
  { id: 'pixel', label: 'Pixel' },
  { id: 'none', label: 'Aucune' },
];

const ACCESSORIES: { id: SkinAccessory; label: string }[] = [
  { id: 'none', label: 'Aucun' },
  { id: 'crown', label: 'Couronne' },
  { id: 'horns', label: 'Cornes' },
  { id: 'halo', label: 'Auréole' },
  { id: 'ears', label: 'Oreilles' },
  { id: 'spikes', label: 'Piques' },
  { id: 'headband', label: 'Bandeau' },
  { id: 'shades', label: 'Lunettes' },
  { id: 'wings', label: 'Ailes' },
  { id: 'bolts', label: 'Boulons' },
  { id: 'gem', label: 'Gemme' },
  { id: 'tophat', label: 'Chapeau' },
];

const RANDOM_COLORS = [
  '#ffd84a', '#52f0ff', '#ff477e', '#b460ff', '#4dff9b',
  '#ff7b1c', '#1c5bff', '#141026', '#f8fafc', '#e8245a',
];

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function SkinAnimatedPreview({
  skinId,
  overrides,
  mode,
  animate,
}: {
  skinId: SkinId;
  overrides: Partial<Record<SkinId, SkinOverride>>;
  mode: GameMode;
  animate: boolean;
}) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const sz = 116;
    c.width = sz * dpr;
    c.height = sz * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let raf = 0;
    const t0 = performance.now();
    const draw = (now: number) => {
      const t = animate ? (now - t0) / 1000 : 0.6;
      ctx.clearRect(0, 0, sz, sz);
      const skin = getSkinById(skinId, overrides);
      ctx.save();
      ctx.translate(sz / 2, sz / 2 + (animate ? Math.sin(t * 3.6) * 4 : 0));
      const rot = animate && mode === 'cube' ? Math.sin(t * 1.4) * 0.22 : 0;
      drawPlayer(ctx, skin, mode, mode === 'ship' ? 48 : 58, rot, 1, t, mode === 'ship');
      ctx.restore();
      if (animate) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [skinId, overrides, mode, animate]);

  return <canvas ref={ref} className="w-[116px] h-[116px]" />;
}

interface SkinStudioPanelProps {
  adminConfig: AdminConfig;
  onUpdateConfig: (next: AdminConfig) => void;
  onNotice: (msg: string) => void;
  onError: (msg: string) => void;
}

export function SkinStudioPanel({
  adminConfig,
  onUpdateConfig,
  onNotice,
  onError,
}: SkinStudioPanelProps) {
  const [editingSkinId, setEditingSkinId] = useState<SkinId>(
    adminConfig.customSkins?.[0]?.id ?? PLAYER_SKINS[0].id
  );
  const [previewMode, setPreviewMode] = useState<GameMode>('cube');
  const [animatePreview, setAnimatePreview] = useState(true);
  const [search, setSearch] = useState('');
  const [subTab, setSubTab] = useState<'face' | 'style' | 'colors'>('face');
  const imageInputRef = useRef<HTMLInputElement | null>(null);

  const allSkins = useMemo(
    () => [...(adminConfig.customSkins ?? []), ...PLAYER_SKINS],
    [adminConfig.customSkins]
  );

  const filteredSkins = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return allSkins;
    return allSkins.filter((s) => {
      const ovName = adminConfig.skinOverrides[s.id]?.name ?? s.name;
      return ovName.toLowerCase().includes(q) || s.category.toLowerCase().includes(q);
    });
  }, [allSkins, search, adminConfig.skinOverrides]);

  const selectedSkinBase = useMemo(
    () => allSkins.find((s) => s.id === editingSkinId) ?? PLAYER_SKINS[0],
    [allSkins, editingSkinId]
  );
  const isCustom = (adminConfig.customSkins ?? []).some((s) => s.id === editingSkinId);
  const ov = adminConfig.skinOverrides[editingSkinId] ?? {};
  const design: SkinCustomDesign = {
    ...(selectedSkinBase.design ?? {}),
    ...(ov.design ?? {}),
  };

  const patchSkin = (patch: Partial<SkinOverride>) => {
    const prev = adminConfig.skinOverrides[editingSkinId] ?? {};
    onUpdateConfig({
      ...adminConfig,
      skinOverrides: {
        ...adminConfig.skinOverrides,
        [editingSkinId]: { ...prev, ...patch },
      },
    });
  };

  const patchDesign = (patch: Partial<SkinCustomDesign>) => {
    const prev = adminConfig.skinOverrides[editingSkinId] ?? {};
    onUpdateConfig({
      ...adminConfig,
      skinOverrides: {
        ...adminConfig.skinOverrides,
        [editingSkinId]: {
          ...prev,
          design: { ...(prev.design ?? selectedSkinBase.design ?? {}), ...patch },
        },
      },
    });
  };

  const handleCreateBlank = () => {
    const id = `custom_${Date.now()}` as SkinId;
    const next: PlayerSkin = {
      id,
      name: `Mon Skin ${(adminConfig.customSkins?.length ?? 0) + 1}`,
      category: 'classic' as SkinCategory,
      primary: '#1f1147',
      secondary: '#ffd84a',
      glow: '#b460ff',
      trail: '#ffd84a',
      eyeColor: '#52f0ff',
      outlineColor: '#090614',
      auraStyle: 'spark',
      scaleMult: 1,
      design: {
        shape: 'rounded',
        pattern: 'diamond',
        patternColor: '#b460ff',
        eyeStyle: 'angry',
        mouthStyle: 'smirk',
        mouthColor: '#ffd84a',
        accessory: 'crown',
        accessoryColor: '#ffd84a',
        outlineWidth: 1,
        innerBevel: true,
      },
    };
    onUpdateConfig({
      ...adminConfig,
      customSkins: [next, ...(adminConfig.customSkins ?? [])],
    });
    setEditingSkinId(id);
    onNotice(`Skin « ${next.name} » créé ! Personnalise chaque pièce ci-dessous.`);
  };

  const handleDuplicate = () => {
    const id = `custom_${Date.now()}` as SkinId;
    const merged = getSkinById(editingSkinId, adminConfig.skinOverrides);
    const next: PlayerSkin = {
      ...merged,
      id,
      name: `${merged.name} (Copie)`,
      category: 'classic',
      exclusive: false,
      design: merged.design ? { ...merged.design } : {
        shape: 'rounded',
        pattern: 'none',
        eyeStyle: 'angry',
        mouthStyle: 'grin',
        accessory: 'none',
      },
    };
    onUpdateConfig({
      ...adminConfig,
      customSkins: [next, ...(adminConfig.customSkins ?? [])],
    });
    setEditingSkinId(id);
    onNotice(`Copie « ${next.name} » ajoutée à tes skins !`);
  };

  const handleRandomize = () => {
    const p = pick(RANDOM_COLORS);
    const s = pick(RANDOM_COLORS.filter((c) => c !== p));
    const e = pick(RANDOM_COLORS);
    const acc = pick(ACCESSORIES).id;
    patchSkin({
      primary: p,
      secondary: s,
      glow: s,
      trail: s,
      eyeColor: e,
      outlineColor: '#090614',
      auraStyle: pick(AURA_STYLES).id,
      design: {
        shape: pick(SHAPES).id,
        pattern: pick(PATTERNS).id,
        patternColor: pick(RANDOM_COLORS),
        eyeStyle: pick(EYE_STYLES.filter((x) => x.id !== 'default' && x.id !== 'none')).id,
        mouthStyle: pick(MOUTH_STYLES.filter((x) => x.id !== 'default' && x.id !== 'none')).id,
        mouthColor: e,
        accessory: acc,
        accessoryColor: pick(RANDOM_COLORS),
        outlineWidth: 1,
        innerBevel: true,
      },
    });
    onNotice('Nouvelle combinaison aléatoire générée !');
  };

  const handleDelete = () => {
    if (!isCustom) return;
    const nextCustom = (adminConfig.customSkins ?? []).filter((s) => s.id !== editingSkinId);
    const nextOv = { ...adminConfig.skinOverrides };
    delete nextOv[editingSkinId];
    onUpdateConfig({ ...adminConfig, customSkins: nextCustom, skinOverrides: nextOv });
    setEditingSkinId(nextCustom[0]?.id ?? PLAYER_SKINS[0].id);
    onNotice('Skin personnalisé supprimé.');
  };

  const handleReset = () => {
    const nextOv = { ...adminConfig.skinOverrides };
    delete nextOv[editingSkinId];
    onUpdateConfig({ ...adminConfig, skinOverrides: nextOv });
    onNotice('Modifications du skin réinitialisées.');
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 450_000) {
      onError('Image trop lourde (max 450 Ko pour tenir dans le pack JSON exportable).');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result);
      patchDesign({ imageUrl: dataUrl });
      onNotice(`Texture « ${file.name} » appliquée sur ce skin !`);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-4 text-xs">
      {/* Left skin list */}
      <div className="space-y-2">
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={handleCreateBlank}
            className="flex items-center justify-center gap-1 py-2 rounded-lg bg-[#ffd84a] text-[#110829] font-bold hover:bg-[#ffe478]"
          >
            <Plus className="w-3.5 h-3.5" />
            Créer
          </button>
          <button
            type="button"
            onClick={handleDuplicate}
            className="flex items-center justify-center gap-1 py-2 rounded-lg bg-white/10 hover:bg-white/20 font-semibold"
          >
            <Copy className="w-3.5 h-3.5" />
            Dupliquer
          </button>
        </div>

        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher un skin…"
          className="w-full px-2.5 py-1.5 rounded-lg bg-black/40 border border-white/15 text-white placeholder:text-white/40"
        />

        <div className="max-h-80 lg:max-h-[420px] overflow-y-auto space-y-1 pr-1">
          {filteredSkins.map((s) => {
            const active = s.id === editingSkinId;
            const itemOv = adminConfig.skinOverrides[s.id];
            const customFlag = (adminConfig.customSkins ?? []).some((c) => c.id === s.id);
            return (
              <button
                key={s.id}
                onClick={() => setEditingSkinId(s.id)}
                className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg border transition-colors ${
                  active
                    ? 'bg-[#2b1870] border-[#ffd84a] text-white'
                    : 'bg-white/[0.04] border-white/10 text-[#cbbce8] hover:bg-white/10'
                }`}
              >
                <span
                  className="w-4 h-4 rounded-sm border border-black shrink-0"
                  style={{ backgroundColor: itemOv?.primary ?? s.primary }}
                />
                <span className="truncate flex-1 text-left">{itemOv?.name ?? s.name}</span>
                {customFlag && (
                  <span className="text-[9px] px-1 rounded bg-[#ffd84a]/20 text-[#ffd84a]">Perso</span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Skin Studio Workshop */}
      <div className="space-y-3 p-4 rounded-xl bg-white/[0.04] border border-white/10">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <input
            value={ov.name ?? selectedSkinBase.name}
            onChange={(e) => patchSkin({ name: e.target.value })}
            aria-label="Nom du skin"
            className="flex-1 min-w-[160px] px-3 py-1.5 rounded-lg bg-black/45 border border-white/20 text-[#ffd84a] font-bold text-sm"
          />
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={handleRandomize}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-fuchsia-500/25 hover:bg-fuchsia-500/40 text-fuchsia-100 font-semibold"
            >
              <Shuffle className="w-3.5 h-3.5" />
              Aléatoire
            </button>
            {isCustom && (
              <button
                type="button"
                onClick={handleDelete}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-500/20 hover:bg-red-500/35 text-red-200"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Suppr.
              </button>
            )}
            <button
              type="button"
              onClick={handleReset}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>
        </div>

        {/* Live Animated Preview */}
        <div className="p-3 rounded-xl bg-[radial-gradient(circle_at_center,rgba(180,96,255,0.22),rgba(0,0,0,0.65))] border border-white/15 flex flex-wrap items-center justify-between gap-3">
          <SkinAnimatedPreview
            skinId={editingSkinId}
            overrides={adminConfig.skinOverrides}
            mode={previewMode}
            animate={animatePreview}
          />
          <div className="flex flex-col gap-2">
            <div className="flex gap-1.5">
              {(['cube', 'ship', 'wave'] as GameMode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setPreviewMode(m)}
                  className={`px-3 py-1.5 rounded-lg font-bold ${
                    previewMode === m ? 'bg-[#ffd84a] text-[#110829]' : 'bg-white/10 text-[#cbbce8]'
                  }`}
                >
                  {m === 'cube' ? 'Cube' : m === 'ship' ? 'Vaisseau' : 'Vague'}
                </button>
              ))}
            </div>
            <label className="flex items-center gap-2 text-[11px] text-[#cbbce8] cursor-pointer">
              <input
                type="checkbox"
                checked={animatePreview}
                onChange={(e) => setAnimatePreview(e.target.checked)}
                className="accent-[#ffd84a]"
              />
              Animation en direct
            </label>
          </div>
        </div>

        {/* Sub-tabs */}
        <div className="flex gap-1.5 p-1 rounded-xl bg-black/35">
          {[
            { id: 'face', label: 'Visage & Accessoires' },
            { id: 'style', label: 'Forme, Motif & Image' },
            { id: 'colors', label: 'Couleurs & Aura' },
          ].map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => setSubTab(st.id as 'face' | 'style' | 'colors')}
              className={`flex-1 py-1.5 rounded-lg font-bold transition-colors ${
                subTab === st.id ? 'bg-[#ffd84a] text-[#110829]' : 'text-[#cbbce8] hover:text-white'
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>

        {/* FACE & ACCESSORIES */}
        {subTab === 'face' && (
          <div className="space-y-3">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-bold text-[#e8d9ff]">Yeux ({EYE_STYLES.length} styles)</span>
                <label className="flex items-center gap-1.5 text-[10px]">
                  Couleur
                  <input
                    type="color"
                    value={ov.eyeColor ?? selectedSkinBase.eyeColor ?? selectedSkinBase.secondary}
                    onChange={(e) => patchSkin({ eyeColor: e.target.value })}
                    className="w-7 h-6 bg-transparent cursor-pointer"
                  />
                </label>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
                {EYE_STYLES.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => patchDesign({ eyeStyle: item.id })}
                    className={`py-1.5 px-1 rounded-lg border text-[11px] font-semibold transition-colors ${
                      (design.eyeStyle ?? 'default') === item.id
                        ? 'bg-[#ffd84a] text-[#110829] border-white'
                        : 'bg-black/35 border-white/10 text-[#cbbce8] hover:bg-white/10'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-bold text-[#e8d9ff]">Bouche ({MOUTH_STYLES.length} styles)</span>
                <label className="flex items-center gap-1.5 text-[10px]">
                  Couleur
                  <input
                    type="color"
                    value={design.mouthColor ?? selectedSkinBase.secondary}
                    onChange={(e) => patchDesign({ mouthColor: e.target.value })}
                    className="w-7 h-6 bg-transparent cursor-pointer"
                  />
                </label>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5">
                {MOUTH_STYLES.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => patchDesign({ mouthStyle: item.id })}
                    className={`py-1.5 px-1 rounded-lg border text-[11px] font-semibold transition-colors ${
                      (design.mouthStyle ?? 'default') === item.id
                        ? 'bg-[#ffd84a] text-[#110829] border-white'
                        : 'bg-black/35 border-white/10 text-[#cbbce8] hover:bg-white/10'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-bold text-[#e8d9ff]">Accessoires ({ACCESSORIES.length} pièces)</span>
                <label className="flex items-center gap-1.5 text-[10px]">
                  Couleur
                  <input
                    type="color"
                    value={design.accessoryColor ?? '#ffd84a'}
                    onChange={(e) => patchDesign({ accessoryColor: e.target.value })}
                    className="w-7 h-6 bg-transparent cursor-pointer"
                  />
                </label>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5">
                {ACCESSORIES.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => patchDesign({ accessory: item.id })}
                    className={`py-1.5 px-1 rounded-lg border text-[11px] font-semibold transition-colors ${
                      (design.accessory ?? 'none') === item.id
                        ? 'bg-[#ffd84a] text-[#110829] border-white'
                        : 'bg-black/35 border-white/10 text-[#cbbce8] hover:bg-white/10'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* SHAPE, PATTERN & IMAGE */}
        {subTab === 'style' && (
          <div className="space-y-3">
            <div>
              <span className="font-bold text-[#e8d9ff] block mb-1.5">Forme du bloc</span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {SHAPES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => patchDesign({ shape: s.id })}
                    className={`py-2 rounded-lg border text-[11px] font-semibold ${
                      (design.shape ?? 'rounded') === s.id
                        ? 'bg-[#ffd84a] text-[#110829] border-white'
                        : 'bg-black/35 border-white/10 text-[#cbbce8]'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-bold text-[#e8d9ff]">Motif / Texture ({PATTERNS.length})</span>
                <label className="flex items-center gap-1.5 text-[10px]">
                  Couleur
                  <input
                    type="color"
                    value={design.patternColor ?? selectedSkinBase.secondary}
                    onChange={(e) => patchDesign({ patternColor: e.target.value })}
                    className="w-7 h-6 bg-transparent cursor-pointer"
                  />
                </label>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5">
                {PATTERNS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => patchDesign({ pattern: p.id })}
                    className={`py-1.5 px-1 rounded-lg border text-[11px] font-semibold ${
                      (design.pattern ?? 'none') === p.id
                        ? 'bg-[#ffd84a] text-[#110829] border-white'
                        : 'bg-black/35 border-white/10 text-[#cbbce8]'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Image Texture Upload */}
            <div className="p-3 rounded-xl bg-black/35 border border-white/10 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#e8d9ff] flex items-center gap-1.5">
                  <ImageIcon className="w-3.5 h-3.5 text-[#52f0ff]" />
                  Image perso (PNG / JPG / WebP)
                </span>
                {design.imageUrl && (
                  <button
                    type="button"
                    onClick={() => patchDesign({ imageUrl: undefined })}
                    className="flex items-center gap-1 text-red-300 hover:text-red-200 text-[10px]"
                  >
                    <X className="w-3 h-3" /> Retirer
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => imageInputRef.current?.click()}
                className="w-full py-2 rounded-lg bg-white/10 hover:bg-white/20 font-semibold border border-dashed border-white/25"
              >
                {design.imageUrl ? 'Remplacer la texture image' : 'Importer une image sur ce skin (max 450 Ko)'}
              </button>
              <input
                ref={imageInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={handleImageUpload}
                className="hidden"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block">
                <div className="flex justify-between">
                  <span className="text-[#cbbce8]">Épaisseur du contour</span>
                  <span className="font-mono-nums text-[#ffd84a]">
                    {(design.outlineWidth ?? 1).toFixed(2)}×
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={2.2}
                  step={0.1}
                  value={design.outlineWidth ?? 1}
                  onChange={(e) => patchDesign({ outlineWidth: Number(e.target.value) })}
                  className="mt-1.5 w-full accent-[#ffd84a]"
                />
              </label>

              <label className="flex items-center justify-between px-3 py-2 rounded-lg bg-black/30 border border-white/10 cursor-pointer">
                <span className="text-[#cbbce8]">Reflet biseauté interne</span>
                <input
                  type="checkbox"
                  checked={design.innerBevel !== false}
                  onChange={(e) => patchDesign({ innerBevel: e.target.checked })}
                  className="accent-[#ffd84a] w-4 h-4"
                />
              </label>
            </div>
          </div>
        )}

        {/* COLORS & AURA */}
        {subTab === 'colors' && (
          <div className="space-y-3">
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              <label className="block">
                <span className="text-[10px] text-[#cbbce8]">Principale</span>
                <input
                  type="color"
                  value={ov.primary ?? selectedSkinBase.primary}
                  onChange={(e) => patchSkin({ primary: e.target.value })}
                  className="mt-1 w-full h-9 rounded-lg bg-transparent cursor-pointer"
                />
              </label>
              <label className="block">
                <span className="text-[10px] text-[#cbbce8]">Secondaire</span>
                <input
                  type="color"
                  value={ov.secondary ?? selectedSkinBase.secondary}
                  onChange={(e) => patchSkin({ secondary: e.target.value })}
                  className="mt-1 w-full h-9 rounded-lg bg-transparent cursor-pointer"
                />
              </label>
              <label className="block">
                <span className="text-[10px] text-[#cbbce8]">Halo / Glow</span>
                <input
                  type="color"
                  value={(ov.glow ?? selectedSkinBase.glow).startsWith('#') ? (ov.glow ?? selectedSkinBase.glow) : '#ffd84a'}
                  onChange={(e) => patchSkin({ glow: e.target.value })}
                  className="mt-1 w-full h-9 rounded-lg bg-transparent cursor-pointer"
                />
              </label>
              <label className="block">
                <span className="text-[10px] text-[#cbbce8]">Traînée</span>
                <input
                  type="color"
                  value={ov.trail ?? selectedSkinBase.trail}
                  onChange={(e) => patchSkin({ trail: e.target.value })}
                  className="mt-1 w-full h-9 rounded-lg bg-transparent cursor-pointer"
                />
              </label>
              <label className="block">
                <span className="text-[10px] text-[#cbbce8]">Yeux</span>
                <input
                  type="color"
                  value={ov.eyeColor ?? selectedSkinBase.eyeColor ?? '#ffffff'}
                  onChange={(e) => patchSkin({ eyeColor: e.target.value })}
                  className="mt-1 w-full h-9 rounded-lg bg-transparent cursor-pointer"
                />
              </label>
              <label className="block">
                <span className="text-[10px] text-[#cbbce8]">Contour</span>
                <input
                  type="color"
                  value={ov.outlineColor ?? selectedSkinBase.outlineColor ?? '#090b0e'}
                  onChange={(e) => patchSkin({ outlineColor: e.target.value })}
                  className="mt-1 w-full h-9 rounded-lg bg-transparent cursor-pointer"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block">
                <span className="text-[#cbbce8]">Aura animée</span>
                <select
                  value={ov.auraStyle ?? selectedSkinBase.auraStyle ?? 'default'}
                  onChange={(e) => patchSkin({ auraStyle: e.target.value as SkinAuraStyle })}
                  className="mt-1 w-full px-2.5 py-2 rounded-lg bg-black/40 border border-white/15 text-white"
                >
                  {AURA_STYLES.map((a) => (
                    <option key={a.id} value={a.id} className="bg-[#110a2d]">
                      {a.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <div className="flex justify-between">
                  <span className="text-[#cbbce8]">Taille du skin</span>
                  <span className="font-mono-nums text-[#ffd84a]">
                    ×{(ov.scaleMult ?? selectedSkinBase.scaleMult ?? 1).toFixed(2)}
                  </span>
                </div>
                <input
                  type="range"
                  min={0.75}
                  max={1.35}
                  step={0.05}
                  value={ov.scaleMult ?? selectedSkinBase.scaleMult ?? 1}
                  onChange={(e) => patchSkin({ scaleMult: Number(e.target.value) })}
                  className="mt-2 w-full accent-[#ffd84a]"
                />
              </label>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
