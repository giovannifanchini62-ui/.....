import {
  drawCustomSkinFace,
  drawCustomSkinOuterAccessory,
  drawCustomSkinPattern,
  traceSkinShape,
} from './customSkinDraw';
import type { GameMode, PlayerSkin, SkinCategory, SkinId, SkinOverride } from './types';

export const SKIN_CATEGORIES: { id: 'all' | SkinCategory; label: string }[] = [
  { id: 'all', label: 'Tous' },
  { id: 'exclusive', label: 'Exclusif' },
  { id: 'composer', label: 'Compositeurs' },
  { id: 'cosmic', label: 'Cosmique' },
  { id: 'superhero', label: 'Héros' },
  { id: 'manga', label: 'Manga' },
  { id: 'videogame', label: 'Jeux' },
  { id: 'demon', label: 'Démons' },
  { id: 'fun', label: 'Folie' },
  { id: 'classic', label: 'Classiques' },
  { id: 'pixel', label: 'Pixels' },
];

export const PLAYER_SKINS: PlayerSkin[] = [
  // === EXCLUSIVE LEGENDARY SKINS (Free on beating signature level OR 1,99 € in Boutique) ===
  {
    id: 'maestro_sovereign',
    name: 'Maestro Souverain',
    category: 'exclusive',
    primary: '#110d24',
    secondary: '#ffd95e',
    glow: 'rgba(255, 208, 72, 0.72)',
    trail: '#ffe078',
    exclusive: true,
    priceLabel: '1,99 €',
  },
  {
    id: 'rush_e_sovereign',
    name: 'Virtuose Rush E',
    category: 'exclusive',
    primary: '#16060e',
    secondary: '#ff2f55',
    glow: 'rgba(255, 47, 85, 0.78)',
    trail: '#ffb703',
    exclusive: true,
    priceLabel: '1,99 €',
  },
  {
    id: 'moonlight_phantom',
    name: 'Spectre Sélène',
    category: 'exclusive',
    primary: '#0a0812',
    secondary: '#f6eedc',
    glow: 'rgba(246, 238, 220, 0.72)',
    trail: '#e8efff',
    exclusive: true,
    priceLabel: '1,99 €',
  },
  {
    id: 'cathedral_gold',
    name: "Cathédrale d'Or",
    category: 'exclusive',
    primary: '#07050a',
    secondary: '#ffdf96',
    glow: 'rgba(255, 223, 150, 0.76)',
    trail: '#ffcf66',
    exclusive: true,
    priceLabel: '1,99 €',
  },
  {
    id: 'crimson_rose',
    name: 'Rose Écarlate',
    category: 'exclusive',
    primary: '#150409',
    secondary: '#ff335c',
    glow: 'rgba(255, 51, 92, 0.76)',
    trail: '#ff6685',
    exclusive: true,
    priceLabel: '1,99 €',
  },
  {
    id: 'clockwork_archon',
    name: 'Horloger Astral',
    category: 'exclusive',
    primary: '#140e07',
    secondary: '#f5be52',
    glow: 'rgba(245, 190, 82, 0.74)',
    trail: '#ffd978',
    exclusive: true,
    priceLabel: '1,99 €',
  },
  {
    id: 'chopin_nocturne',
    name: "Nocturne d'Ébène",
    category: 'exclusive',
    primary: '#080a1c',
    secondary: '#c8dcff',
    glow: 'rgba(168, 200, 255, 0.72)',
    trail: '#9cc2ff',
    exclusive: true,
    priceLabel: '1,99 €',
  },
  {
    id: 'inferno_toccata',
    name: 'Toccata Infernale',
    category: 'exclusive',
    primary: '#160604',
    secondary: '#ff6b1a',
    glow: 'rgba(255, 107, 26, 0.80)',
    trail: '#ffa62b',
    exclusive: true,
    priceLabel: '2,49 €',
  },
  {
    id: 'glacier_requiem',
    name: 'Requiem Boréal',
    category: 'exclusive',
    primary: '#061322',
    secondary: '#7ce8ff',
    glow: 'rgba(124, 232, 255, 0.78)',
    trail: '#99f0ff',
    exclusive: true,
    priceLabel: '2,49 €',
  },
  {
    id: 'emerald_baroque',
    name: "Baroque d'Émeraude",
    category: 'exclusive',
    primary: '#041610',
    secondary: '#3ee69a',
    glow: 'rgba(62, 230, 154, 0.76)',
    trail: '#62f2b0',
    exclusive: true,
    priceLabel: '2,49 €',
  },
  {
    id: 'violet_organ',
    name: 'Orgue Impérial',
    category: 'exclusive',
    primary: '#150724',
    secondary: '#c978ff',
    glow: 'rgba(201, 120, 255, 0.78)',
    trail: '#d999ff',
    exclusive: true,
    priceLabel: '2,49 €',
  },
  {
    id: 'celestial_symphony',
    name: 'Symphonie Céleste',
    category: 'exclusive',
    primary: '#18122b',
    secondary: '#fff1b8',
    glow: 'rgba(255, 241, 184, 0.86)',
    trail: '#ffe478',
    exclusive: true,
    priceLabel: '2,99 €',
  },
  // === ORIGINAL 8 ===
  {
    id: 'demon',
    name: 'Démon Nocturne',
    category: 'demon',
    primary: '#23282b',
    secondary: '#69f062',
    glow: 'rgba(105, 240, 98, 0.55)',
    trail: '#5ce656',
  },
  {
    id: 'goofy',
    name: 'Fou Violet',
    category: 'fun',
    primary: '#9326c8',
    secondary: '#ffffff',
    glow: 'rgba(186, 85, 245, 0.55)',
    trail: '#c06ef7',
  },
  {
    id: 'frost',
    name: 'Glace Furieuse',
    category: 'classic',
    primary: '#21a9ff',
    secondary: '#eef9ff',
    glow: 'rgba(72, 200, 255, 0.6)',
    trail: '#4fc7ff',
  },
  {
    id: 'bolt',
    name: 'Éclair d’Or',
    category: 'classic',
    primary: '#ffca18',
    secondary: '#33d9ff',
    glow: 'rgba(255, 202, 24, 0.58)',
    trail: '#ffd54a',
  },
  {
    id: 'automaton',
    name: 'Automate Ardent',
    category: 'classic',
    primary: '#e0392b',
    secondary: '#ffe04b',
    glow: 'rgba(240, 96, 62, 0.58)',
    trail: '#ff6b4a',
  },
  {
    id: 'classic_amber',
    name: 'Classique Ambre',
    category: 'classic',
    primary: '#f5b31a',
    secondary: '#35e4ff',
    glow: 'rgba(53, 228, 255, 0.52)',
    trail: '#35e4ff',
  },
  {
    id: 'pixel_green',
    name: 'Bloc Pixel',
    category: 'pixel',
    primary: '#35e02c',
    secondary: '#0b1909',
    glow: 'rgba(72, 232, 62, 0.56)',
    trail: '#4be840',
  },
  {
    id: 'classic_rose',
    name: 'Classique Rose',
    category: 'classic',
    primary: '#ea46d6',
    secondary: '#3df0ff',
    glow: 'rgba(244, 102, 226, 0.55)',
    trail: '#f06de2',
  },

  // === 20 NEW SKINS ===
  // Démons (6)
  {
    id: 'crimson_fang',
    name: 'Croc Pourpre',
    category: 'demon',
    primary: '#b31227',
    secondary: '#ffe86b',
    glow: 'rgba(255, 58, 72, 0.58)',
    trail: '#ff4254',
  },
  {
    id: 'shadow_reaper',
    name: 'Faucheuse',
    category: 'demon',
    primary: '#1d2230',
    secondary: '#52f7ff',
    glow: 'rgba(82, 247, 255, 0.56)',
    trail: '#52f7ff',
  },
  {
    id: 'toxic_viper',
    name: 'Vipère Toxique',
    category: 'demon',
    primary: '#1f8a2e',
    secondary: '#e8ff3d',
    glow: 'rgba(155, 255, 56, 0.55)',
    trail: '#aaff40',
  },
  {
    id: 'magma_beast',
    name: 'Bête Magma',
    category: 'demon',
    primary: '#261717',
    secondary: '#ff7b1c',
    glow: 'rgba(255, 118, 28, 0.6)',
    trail: '#ff7b1c',
  },
  {
    id: 'phantom_blaze',
    name: 'Spectre Bleu',
    category: 'demon',
    primary: '#1a1e5e',
    secondary: '#64d8ff',
    glow: 'rgba(100, 216, 255, 0.6)',
    trail: '#64d8ff',
  },
  {
    id: 'void_king',
    name: 'Roi du Néant',
    category: 'demon',
    primary: '#2d0d4d',
    secondary: '#ff3b7c',
    glow: 'rgba(255, 59, 124, 0.58)',
    trail: '#d958ff',
  },

  // Folie & Cartoon (5)
  {
    id: 'cheshire_pink',
    name: 'Chat Déjanté',
    category: 'fun',
    primary: '#e6299e',
    secondary: '#fff5b5',
    glow: 'rgba(255, 92, 198, 0.56)',
    trail: '#ff66cc',
  },
  {
    id: 'jester_gold',
    name: 'Bouffon d’Or',
    category: 'fun',
    primary: '#f2a40c',
    secondary: '#ffffff',
    glow: 'rgba(255, 200, 62, 0.58)',
    trail: '#ffcb47',
  },
  {
    id: 'cyclops_teal',
    name: 'Cyclope Turbo',
    category: 'fun',
    primary: '#0db0a2',
    secondary: '#ffe954',
    glow: 'rgba(32, 232, 212, 0.56)',
    trail: '#20e8d4',
  },
  {
    id: 'mad_pumpkin',
    name: 'Citrouille Fun',
    category: 'fun',
    primary: '#eb6512',
    secondary: '#fff06e',
    glow: 'rgba(255, 134, 38, 0.58)',
    trail: '#ff9038',
  },
  {
    id: 'slimy_acid',
    name: 'Slime Dingue',
    category: 'fun',
    primary: '#72eb1c',
    secondary: '#ffffff',
    glow: 'rgba(128, 255, 48, 0.56)',
    trail: '#80ff30',
  },

  // Classiques & Géométriques (5)
  {
    id: 'cyber_visor',
    name: 'Visière Cyber',
    category: 'classic',
    primary: '#152d5c',
    secondary: '#38f8ff',
    glow: 'rgba(56, 248, 255, 0.58)',
    trail: '#38f8ff',
  },
  {
    id: 'emerald_knight',
    name: 'Chevalier Émeraude',
    category: 'classic',
    primary: '#0e9e5e',
    secondary: '#ffd94a',
    glow: 'rgba(46, 230, 146, 0.56)',
    trail: '#2ee692',
  },
  {
    id: 'sakura_zen',
    name: 'Sakura Zen',
    category: 'classic',
    primary: '#ff85c0',
    secondary: '#ffffff',
    glow: 'rgba(255, 158, 206, 0.56)',
    trail: '#ff9ece',
  },
  {
    id: 'solar_flare',
    name: 'Solstice Or',
    category: 'classic',
    primary: '#ff9e1b',
    secondary: '#fff6d1',
    glow: 'rgba(255, 198, 66, 0.58)',
    trail: '#ffd15c',
  },
  {
    id: 'cobalt_ninja',
    name: 'Ninja Cobalt',
    category: 'classic',
    primary: '#1d56d8',
    secondary: '#ff3b4f',
    glow: 'rgba(66, 134, 255, 0.56)',
    trail: '#4a8dff',
  },

  // Pixels & Rétro (4)
  {
    id: 'pixel_tnt',
    name: 'Pixel Dynamite',
    category: 'pixel',
    primary: '#e03124',
    secondary: '#f7f7f7',
    glow: 'rgba(255, 86, 68, 0.56)',
    trail: '#ff6452',
  },
  {
    id: 'pixel_end',
    name: 'Pixel Néant',
    category: 'pixel',
    primary: '#181026',
    secondary: '#e84aff',
    glow: 'rgba(232, 74, 255, 0.6)',
    trail: '#e84aff',
  },
  {
    id: 'pixel_gold',
    name: 'Pixel Couronne',
    category: 'pixel',
    primary: '#ffd026',
    secondary: '#261805',
    glow: 'rgba(255, 214, 62, 0.56)',
    trail: '#ffd84a',
  },
  {
    id: 'pixel_ice',
    name: 'Pixel Blizzard',
    category: 'pixel',
    primary: '#c9f0ff',
    secondary: '#114485',
    glow: 'rgba(138, 224, 255, 0.58)',
    trail: '#8ae0ff',
  },

  // === 6 SUPERHERO-INSPIRED SKINS ===
  {
    id: 'hero_arachnid',
    name: 'Tisseur Écarlate',
    category: 'superhero',
    primary: '#d41c2c',
    secondary: '#ffffff',
    glow: 'rgba(255, 56, 72, 0.62)',
    trail: '#ff4252',
  },
  {
    id: 'hero_bat',
    name: 'Ombre Nocturne',
    category: 'superhero',
    primary: '#191d2b',
    secondary: '#ffcf38',
    glow: 'rgba(255, 208, 56, 0.58)',
    trail: '#ffcf38',
  },
  {
    id: 'hero_iron',
    name: 'Armure Arc',
    category: 'superhero',
    primary: '#b81d24',
    secondary: '#5cf2ff',
    glow: 'rgba(92, 242, 255, 0.62)',
    trail: '#ffd452',
  },
  {
    id: 'hero_shield',
    name: 'Égide Étoilée',
    category: 'superhero',
    primary: '#1c4fb8',
    secondary: '#f5f8ff',
    glow: 'rgba(92, 162, 255, 0.6)',
    trail: '#e83846',
  },
  {
    id: 'hero_flash',
    name: 'Éclair Véloce',
    category: 'superhero',
    primary: '#d61e26',
    secondary: '#ffe036',
    glow: 'rgba(255, 214, 48, 0.66)',
    trail: '#ffe036',
  },
  {
    id: 'hero_solar',
    name: 'Aube d’Acier',
    category: 'superhero',
    primary: '#1a56c4',
    secondary: '#ff334b',
    glow: 'rgba(255, 82, 92, 0.58)',
    trail: '#4da2ff',
  },

  // === 6 MANGA / ANIME-INSPIRED SKINS ===
  {
    id: 'manga_saiyan',
    name: 'Guerrier Doré',
    category: 'manga',
    primary: '#ff8a14',
    secondary: '#ffe647',
    glow: 'rgba(255, 224, 62, 0.68)',
    trail: '#ffea5c',
  },
  {
    id: 'manga_fox',
    name: 'Shinobi Renard',
    category: 'manga',
    primary: '#f26a1b',
    secondary: '#ffdf4d',
    glow: 'rgba(255, 134, 48, 0.62)',
    trail: '#ff9638',
  },
  {
    id: 'manga_blade',
    name: 'Lame Émeraude',
    category: 'manga',
    primary: '#107a60',
    secondary: '#ff4f7a',
    glow: 'rgba(42, 232, 178, 0.62)',
    trail: '#38f0bc',
  },
  {
    id: 'manga_pirate',
    name: 'Chapeau de Paille',
    category: 'manga',
    primary: '#d9212a',
    secondary: '#ffd43b',
    glow: 'rgba(255, 212, 59, 0.6)',
    trail: '#ff525a',
  },
  {
    id: 'manga_titan',
    name: 'Éclaireur Libre',
    category: 'manga',
    primary: '#35543e',
    secondary: '#e8f5ff',
    glow: 'rgba(130, 220, 170, 0.56)',
    trail: '#88e0b2',
  },
  {
    id: 'manga_domain',
    name: 'Infini Azur',
    category: 'manga',
    primary: '#16112e',
    secondary: '#62e0ff',
    glow: 'rgba(98, 224, 255, 0.66)',
    trail: '#b07aff',
  },

  // === 6 VIDEO-GAME-INSPIRED SKINS ===
  {
    id: 'game_plumber',
    name: 'Plombier Étoile',
    category: 'videogame',
    primary: '#e02424',
    secondary: '#ffd83d',
    glow: 'rgba(255, 76, 76, 0.58)',
    trail: '#ffd83d',
  },
  {
    id: 'game_hyrule',
    name: 'Épée d’Émeraude',
    category: 'videogame',
    primary: '#158f48',
    secondary: '#ffe04d',
    glow: 'rgba(62, 235, 134, 0.6)',
    trail: '#ffe04d',
  },
  {
    id: 'game_sonic',
    name: 'Hérisson Turbo',
    category: 'videogame',
    primary: '#1562ff',
    secondary: '#ffe047',
    glow: 'rgba(66, 152, 255, 0.68)',
    trail: '#38a8ff',
  },
  {
    id: 'game_spartan',
    name: 'Spartiate Visière',
    category: 'videogame',
    primary: '#3c6e3b',
    secondary: '#ffaa1d',
    glow: 'rgba(255, 174, 48, 0.58)',
    trail: '#ffbb42',
  },
  {
    id: 'game_hollow',
    name: 'Chevalier Pâle',
    category: 'videogame',
    primary: '#f2f2f7',
    secondary: '#12101c',
    glow: 'rgba(218, 224, 255, 0.62)',
    trail: '#dce4ff',
  },
  {
    id: 'game_portal',
    name: 'Cube Compagnon',
    category: 'videogame',
    primary: '#b8bec7',
    secondary: '#ff6ec7',
    glow: 'rgba(255, 110, 199, 0.62)',
    trail: '#4de4ff',
  },
  // === COMPOSITEURS (6) ===
  {
    id: 'comp_beethoven',
    name: 'Beethoven Orage',
    category: 'composer',
    primary: '#1f2336',
    secondary: '#f5c542',
    glow: 'rgba(245, 197, 66, 0.62)',
    trail: '#f7d265',
  },
  {
    id: 'comp_mozart',
    name: 'Mozart Royal',
    category: 'composer',
    primary: '#7a1632',
    secondary: '#ffe29a',
    glow: 'rgba(255, 194, 102, 0.6)',
    trail: '#ffd56e',
  },
  {
    id: 'comp_chopin',
    name: 'Chopin Nocturne',
    category: 'composer',
    primary: '#1a274f',
    secondary: '#b8dcff',
    glow: 'rgba(138, 194, 255, 0.62)',
    trail: '#99cbff',
  },
  {
    id: 'comp_liszt',
    name: 'Liszt Virtuose',
    category: 'composer',
    primary: '#231336',
    secondary: '#ff70c8',
    glow: 'rgba(255, 92, 190, 0.64)',
    trail: '#ff66c4',
  },
  {
    id: 'comp_vivaldi',
    name: 'Vivaldi Saisons',
    category: 'composer',
    primary: '#164d36',
    secondary: '#ffb347',
    glow: 'rgba(255, 179, 71, 0.6)',
    trail: '#ffa733',
  },
  {
    id: 'comp_bach',
    name: 'Bach Fugue',
    category: 'composer',
    primary: '#2b1e14',
    secondary: '#e8c488',
    glow: 'rgba(232, 196, 136, 0.56)',
    trail: '#e2b974',
  },
  // === COSMIQUE (6) ===
  {
    id: 'cosmic_nebula',
    name: 'Nébuleuse Violette',
    category: 'cosmic',
    primary: '#26114f',
    secondary: '#f472b6',
    glow: 'rgba(217, 70, 239, 0.68)',
    trail: '#e879f9',
  },
  {
    id: 'cosmic_eclipse',
    name: 'Éclipse Solaire',
    category: 'cosmic',
    primary: '#090910',
    secondary: '#ffb703',
    glow: 'rgba(255, 183, 3, 0.72)',
    trail: '#fbbf24',
  },
  {
    id: 'cosmic_supernova',
    name: 'Supernova',
    category: 'cosmic',
    primary: '#3f0e40',
    secondary: '#38bdf8',
    glow: 'rgba(56, 189, 248, 0.7)',
    trail: '#7dd3fc',
  },
  {
    id: 'cosmic_comet',
    name: 'Comète Glaciale',
    category: 'cosmic',
    primary: '#0c2d48',
    secondary: '#7df9ff',
    glow: 'rgba(125, 249, 255, 0.68)',
    trail: '#67e8f9',
  },
  {
    id: 'cosmic_galaxy',
    name: 'Galaxie Spirale',
    category: 'cosmic',
    primary: '#111033',
    secondary: '#a78bfa',
    glow: 'rgba(167, 139, 250, 0.66)',
    trail: '#c4b5fd',
  },
  {
    id: 'cosmic_aurora',
    name: 'Aurore Boréale',
    category: 'cosmic',
    primary: '#0a2936',
    secondary: '#34d399',
    glow: 'rgba(52, 211, 153, 0.68)',
    trail: '#6ee7b7',
  },
  // === NOUVEAUX STYLES (8) ===
  {
    id: 'hero_thunder',
    name: 'Foudre Asgard',
    category: 'superhero',
    primary: '#1e3a5f',
    secondary: '#e0f2fe',
    glow: 'rgba(125, 211, 252, 0.7)',
    trail: '#38bdf8',
  },
  {
    id: 'manga_eclipse',
    name: 'Lame d’Éclipse',
    category: 'manga',
    primary: '#1a0c14',
    secondary: '#ff4265',
    glow: 'rgba(255, 66, 101, 0.68)',
    trail: '#fb7185',
  },
  {
    id: 'game_samurai',
    name: 'Samouraï Néon',
    category: 'videogame',
    primary: '#161124',
    secondary: '#00f5d4',
    glow: 'rgba(0, 245, 212, 0.66)',
    trail: '#2dd4bf',
  },
  {
    id: 'demon_eclipse',
    name: 'Démon d’Éclipse',
    category: 'demon',
    primary: '#18050a',
    secondary: '#ff8a00',
    glow: 'rgba(255, 115, 0, 0.7)',
    trail: '#fb923c',
  },
  {
    id: 'gold_emperor',
    name: 'Empereur d’Or',
    category: 'classic',
    primary: '#d4a017',
    secondary: '#fff7d1',
    glow: 'rgba(255, 215, 70, 0.72)',
    trail: '#fde047',
  },
  {
    id: 'cyber_neon',
    name: 'Cyber Néon',
    category: 'fun',
    primary: '#0b0e26',
    secondary: '#ff00e5',
    glow: 'rgba(255, 0, 229, 0.68)',
    trail: '#00f0ff',
  },
  {
    id: 'pixel_prism',
    name: 'Prisme Pixel',
    category: 'pixel',
    primary: '#1e1b4b',
    secondary: '#facc15',
    glow: 'rgba(250, 204, 21, 0.64)',
    trail: '#a855f7',
  },
  {
    id: 'fun_disco',
    name: 'Boule Disco',
    category: 'fun',
    primary: '#64748b',
    secondary: '#f8fafc',
    glow: 'rgba(248, 250, 252, 0.62)',
    trail: '#e879f9',
  },
];

let customSkinsRegistry: PlayerSkin[] = [];

export function setCustomSkinsRegistry(skins: PlayerSkin[]): void {
  customSkinsRegistry = Array.isArray(skins) ? skins : [];
}

export function getSkinById(
  id: SkinId,
  overrides?: Partial<Record<SkinId, SkinOverride>>
): PlayerSkin {
  const base =
    PLAYER_SKINS.find((s) => s.id === id) ??
    customSkinsRegistry.find((s) => s.id === id) ??
    PLAYER_SKINS[2];
  const ov = overrides?.[base.id];
  if (!ov) return base;
  const mergedDesign =
    ov.design || base.design ? { ...(base.design ?? {}), ...(ov.design ?? {}) } : undefined;
  return {
    ...base,
    name: ov.name ?? base.name,
    primary: ov.primary ?? base.primary,
    secondary: ov.secondary ?? base.secondary,
    glow: ov.glow ?? base.glow,
    trail: ov.trail ?? base.trail,
    eyeColor: ov.eyeColor ?? base.eyeColor,
    outlineColor: ov.outlineColor ?? base.outlineColor,
    auraStyle: ov.auraStyle ?? base.auraStyle,
    scaleMult: ov.scaleMult ?? base.scaleMult,
    design: mergedDesign,
  };
}

function drawRoundedSquare(
  ctx: CanvasRenderingContext2D,
  half: number,
  r: number
): void {
  ctx.beginPath();
  ctx.roundRect(-half, -half, half * 2, half * 2, r);
}

/**
 * Draws a crisp, bold vector cube face (ZERO shadowBlur for rock-solid 60 FPS on mobile!).
 */
export function drawCubeFace(
  ctx: CanvasRenderingContext2D,
  skin: PlayerSkin,
  size: number,
  withGlow = true
): void {
  const half = size / 2;
  const r = Math.max(2, size * 0.09);
  const shape = skin.design?.shape ?? 'rounded';
  const outlineScale = skin.design?.outlineWidth ?? 1;
  ctx.save();

  // Fast translucent outer halo (replaces expensive Gaussian shadowBlur!)
  if (withGlow) {
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = skin.glow;
    traceSkinShape(ctx, half + size * 0.09, r + 2, shape);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  // Subtle metallic gradient body
  const grad = ctx.createLinearGradient(-half, -half, half, half);
  grad.addColorStop(0, shadeColor(skin.primary, 18));
  grad.addColorStop(1, shadeColor(skin.primary, -30));
  traceSkinShape(ctx, half, r, shape);
  ctx.fillStyle = grad;
  ctx.fill();

  // Custom pattern / uploaded image clipped inside body shape
  drawCustomSkinPattern(ctx, skin, size);

  // Bold dark Geometry Dash outline (customizable via Admin Studio)
  if (outlineScale > 0.02) {
    traceSkinShape(ctx, half, r, shape);
    ctx.lineWidth = Math.max(0.8, size * 0.068 * outlineScale);
    ctx.strokeStyle = skin.outlineColor ?? '#090b0e';
    ctx.stroke();
  }

  // Inner glossy highlight bevel
  if (skin.design?.innerBevel !== false) {
    const bevelW = Math.max(1, size * 0.032);
    ctx.lineWidth = bevelW;
    ctx.strokeStyle = 'rgba(255,255,255,0.24)';
    traceSkinShape(ctx, half - bevelW * 1.4, Math.max(1, r - 1), shape);
    ctx.stroke();
  }

  // If custom eye/mouth/accessory layers are configured, draw them directly!
  if (drawCustomSkinFace(ctx, skin, size)) {
    ctx.restore();
    return;
  }

  const u = size / 40; // normalized unit

  switch (skin.id) {
    case 'demon': {
      ctx.strokeStyle = '#0b190d';
      ctx.lineWidth = 1.2 * u;
      [-1, 1].forEach((dir) => {
        ctx.beginPath();
        ctx.moveTo(dir * 13 * u, -9 * u);
        ctx.lineTo(dir * 3 * u, -4 * u);
        ctx.lineTo(dir * 10 * u, -1 * u);
        ctx.closePath();
        ctx.fillStyle = skin.secondary;
        ctx.fill();
        ctx.stroke();
      });
      ctx.beginPath();
      ctx.moveTo(-14 * u, 3 * u);
      ctx.quadraticCurveTo(0, 18 * u, 14 * u, 3 * u);
      ctx.quadraticCurveTo(0, 10 * u, -14 * u, 3 * u);
      ctx.closePath();
      ctx.fillStyle = skin.secondary;
      ctx.fill();
      ctx.strokeStyle = '#151c17';
      ctx.lineWidth = 1.5 * u;
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 3.5 * u, 5 * u);
        ctx.lineTo(i * 3.1 * u, 12.5 * u);
        ctx.stroke();
      }
      break;
    }

    case 'crimson_fang': {
      // Fierce slanted golden eyes + sharp white fangs inside dark mouth
      ctx.strokeStyle = '#1a0408';
      ctx.lineWidth = 1.8 * u;
      [-1, 1].forEach((dir) => {
        ctx.beginPath();
        ctx.moveTo(dir * 13.5 * u, -10.5 * u);
        ctx.lineTo(dir * 2.5 * u, -4.5 * u);
        ctx.lineTo(dir * 11 * u, -1.2 * u);
        ctx.closePath();
        ctx.fillStyle = skin.secondary;
        ctx.fill();
        ctx.stroke();
      });
      ctx.fillStyle = '#120306';
      ctx.beginPath();
      ctx.roundRect(-13 * u, 4 * u, 26 * u, 11 * u, 3 * u);
      ctx.fill();
      ctx.stroke();
      // 4 razor fangs
      ctx.fillStyle = '#ffffff';
      [-9.5, -3.5, 3.5, 9.5].forEach((fx) => {
        ctx.beginPath();
        ctx.moveTo((fx - 2.6) * u, 4.2 * u);
        ctx.lineTo((fx + 2.6) * u, 4.2 * u);
        ctx.lineTo(fx * u, 11.2 * u);
        ctx.closePath();
        ctx.fill();
      });
      [-6.5, 0, 6.5].forEach((fx) => {
        ctx.beginPath();
        ctx.moveTo((fx - 2.2) * u, 14.8 * u);
        ctx.lineTo((fx + 2.2) * u, 14.8 * u);
        ctx.lineTo(fx * u, 10.2 * u);
        ctx.closePath();
        ctx.fill();
      });
      break;
    }

    case 'shadow_reaper': {
      // Hollow skull mask with cyan glowing sockets
      ctx.fillStyle = '#e8f7ff';
      ctx.strokeStyle = '#090b0e';
      ctx.lineWidth = 1.9 * u;
      ctx.beginPath();
      ctx.roundRect(-13 * u, -12 * u, 26 * u, 20 * u, 7 * u);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#090b0e';
      ctx.fillRect(-7.5 * u, 6 * u, 15 * u, 9 * u);
      ctx.fillStyle = skin.secondary;
      ctx.beginPath();
      ctx.arc(-6.2 * u, -3.5 * u, 4.2 * u, 0, Math.PI * 2);
      ctx.arc(6.2 * u, -3.5 * u, 4.2 * u, 0, Math.PI * 2);
      ctx.fill();
      // Skull teeth bars
      ctx.fillStyle = '#e8f7ff';
      [-5, 0, 5].forEach((tx) => {
        ctx.fillRect((tx - 1.3) * u, 7.5 * u, 2.6 * u, 6.5 * u);
      });
      break;
    }

    case 'toxic_viper': {
      // Slanted neon eyes with vertical slit pupils + jagged venomous grin
      [-1, 1].forEach((dir) => {
        ctx.beginPath();
        ctx.moveTo(dir * 13.5 * u, -9.5 * u);
        ctx.lineTo(dir * 2.8 * u, -3.5 * u);
        ctx.lineTo(dir * 9.5 * u, -0.5 * u);
        ctx.lineTo(dir * 13.5 * u, -3 * u);
        ctx.closePath();
        ctx.fillStyle = skin.secondary;
        ctx.fill();
        ctx.strokeStyle = '#09140a';
        ctx.lineWidth = 1.7 * u;
        ctx.stroke();
        // Slit pupil
        ctx.fillStyle = '#09140a';
        ctx.fillRect(dir * 7.8 * u - 1 * u, -7.2 * u, 2 * u, 5.2 * u);
      });
      // Striped jaw
      ctx.fillStyle = '#09140a';
      ctx.fillRect(-13 * u, 5 * u, 26 * u, 9 * u);
      ctx.fillStyle = skin.secondary;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo((i * 5 - 2) * u, 5 * u);
        ctx.lineTo((i * 5 + 2) * u, 5 * u);
        ctx.lineTo((i * 5) * u, 11 * u);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }

    case 'magma_beast': {
      // Lava cracks + fiery triangle eyes + molten maw
      ctx.strokeStyle = skin.secondary;
      ctx.lineWidth = 2.1 * u;
      ctx.beginPath();
      ctx.moveTo(-16 * u, -16 * u);
      ctx.lineTo(-9 * u, -10 * u);
      ctx.moveTo(16 * u, -14 * u);
      ctx.lineTo(9 * u, -9 * u);
      ctx.moveTo(-15 * u, 13 * u);
      ctx.lineTo(-9 * u, 10 * u);
      ctx.moveTo(16 * u, 14 * u);
      ctx.lineTo(10 * u, 10 * u);
      ctx.stroke();
      [-1, 1].forEach((dir) => {
        ctx.beginPath();
        ctx.moveTo(dir * 12 * u, -9 * u);
        ctx.lineTo(dir * 2.5 * u, -3.5 * u);
        ctx.lineTo(dir * 11 * u, -0.2 * u);
        ctx.closePath();
        ctx.fillStyle = '#ffe159';
        ctx.fill();
        ctx.strokeStyle = skin.secondary;
        ctx.lineWidth = 1.6 * u;
        ctx.stroke();
      });
      ctx.beginPath();
      ctx.moveTo(-12 * u, 5 * u);
      ctx.lineTo(-6 * u, 13 * u);
      ctx.lineTo(0, 6 * u);
      ctx.lineTo(6 * u, 13 * u);
      ctx.lineTo(12 * u, 5 * u);
      ctx.lineTo(9 * u, 15 * u);
      ctx.lineTo(0, 10 * u);
      ctx.lineTo(-9 * u, 15 * u);
      ctx.closePath();
      ctx.fillStyle = skin.secondary;
      ctx.fill();
      break;
    }

    case 'phantom_blaze': {
      // Flame brow eyes + eerie smiling crescent
      [-1, 1].forEach((dir) => {
        ctx.beginPath();
        ctx.moveTo(dir * 12.5 * u, -10.5 * u);
        ctx.quadraticCurveTo(dir * 6 * u, -8 * u, dir * 3 * u, -2 * u);
        ctx.lineTo(dir * 11 * u, -1.5 * u);
        ctx.closePath();
        ctx.fillStyle = skin.secondary;
        ctx.fill();
        ctx.strokeStyle = '#090b24';
        ctx.lineWidth = 1.7 * u;
        ctx.stroke();
      });
      ctx.beginPath();
      ctx.moveTo(-13 * u, 4 * u);
      ctx.quadraticCurveTo(0, 17 * u, 13 * u, 4 * u);
      ctx.quadraticCurveTo(0, 9.5 * u, -13 * u, 4 * u);
      ctx.closePath();
      ctx.fillStyle = '#e8faff';
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'void_king': {
      // Golden jagged crown + glowing ruby demon eyes + smirk
      ctx.fillStyle = '#ffd54a';
      ctx.strokeStyle = '#090512';
      ctx.lineWidth = 1.6 * u;
      ctx.beginPath();
      ctx.moveTo(-12 * u, -6 * u);
      ctx.lineTo(-12 * u, -14.5 * u);
      ctx.lineTo(-6 * u, -10 * u);
      ctx.lineTo(0, -16 * u);
      ctx.lineTo(6 * u, -10 * u);
      ctx.lineTo(12 * u, -14.5 * u);
      ctx.lineTo(12 * u, -6 * u);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      [-1, 1].forEach((dir) => {
        ctx.beginPath();
        ctx.moveTo(dir * 12 * u, -2 * u);
        ctx.lineTo(dir * 3 * u, 2 * u);
        ctx.lineTo(dir * 10 * u, 4.5 * u);
        ctx.closePath();
        ctx.fillStyle = skin.secondary;
        ctx.fill();
      });
      ctx.strokeStyle = '#ffd54a';
      ctx.lineWidth = 2.6 * u;
      ctx.beginPath();
      ctx.moveTo(-10 * u, 11 * u);
      ctx.quadraticCurveTo(0, 15.5 * u, 10 * u, 10.5 * u);
      ctx.stroke();
      break;
    }

    case 'goofy': {
      const drawEye = (cx: number) => {
        ctx.beginPath();
        ctx.arc(cx, -5 * u, 7.2 * u, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.lineWidth = 2 * u;
        ctx.strokeStyle = '#090b0e';
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx + 0.8 * u, -4.5 * u, 2.5 * u, 0, Math.PI * 2);
        ctx.fillStyle = '#090b0e';
        ctx.fill();
      };
      drawEye(-8.5 * u);
      drawEye(8.5 * u);
      ctx.fillStyle = '#090b0e';
      ctx.fillRect(-14 * u, 5.5 * u, 28 * u, 10 * u);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(-13 * u, 5.5 * u);
      for (let i = 0; i < 6; i++) {
        const x0 = -13 * u + i * 4.33 * u;
        ctx.lineTo(x0 + 2.16 * u, 10.2 * u);
        ctx.lineTo(x0 + 4.33 * u, 5.5 * u);
      }
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-13 * u, 15.5 * u);
      for (let i = 0; i < 6; i++) {
        const x0 = -13 * u + i * 4.33 * u;
        ctx.lineTo(x0 + 2.16 * u, 10.8 * u);
        ctx.lineTo(x0 + 4.33 * u, 15.5 * u);
      }
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'cheshire_pink': {
      // Spiral/ring wide eyes + massive cat grin
      [-8.5, 8.5].forEach((cx) => {
        ctx.beginPath();
        ctx.arc(cx * u, -6 * u, 5.8 * u, 0, Math.PI * 2);
        ctx.fillStyle = skin.secondary;
        ctx.fill();
        ctx.strokeStyle = '#1f0518';
        ctx.lineWidth = 1.9 * u;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx * u, -6 * u, 2.2 * u, 0, Math.PI * 2);
        ctx.fillStyle = '#1f0518';
        ctx.fill();
      });
      ctx.beginPath();
      ctx.moveTo(-14.5 * u, 3 * u);
      ctx.quadraticCurveTo(0, 19 * u, 14.5 * u, 3 * u);
      ctx.quadraticCurveTo(0, 10.5 * u, -14.5 * u, 3 * u);
      ctx.closePath();
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.strokeStyle = '#1f0518';
      ctx.lineWidth = 1.7 * u;
      ctx.stroke();
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 3.8 * u, 6.2 * u);
        ctx.lineTo(i * 3.3 * u, 13 * u);
        ctx.stroke();
      }
      break;
    }

    case 'jester_gold': {
      // One giant eye, one winking X eye + cheeky wide mouth
      ctx.beginPath();
      ctx.arc(-8 * u, -5.5 * u, 6.5 * u, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.strokeStyle = '#181002';
      ctx.lineWidth = 2 * u;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-7 * u, -5.5 * u, 2.6 * u, 0, Math.PI * 2);
      ctx.fillStyle = '#181002';
      ctx.fill();
      // X winking right eye
      ctx.strokeStyle = '#181002';
      ctx.lineWidth = 3.2 * u;
      ctx.beginPath();
      ctx.moveTo(4 * u, -9.5 * u);
      ctx.lineTo(12 * u, -1.5 * u);
      ctx.moveTo(12 * u, -9.5 * u);
      ctx.lineTo(4 * u, -1.5 * u);
      ctx.stroke();
      // Cheeky toothy grin
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#181002';
      ctx.lineWidth = 2 * u;
      ctx.beginPath();
      ctx.roundRect(-12 * u, 5 * u, 24 * u, 8.5 * u, 3 * u);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-12 * u, 9.2 * u);
      ctx.lineTo(12 * u, 9.2 * u);
      ctx.moveTo(-4 * u, 5 * u);
      ctx.lineTo(-4 * u, 13.5 * u);
      ctx.moveTo(4 * u, 5 * u);
      ctx.lineTo(4 * u, 13.5 * u);
      ctx.stroke();
      break;
    }

    case 'cyclops_teal': {
      // Single giant glowing eye + shark zigzag smile
      ctx.beginPath();
      ctx.arc(0, -5.5 * u, 8.6 * u, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.strokeStyle = '#071a18';
      ctx.lineWidth = 2.2 * u;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -5.5 * u, 4.1 * u, 0, Math.PI * 2);
      ctx.fillStyle = '#ff3d6e';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, -5.5 * u, 2 * u, 0, Math.PI * 2);
      ctx.fillStyle = '#071a18';
      ctx.fill();
      ctx.fillStyle = skin.secondary;
      ctx.strokeStyle = '#071a18';
      ctx.lineWidth = 1.8 * u;
      ctx.beginPath();
      ctx.moveTo(-12 * u, 6.5 * u);
      ctx.lineTo(-7 * u, 11.5 * u);
      ctx.lineTo(-2 * u, 6.5 * u);
      ctx.lineTo(3 * u, 11.5 * u);
      ctx.lineTo(8 * u, 6.5 * u);
      ctx.lineTo(12 * u, 11.5 * u);
      ctx.lineTo(10 * u, 14.5 * u);
      ctx.lineTo(-10 * u, 14.5 * u);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'mad_pumpkin': {
      // Glowing jack-o'-lantern face
      ctx.fillStyle = skin.secondary;
      ctx.strokeStyle = '#240b00';
      ctx.lineWidth = 1.6 * u;
      [-1, 1].forEach((dir) => {
        ctx.beginPath();
        ctx.moveTo(dir * 13 * u, -2 * u);
        ctx.lineTo(dir * 8 * u, -10.5 * u);
        ctx.lineTo(dir * 3 * u, -2 * u);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });
      // Nose
      ctx.beginPath();
      ctx.moveTo(0, -1.5 * u);
      ctx.lineTo(-2.5 * u, 2.5 * u);
      ctx.lineTo(2.5 * u, 2.5 * u);
      ctx.closePath();
      ctx.fill();
      // Carved grin
      ctx.beginPath();
      ctx.moveTo(-13 * u, 6 * u);
      ctx.lineTo(-7 * u, 11 * u);
      ctx.lineTo(-3 * u, 7.5 * u);
      ctx.lineTo(0, 12 * u);
      ctx.lineTo(3 * u, 7.5 * u);
      ctx.lineTo(7 * u, 11 * u);
      ctx.lineTo(13 * u, 6 * u);
      ctx.lineTo(10 * u, 14.5 * u);
      ctx.lineTo(-10 * u, 14.5 * u);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'slimy_acid': {
      // Glossy slime drips + cute giant bubbly eyes + O mouth
      ctx.fillStyle = 'rgba(255,255,255,0.34)';
      ctx.beginPath();
      ctx.roundRect(-14 * u, -15 * u, 10 * u, 5 * u, 2.5 * u);
      ctx.fill();
      [-8, 8].forEach((cx) => {
        ctx.beginPath();
        ctx.arc(cx * u, -4 * u, 6.2 * u, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.strokeStyle = '#122905';
        ctx.lineWidth = 2 * u;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx * u, -3.5 * u, 3 * u, 0, Math.PI * 2);
        ctx.fillStyle = '#122905';
        ctx.fill();
        ctx.beginPath();
        ctx.arc((cx - 1.2) * u, -5 * u, 1.2 * u, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
      });
      ctx.beginPath();
      ctx.ellipse(0, 9.5 * u, 6 * u, 4.5 * u, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#122905';
      ctx.fill();
      ctx.strokeStyle = '#d8ff99';
      ctx.lineWidth = 1.4 * u;
      ctx.stroke();
      break;
    }

    case 'frost': {
      const eye = (dir: number) => {
        ctx.beginPath();
        ctx.moveTo(dir * 13 * u, -10 * u);
        ctx.lineTo(dir * 3 * u, -4 * u);
        ctx.lineTo(dir * 10 * u, -0.5 * u);
        ctx.lineTo(dir * 13.5 * u, -4 * u);
        ctx.closePath();
        ctx.fillStyle = '#eefaff';
        ctx.fill();
        ctx.lineWidth = 1.9 * u;
        ctx.strokeStyle = '#08131d';
        ctx.stroke();
      };
      eye(-1);
      eye(1);
      ctx.beginPath();
      ctx.moveTo(-12 * u, 6 * u);
      ctx.lineTo(-8 * u, 11 * u);
      ctx.lineTo(-4 * u, 6 * u);
      ctx.lineTo(0, 11 * u);
      ctx.lineTo(4 * u, 6 * u);
      ctx.lineTo(8 * u, 11 * u);
      ctx.lineTo(12 * u, 6 * u);
      ctx.lineTo(10 * u, 14 * u);
      ctx.lineTo(6 * u, 10 * u);
      ctx.lineTo(2 * u, 14.5 * u);
      ctx.lineTo(-2 * u, 10 * u);
      ctx.lineTo(-6 * u, 14.5 * u);
      ctx.lineTo(-10 * u, 10 * u);
      ctx.closePath();
      ctx.fillStyle = '#eefaff';
      ctx.fill();
      ctx.lineWidth = 1.7 * u;
      ctx.strokeStyle = '#08131d';
      ctx.stroke();
      break;
    }

    case 'bolt': {
      const eye = (dir: number) => {
        ctx.beginPath();
        ctx.moveTo(dir * 12.5 * u, -9.5 * u);
        ctx.lineTo(dir * 3.5 * u, -4 * u);
        ctx.lineTo(dir * 11 * u, -1 * u);
        ctx.closePath();
        ctx.fillStyle = skin.secondary;
        ctx.fill();
        ctx.lineWidth = 2 * u;
        ctx.strokeStyle = '#111418';
        ctx.stroke();
      };
      eye(-1);
      eye(1);
      ctx.beginPath();
      ctx.moveTo(-12.5 * u, 5.5 * u);
      ctx.lineTo(-7.5 * u, 10.5 * u);
      ctx.lineTo(-2.5 * u, 5.5 * u);
      ctx.lineTo(2.5 * u, 10.5 * u);
      ctx.lineTo(7.5 * u, 5.5 * u);
      ctx.lineTo(12.5 * u, 10.5 * u);
      ctx.lineTo(10.5 * u, 14 * u);
      ctx.lineTo(7 * u, 10 * u);
      ctx.lineTo(2.5 * u, 14.5 * u);
      ctx.lineTo(-2.5 * u, 10 * u);
      ctx.lineTo(-7.5 * u, 14.5 * u);
      ctx.lineTo(-11.5 * u, 10 * u);
      ctx.closePath();
      ctx.fillStyle = skin.secondary;
      ctx.fill();
      ctx.lineWidth = 1.8 * u;
      ctx.strokeStyle = '#111418';
      ctx.stroke();
      break;
    }

    case 'automaton': {
      [-8.2, 8.2].forEach((cx) => {
        ctx.beginPath();
        ctx.arc(cx * u, -5.5 * u, 4.8 * u, 0, Math.PI * 2);
        ctx.fillStyle = skin.secondary;
        ctx.fill();
        ctx.lineWidth = 2.1 * u;
        ctx.strokeStyle = '#0f0909';
        ctx.stroke();
      });
      ctx.fillStyle = skin.secondary;
      ctx.strokeStyle = '#0f0909';
      ctx.lineWidth = 2 * u;
      ctx.beginPath();
      ctx.roundRect(-12 * u, 5 * u, 24 * u, 7.2 * u, 1.5 * u);
      ctx.fill();
      ctx.stroke();
      [-7, 0, 7].forEach((sx) => {
        ctx.beginPath();
        ctx.moveTo(sx * u, 2.5 * u);
        ctx.lineTo(sx * u, 14.5 * u);
        ctx.stroke();
      });
      break;
    }

    case 'cyber_visor': {
      // Sleek futuristic neon visor + audio equalizer mouth
      ctx.fillStyle = '#070f21';
      ctx.strokeStyle = skin.secondary;
      ctx.lineWidth = 1.8 * u;
      ctx.beginPath();
      ctx.roundRect(-15 * u, -9.5 * u, 30 * u, 10 * u, 3.5 * u);
      ctx.fill();
      ctx.stroke();
      // Glowing visor bar
      ctx.fillStyle = skin.secondary;
      ctx.fillRect(-11 * u, -6.5 * u, 22 * u, 4 * u);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-9 * u, -6 * u, 8 * u, 1.8 * u);
      // Equalizer mouth bars
      [-9, -4.5, 0, 4.5, 9].forEach((bx, idx) => {
        const bh = (idx === 2 ? 7 : idx % 2 === 1 ? 5.5 : 3.5) * u;
        ctx.fillStyle = skin.secondary;
        ctx.fillRect((bx - 1.6) * u, 9.5 * u - bh / 2, 3.2 * u, bh);
      });
      break;
    }

    case 'emerald_knight': {
      // Bold gold T-visor knight helmet
      ctx.fillStyle = '#091f14';
      ctx.strokeStyle = skin.secondary;
      ctx.lineWidth = 2.2 * u;
      ctx.beginPath();
      ctx.moveTo(-14 * u, -8 * u);
      ctx.lineTo(14 * u, -8 * u);
      ctx.lineTo(14 * u, -1 * u);
      ctx.lineTo(4 * u, -1 * u);
      ctx.lineTo(4 * u, 13 * u);
      ctx.lineTo(-4 * u, 13 * u);
      ctx.lineTo(-4 * u, -1 * u);
      ctx.lineTo(-14 * u, -1 * u);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Glowing eye slits inside visor
      ctx.fillStyle = '#7dffbf';
      ctx.fillRect(-11 * u, -5.8 * u, 6.5 * u, 2.6 * u);
      ctx.fillRect(4.5 * u, -5.8 * u, 6.5 * u, 2.6 * u);
      break;
    }

    case 'sakura_zen': {
      // Soft headband + happy closed arched eyes + rosy cheeks
      ctx.fillStyle = skin.secondary;
      ctx.fillRect(-half + 2, -13.5 * u, size - 4, 4.2 * u);
      ctx.strokeStyle = '#3b0f26';
      ctx.lineWidth = 2.4 * u;
      ctx.lineCap = 'round';
      [-8, 8].forEach((cx) => {
        ctx.beginPath();
        ctx.arc(cx * u, -1.5 * u, 4.2 * u, Math.PI * 1.12, Math.PI * 1.88);
        ctx.stroke();
      });
      // Cheeks
      ctx.fillStyle = '#ff4f9e';
      ctx.beginPath();
      ctx.arc(-11 * u, 5 * u, 3 * u, 0, Math.PI * 2);
      ctx.arc(11 * u, 5 * u, 3 * u, 0, Math.PI * 2);
      ctx.fill();
      // Gentle smile
      ctx.beginPath();
      ctx.arc(0, 5.5 * u, 5 * u, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
      break;
    }

    case 'solar_flare': {
      // Radiant inner cross + gleaming core diamond
      ctx.fillStyle = skin.secondary;
      ctx.strokeStyle = '#291502';
      ctx.lineWidth = 2 * u;
      ctx.beginPath();
      ctx.moveTo(0, -14 * u);
      ctx.lineTo(4.5 * u, -4.5 * u);
      ctx.lineTo(14 * u, 0);
      ctx.lineTo(4.5 * u, 4.5 * u);
      ctx.lineTo(0, 14 * u);
      ctx.lineTo(-4.5 * u, 4.5 * u);
      ctx.lineTo(-14 * u, 0);
      ctx.lineTo(-4.5 * u, -4.5 * u);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 4.6 * u, 0, Math.PI * 2);
      ctx.fillStyle = '#ff6d00';
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'cobalt_ninja': {
      // Dramatic red ninja headband + sharp narrow eyes
      ctx.fillStyle = skin.secondary;
      ctx.strokeStyle = '#090b0e';
      ctx.lineWidth = 1.8 * u;
      ctx.fillRect(-half + 2, -11.5 * u, size - 4, 6.2 * u);
      ctx.strokeRect(-half + 2, -11.5 * u, size - 4, 6.2 * u);
      // Dark eye mask slit
      ctx.fillStyle = '#081229';
      ctx.fillRect(-14 * u, -2 * u, 28 * u, 9.5 * u);
      // Fierce bright eyes
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(-11.5 * u, 0.5 * u);
      ctx.lineTo(-3.5 * u, 2.5 * u);
      ctx.lineTo(-10 * u, 5 * u);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(11.5 * u, 0.5 * u);
      ctx.lineTo(3.5 * u, 2.5 * u);
      ctx.lineTo(10 * u, 5 * u);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'pixel_green': {
      ctx.fillStyle = '#0a1409';
      ctx.fillRect(-12 * u, -10 * u, 8.5 * u, 8.5 * u);
      ctx.fillRect(3.5 * u, -10 * u, 8.5 * u, 8.5 * u);
      ctx.fillRect(-4 * u, -2 * u, 8 * u, 8 * u);
      ctx.fillRect(-9 * u, 3 * u, 5.5 * u, 12 * u);
      ctx.fillRect(3.5 * u, 3 * u, 5.5 * u, 12 * u);
      ctx.fillRect(-4 * u, 3 * u, 8 * u, 6.5 * u);
      break;
    }

    case 'pixel_tnt': {
      // Classic TNT band with bold pixel letters
      ctx.fillStyle = skin.secondary;
      ctx.fillRect(-half + 3, -7 * u, size - 6, 14 * u);
      ctx.strokeStyle = '#090b0e';
      ctx.lineWidth = 1.8 * u;
      ctx.strokeRect(-half + 3, -7 * u, size - 6, 14 * u);
      ctx.fillStyle = '#141414';
      // T
      ctx.fillRect(-13 * u, -4 * u, 7 * u, 2.4 * u);
      ctx.fillRect(-10.7 * u, -4 * u, 2.4 * u, 8.5 * u);
      // N
      ctx.fillRect(-3.8 * u, -4 * u, 2.2 * u, 8.5 * u);
      ctx.fillRect(1.6 * u, -4 * u, 2.2 * u, 8.5 * u);
      ctx.fillRect(-1.8 * u, -2 * u, 3.6 * u, 3.2 * u);
      // T
      ctx.fillRect(6 * u, -4 * u, 7 * u, 2.4 * u);
      ctx.fillRect(8.3 * u, -4 * u, 2.4 * u, 8.5 * u);
      break;
    }

    case 'pixel_end': {
      // Glowing magenta Enderman pixel eyes
      ctx.fillStyle = '#10071c';
      ctx.fillRect(-15 * u, -4 * u, 30 * u, 7.5 * u);
      ctx.fillStyle = skin.secondary;
      ctx.fillRect(-13 * u, -2.5 * u, 10 * u, 4.5 * u);
      ctx.fillRect(3 * u, -2.5 * u, 10 * u, 4.5 * u);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-9.5 * u, -1.5 * u, 3.5 * u, 2.5 * u);
      ctx.fillRect(6 * u, -1.5 * u, 3.5 * u, 2.5 * u);
      break;
    }

    case 'pixel_gold': {
      // Retro pixel golden block with square dark eyes & stair smile
      ctx.fillStyle = skin.secondary;
      ctx.fillRect(-11 * u, -9 * u, 6.5 * u, 6.5 * u);
      ctx.fillRect(4.5 * u, -9 * u, 6.5 * u, 6.5 * u);
      ctx.fillRect(-11 * u, 4 * u, 4.5 * u, 4.5 * u);
      ctx.fillRect(6.5 * u, 4 * u, 4.5 * u, 4.5 * u);
      ctx.fillRect(-6.5 * u, 8 * u, 13 * u, 4.5 * u);
      break;
    }

    case 'pixel_ice': {
      // Frosty pixel visor + crystal corner bits
      ctx.fillStyle = skin.secondary;
      ctx.fillRect(-12 * u, -9 * u, 8 * u, 6.5 * u);
      ctx.fillRect(4 * u, -9 * u, 8 * u, 6.5 * u);
      ctx.fillRect(-4 * u, -3 * u, 8 * u, 5 * u);
      ctx.fillRect(-10 * u, 6 * u, 20 * u, 4.5 * u);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-10 * u, -7.5 * u, 3 * u, 2.5 * u);
      ctx.fillRect(6 * u, -7.5 * u, 3 * u, 2.5 * u);
      break;
    }

    case 'rush_e_sovereign': {
      // 2ND LEGENDARY SKIN: Obsidian crimson + molten gold piano-key visor, jagged crown, glowing E emblem!
      const eGrad = ctx.createLinearGradient(-half, -half, half, half);
      eGrad.addColorStop(0, '#ffea70');
      eGrad.addColorStop(0.5, '#ff2f55');
      eGrad.addColorStop(1, '#ffaa00');
      // Blazing outer frame
      ctx.strokeStyle = eGrad;
      ctx.lineWidth = 2.8 * u;
      ctx.beginPath();
      ctx.roundRect(-half + 1.5 * u, -half + 1.5 * u, size - 3 * u, size - 3 * u, r);
      ctx.stroke();
      // Piano key strip along bottom edge
      const kw = (size - 8 * u) / 6;
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#fff6d6' : '#180710';
        ctx.fillRect(-half + 4 * u + i * kw, half - 9.5 * u, kw - 0.6 * u, 6.2 * u);
      }
      // Dark OLED monitor face inside
      ctx.fillStyle = '#090208';
      ctx.strokeStyle = '#ff2f55';
      ctx.lineWidth = 1.4 * u;
      ctx.beginPath();
      ctx.roundRect(-14 * u, -12 * u, 28 * u, 19 * u, 3.5 * u);
      ctx.fill();
      ctx.stroke();
      // Glowing blazing crimson slanted eyes + golden 'E' rune spark
      ctx.fillStyle = '#ff2f55';
      ctx.beginPath();
      ctx.moveTo(-11 * u, -5 * u);
      ctx.lineTo(-2.5 * u, -8.5 * u);
      ctx.lineTo(-3.5 * u, -1.5 * u);
      ctx.lineTo(-10.5 * u, -1 * u);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(11 * u, -5 * u);
      ctx.lineTo(2.5 * u, -8.5 * u);
      ctx.lineTo(3.5 * u, -1.5 * u);
      ctx.lineTo(10.5 * u, -1 * u);
      ctx.closePath();
      ctx.fill();
      // Crisp bright pupil glint
      ctx.fillStyle = '#fff1a8';
      ctx.beginPath();
      ctx.arc(-6.2 * u, -4.4 * u, 1.5 * u, 0, Math.PI * 2);
      ctx.arc(6.2 * u, -4.4 * u, 1.5 * u, 0, Math.PI * 2);
      ctx.fill();
      // Bold glowing "E" monogram at center cheek
      ctx.fillStyle = '#ffd84a';
      ctx.font = `900 ${Math.round(9.5 * u)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('E', 0, 3 * u);
      // Floating mini crown crest along top
      ctx.fillStyle = eGrad;
      ctx.beginPath();
      ctx.moveTo(-10 * u, -12 * u);
      ctx.lineTo(-8 * u, -17.5 * u);
      ctx.lineTo(-3.5 * u, -13.5 * u);
      ctx.lineTo(0, -18.5 * u);
      ctx.lineTo(3.5 * u, -13.5 * u);
      ctx.lineTo(8 * u, -17.5 * u);
      ctx.lineTo(10 * u, -12 * u);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'maestro_sovereign': {
      // ULTRA-EXCLUSIVE: Regal obsidian + molten gold lattice, prism diamond eyes, crown crest & harmonic core
      const goldGrad = ctx.createLinearGradient(-half, -half, half, half);
      goldGrad.addColorStop(0, '#fff2ad');
      goldGrad.addColorStop(0.5, '#f5b82e');
      goldGrad.addColorStop(1, '#fff2ad');
      // Outer ornate gold bevel frame
      ctx.strokeStyle = goldGrad;
      ctx.lineWidth = 2.6 * u;
      ctx.beginPath();
      ctx.roundRect(-half + 1.5 * u, -half + 1.5 * u, size - 3 * u, size - 3 * u, r);
      ctx.stroke();
      // Inner obsidian diamond chamber
      ctx.fillStyle = '#090616';
      ctx.strokeStyle = '#6fe6ff';
      ctx.lineWidth = 1.4 * u;
      ctx.beginPath();
      ctx.moveTo(0, -14.5 * u);
      ctx.lineTo(14.5 * u, 0);
      ctx.lineTo(0, 14.5 * u);
      ctx.lineTo(-14.5 * u, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Crown spikes rising inside top crest
      ctx.fillStyle = goldGrad;
      ctx.strokeStyle = '#090616';
      ctx.lineWidth = 1.1 * u;
      ctx.beginPath();
      ctx.moveTo(-11 * u, -10.5 * u);
      ctx.lineTo(-8 * u, -16 * u);
      ctx.lineTo(-3.5 * u, -12 * u);
      ctx.lineTo(0, -17.2 * u);
      ctx.lineTo(3.5 * u, -12 * u);
      ctx.lineTo(8 * u, -16 * u);
      ctx.lineTo(11 * u, -10.5 * u);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Radiant prism diamond eyes (fierce regal stare)
      [-7.2, 7.2].forEach((ex, idx) => {
        ctx.fillStyle = idx === 0 ? '#78f0ff' : '#ffe47a';
        ctx.beginPath();
        ctx.moveTo(ex * u - 4.8 * u, -2.5 * u);
        ctx.lineTo(ex * u, -6.5 * u);
        ctx.lineTo(ex * u + 4.8 * u, -2.5 * u);
        ctx.lineTo(ex * u, 1.5 * u);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ex * u, -2.5 * u, 1.6 * u, 0, Math.PI * 2);
        ctx.fill();
      });
      // Golden harmonic smile / treble wave
      ctx.strokeStyle = goldGrad;
      ctx.lineWidth = 2.2 * u;
      ctx.beginPath();
      ctx.moveTo(-10 * u, 7.5 * u);
      ctx.quadraticCurveTo(-5 * u, 4 * u, 0, 8.5 * u);
      ctx.quadraticCurveTo(5 * u, 13 * u, 10 * u, 7.5 * u);
      ctx.stroke();
      // Glowing center jewel
      ctx.fillStyle = '#ff68b4';
      ctx.beginPath();
      ctx.moveTo(0, 2 * u);
      ctx.lineTo(3 * u, 5 * u);
      ctx.lineTo(0, 8 * u);
      ctx.lineTo(-3 * u, 5 * u);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'moonlight_phantom':
    case 'cathedral_gold':
    case 'crimson_rose':
    case 'clockwork_archon':
    case 'chopin_nocturne':
    case 'inferno_toccata':
    case 'glacier_requiem':
    case 'emerald_baroque':
    case 'violet_organ':
    case 'celestial_symphony': {
      drawExclusiveCubeFace(ctx, skin.id, half, size, r, u);
      break;
    }

    // --- SUPERHEROES ---
    case 'hero_arachnid': {
      // Subtle web lines
      ctx.strokeStyle = '#180508';
      ctx.lineWidth = 1.2 * u;
      ctx.beginPath();
      ctx.moveTo(0, -half + 2);
      ctx.lineTo(0, half - 2);
      ctx.moveTo(-half + 2, 0);
      ctx.lineTo(half - 2, 0);
      ctx.moveTo(-half + 3, -half + 3);
      ctx.lineTo(half - 3, half - 3);
      ctx.moveTo(half - 3, -half + 3);
      ctx.lineTo(-half + 3, half - 3);
      ctx.stroke();
      // Expressive bold white triangular lenses with thick black rims
      [-1, 1].forEach((dir) => {
        ctx.beginPath();
        ctx.moveTo(dir * 14 * u, -9 * u);
        ctx.quadraticCurveTo(dir * 13 * u, 4 * u, dir * 2.5 * u, 3 * u);
        ctx.quadraticCurveTo(dir * 4 * u, -6 * u, dir * 14 * u, -9 * u);
        ctx.closePath();
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.lineWidth = 2.8 * u;
        ctx.strokeStyle = '#0a0a0d';
        ctx.stroke();
      });
      break;
    }

    case 'hero_bat': {
      // Pointed cowl ears silhouette & stern glowing white eyes + gold emblem mouth
      ctx.fillStyle = '#0b0e17';
      ctx.beginPath();
      ctx.moveTo(-half + 2, -14 * u);
      ctx.lineTo(-10 * u, -7 * u);
      ctx.lineTo(10 * u, -7 * u);
      ctx.lineTo(half - 2, -14 * u);
      ctx.lineTo(half - 2, 2 * u);
      ctx.lineTo(-half + 2, 2 * u);
      ctx.closePath();
      ctx.fill();
      [-1, 1].forEach((dir) => {
        ctx.fillStyle = '#f5faff';
        ctx.beginPath();
        ctx.moveTo(dir * 12 * u, -5 * u);
        ctx.lineTo(dir * 3 * u, -1.5 * u);
        ctx.lineTo(dir * 11 * u, 0.5 * u);
        ctx.closePath();
        ctx.fill();
      });
      // Golden oval chest badge
      ctx.fillStyle = skin.secondary;
      ctx.strokeStyle = '#090b0e';
      ctx.lineWidth = 1.6 * u;
      ctx.beginPath();
      ctx.ellipse(0, 9.5 * u, 11.5 * u, 5.2 * u, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Wing mark inside oval
      ctx.fillStyle = '#090b0e';
      ctx.beginPath();
      ctx.moveTo(-8.5 * u, 9.5 * u);
      ctx.lineTo(-3.5 * u, 6.5 * u);
      ctx.lineTo(0, 8.2 * u);
      ctx.lineTo(3.5 * u, 6.5 * u);
      ctx.lineTo(8.5 * u, 9.5 * u);
      ctx.lineTo(4 * u, 12.2 * u);
      ctx.lineTo(0, 10.6 * u);
      ctx.lineTo(-4 * u, 12.2 * u);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'hero_iron': {
      // Gold faceplate + glowing cyan reactor eyes & jaw vent
      ctx.fillStyle = '#ffd238';
      ctx.strokeStyle = '#180508';
      ctx.lineWidth = 1.8 * u;
      ctx.beginPath();
      ctx.roundRect(-13 * u, -12 * u, 26 * u, 24 * u, 4 * u);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = skin.secondary;
      ctx.fillRect(-10.5 * u, -4 * u, 7.5 * u, 3.6 * u);
      ctx.fillRect(3 * u, -4 * u, 7.5 * u, 3.6 * u);
      ctx.strokeRect(-10.5 * u, -4 * u, 7.5 * u, 3.6 * u);
      ctx.strokeRect(3 * u, -4 * u, 7.5 * u, 3.6 * u);
      // Glowing arc chin bar
      ctx.fillStyle = '#180508';
      ctx.fillRect(-8 * u, 7 * u, 16 * u, 2.5 * u);
      ctx.fillStyle = skin.secondary;
      ctx.beginPath();
      ctx.arc(0, 11.5 * u, 2.3 * u, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'hero_shield': {
      // Concentric shield rings + crisp central star
      ctx.fillStyle = '#e02432';
      ctx.beginPath();
      ctx.arc(0, 0, 15.5 * u, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f5f8ff';
      ctx.beginPath();
      ctx.arc(0, 0, 11.5 * u, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e02432';
      ctx.beginPath();
      ctx.arc(0, 0, 8 * u, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1b50c2';
      ctx.beginPath();
      ctx.arc(0, 0, 5.4 * u, 0, Math.PI * 2);
      ctx.fill();
      drawMiniStar(ctx, 0, 0, 4.6 * u, 2 * u, '#ffffff');
      break;
    }

    case 'hero_flash': {
      // White circle emblem + sharp golden lightning bolt
      ctx.fillStyle = '#fffef0';
      ctx.strokeStyle = '#0f0808';
      ctx.lineWidth = 2 * u;
      ctx.beginPath();
      ctx.arc(0, 0, 13.5 * u, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = skin.secondary;
      ctx.beginPath();
      ctx.moveTo(4 * u, -14 * u);
      ctx.lineTo(-7.5 * u, 1 * u);
      ctx.lineTo(0, 1 * u);
      ctx.lineTo(-4.5 * u, 14.5 * u);
      ctx.lineTo(8 * u, -2 * u);
      ctx.lineTo(0.5 * u, -2 * u);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'hero_solar': {
      // Geometric red/gold shield crest across hero chest
      ctx.fillStyle = '#ffdf38';
      ctx.strokeStyle = '#0a0f21';
      ctx.lineWidth = 2.2 * u;
      ctx.beginPath();
      ctx.moveTo(-11 * u, -11 * u);
      ctx.lineTo(11 * u, -11 * u);
      ctx.lineTo(15 * u, -3 * u);
      ctx.lineTo(0, 14 * u);
      ctx.lineTo(-15 * u, -3 * u);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = skin.secondary;
      ctx.lineWidth = 3.2 * u;
      ctx.beginPath();
      ctx.moveTo(6 * u, -6.5 * u);
      ctx.bezierCurveTo(-9 * u, -8 * u, -8 * u, 1 * u, 0, 1 * u);
      ctx.bezierCurveTo(8 * u, 1 * u, 9 * u, 9 * u, -6 * u, 8 * u);
      ctx.stroke();
      break;
    }

    // --- MANGA / ANIME ---
    case 'manga_saiyan': {
      // Spiky golden aura hair band + fierce teal anime eyes + battle smirk
      ctx.fillStyle = skin.secondary;
      ctx.strokeStyle = '#1f1002';
      ctx.lineWidth = 1.6 * u;
      ctx.beginPath();
      ctx.moveTo(-half + 2, -6 * u);
      ctx.lineTo(-12 * u, -15.5 * u);
      ctx.lineTo(-5 * u, -10 * u);
      ctx.lineTo(0, -16.8 * u);
      ctx.lineTo(5 * u, -10 * u);
      ctx.lineTo(12 * u, -15.5 * u);
      ctx.lineTo(half - 2, -6 * u);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      [-1, 1].forEach((dir) => {
        ctx.fillStyle = '#48f2ff';
        ctx.strokeStyle = '#140c02';
        ctx.lineWidth = 1.7 * u;
        ctx.fillRect(dir === -1 ? -11.5 * u : 3.5 * u, -2 * u, 8 * u, 4.8 * u);
        ctx.strokeRect(dir === -1 ? -11.5 * u : 3.5 * u, -2 * u, 8 * u, 4.8 * u);
      });
      ctx.strokeStyle = '#140c02';
      ctx.lineWidth = 2.2 * u;
      ctx.beginPath();
      ctx.moveTo(-8 * u, 10 * u);
      ctx.quadraticCurveTo(2 * u, 13.5 * u, 9 * u, 7.5 * u);
      ctx.stroke();
      break;
    }

    case 'manga_fox': {
      // Metal headband plate + determined blue eyes + fox whisker marks
      ctx.fillStyle = '#1f2b4a';
      ctx.fillRect(-half + 2, -13 * u, size - 4, 6.5 * u);
      ctx.fillStyle = '#d4dde8';
      ctx.strokeStyle = '#090b0e';
      ctx.lineWidth = 1.3 * u;
      ctx.fillRect(-9 * u, -12 * u, 18 * u, 4.5 * u);
      ctx.strokeRect(-9 * u, -12 * u, 18 * u, 4.5 * u);
      [-7, 7].forEach((cx) => {
        ctx.fillStyle = '#48c8ff';
        ctx.strokeStyle = '#120802';
        ctx.lineWidth = 1.6 * u;
        ctx.beginPath();
        ctx.arc(cx * u, -0.5 * u, 4.1 * u, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      // Whiskers
      ctx.strokeStyle = '#1a0a02';
      ctx.lineWidth = 1.5 * u;
      [-1, 1].forEach((dir) => {
        for (let w = 0; w < 3; w++) {
          ctx.beginPath();
          ctx.moveTo(dir * 7 * u, (6 + w * 3) * u);
          ctx.lineTo(dir * 14.5 * u, (5.2 + w * 3.2) * u);
          ctx.stroke();
        }
      });
      break;
    }

    case 'manga_blade': {
      // Iconic black-and-emerald checkered haori pattern + red slanted scar eyes
      ctx.fillStyle = '#090f0c';
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          if ((r + c) % 2 === 0) {
            ctx.fillRect(-half + 2 + c * 9 * u, -half + 2 + r * 9 * u, 9 * u, 9 * u);
          }
        }
      }
      [-1, 1].forEach((dir) => {
        ctx.fillStyle = skin.secondary;
        ctx.strokeStyle = '#090b0e';
        ctx.lineWidth = 1.6 * u;
        ctx.beginPath();
        ctx.moveTo(dir * 13 * u, -6 * u);
        ctx.lineTo(dir * 3 * u, -1 * u);
        ctx.lineTo(dir * 11.5 * u, 2 * u);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });
      // Glowing katana slash arc across lower half
      ctx.strokeStyle = '#d9fff4';
      ctx.lineWidth = 2.6 * u;
      ctx.beginPath();
      ctx.moveTo(-13 * u, 11 * u);
      ctx.quadraticCurveTo(0, 6 * u, 13 * u, 10 * u);
      ctx.stroke();
      break;
    }

    case 'manga_pirate': {
      // Golden straw hat brim with red band + joyful huge grin
      ctx.fillStyle = skin.secondary;
      ctx.strokeStyle = '#180c04';
      ctx.lineWidth = 1.8 * u;
      ctx.beginPath();
      ctx.arc(0, -5 * u, 11 * u, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#d9212a';
      ctx.fillRect(-11 * u, -7.5 * u, 22 * u, 3.2 * u);
      ctx.fillStyle = skin.secondary;
      ctx.fillRect(-15 * u, -5 * u, 30 * u, 3.2 * u);
      ctx.strokeRect(-15 * u, -5 * u, 30 * u, 3.2 * u);
      // Big energetic eyes
      [-6.5, 6.5].forEach((cx) => {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(cx * u, 2.5 * u, 3.2 * u, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#090b0e';
        ctx.beginPath();
        ctx.arc(cx * u, 2.5 * u, 1.6 * u, 0, Math.PI * 2);
        ctx.fill();
      });
      // Huge toothy smile
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#090b0e';
      ctx.lineWidth = 1.8 * u;
      ctx.beginPath();
      ctx.moveTo(-10 * u, 7.5 * u);
      ctx.quadraticCurveTo(0, 17 * u, 10 * u, 7.5 * u);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'manga_titan': {
      // Twin crossed wing shield crest
      ctx.fillStyle = '#f2f7ff';
      ctx.strokeStyle = '#0a120d';
      ctx.lineWidth = 1.6 * u;
      ctx.beginPath();
      ctx.moveTo(0, -13 * u);
      ctx.lineTo(11 * u, -6 * u);
      ctx.lineTo(8 * u, 8 * u);
      ctx.lineTo(0, 14 * u);
      ctx.lineTo(-8 * u, 8 * u);
      ctx.lineTo(-11 * u, -6 * u);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1f54c4';
      ctx.beginPath();
      ctx.moveTo(0, -10 * u);
      ctx.lineTo(7 * u, -4 * u);
      ctx.lineTo(-2 * u, 9 * u);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#0f1724';
      ctx.beginPath();
      ctx.moveTo(-1, -6 * u);
      ctx.lineTo(7 * u, -2 * u);
      ctx.lineTo(3 * u, 10 * u);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'manga_domain': {
      // Sleek dark blindfold band + glowing cosmic cyan eye peek
      ctx.fillStyle = '#090714';
      ctx.fillRect(-half + 2, -9 * u, size - 4, 9.5 * u);
      ctx.fillStyle = skin.secondary;
      ctx.beginPath();
      ctx.ellipse(6.5 * u, -4.2 * u, 4.8 * u, 3 * u, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(6.5 * u, -4.2 * u, 1.5 * u, 0, Math.PI * 2);
      ctx.fill();
      // Cool confident smirk
      ctx.strokeStyle = '#c8f4ff';
      ctx.lineWidth = 2.2 * u;
      ctx.beginPath();
      ctx.moveTo(-9 * u, 8.5 * u);
      ctx.quadraticCurveTo(0, 13 * u, 9.5 * u, 6.5 * u);
      ctx.stroke();
      break;
    }

    // --- VIDEO GAMES ---
    case 'game_plumber': {
      // Classic red cap circle with bold M emblem + bushy dark mustache
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#120505';
      ctx.lineWidth = 1.6 * u;
      ctx.beginPath();
      ctx.arc(0, -8 * u, 6.8 * u, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#e02424';
      ctx.lineWidth = 2.1 * u;
      ctx.beginPath();
      ctx.moveTo(-4 * u, -5 * u);
      ctx.lineTo(-3 * u, -11 * u);
      ctx.lineTo(0, -7 * u);
      ctx.lineTo(3 * u, -11 * u);
      ctx.lineTo(4 * u, -5 * u);
      ctx.stroke();
      // Mustache
      ctx.fillStyle = '#24140a';
      ctx.beginPath();
      ctx.moveTo(-12 * u, 6 * u);
      ctx.quadraticCurveTo(-6 * u, 1 * u, 0, 5.5 * u);
      ctx.quadraticCurveTo(6 * u, 1 * u, 12 * u, 6 * u);
      ctx.quadraticCurveTo(9 * u, 12 * u, 4 * u, 10 * u);
      ctx.quadraticCurveTo(0, 13 * u, -4 * u, 10 * u);
      ctx.quadraticCurveTo(-9 * u, 12 * u, -12 * u, 6 * u);
      ctx.fill();
      break;
    }

    case 'game_hyrule': {
      // Iconic three golden triangles (Triforce) floating cleanly over emerald armor
      ctx.fillStyle = skin.secondary;
      ctx.strokeStyle = '#092412';
      ctx.lineWidth = 1.5 * u;
      const tri = (cx: number, cy: number, rTri: number) => {
        ctx.beginPath();
        ctx.moveTo(cx, cy - rTri);
        ctx.lineTo(cx + rTri * 0.96, cy + rTri * 0.72);
        ctx.lineTo(cx - rTri * 0.96, cy + rTri * 0.72);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      };
      tri(0, -6.5 * u, 6.2 * u);
      tri(-6 * u, 4.5 * u, 6.2 * u);
      tri(6 * u, 4.5 * u, 6.2 * u);
      break;
    }

    case 'game_sonic': {
      // Fierce emerald speed eyes + golden ring mouth accent
      ctx.fillStyle = '#f5d2ac';
      ctx.beginPath();
      ctx.roundRect(-13 * u, 3 * u, 26 * u, 11 * u, 6 * u);
      ctx.fill();
      // Connected white speed eyes
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#081845';
      ctx.lineWidth = 1.8 * u;
      ctx.beginPath();
      ctx.ellipse(-5.5 * u, -4.5 * u, 6.8 * u, 7.6 * u, 0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(5.5 * u, -4.5 * u, 6.8 * u, 7.6 * u, -0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Emerald pupils
      ctx.fillStyle = '#18d46e';
      ctx.beginPath();
      ctx.ellipse(-3.5 * u, -3.5 * u, 2.5 * u, 4 * u, 0, 0, Math.PI * 2);
      ctx.ellipse(3.5 * u, -3.5 * u, 2.5 * u, 4 * u, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#090b0e';
      ctx.beginPath();
      ctx.arc(0, 5.5 * u, 2.1 * u, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'game_spartan': {
      // Angular golden armored visor + metallic chin guard
      ctx.fillStyle = skin.secondary;
      ctx.strokeStyle = '#0e170e';
      ctx.lineWidth = 2 * u;
      ctx.beginPath();
      ctx.moveTo(-13 * u, -8 * u);
      ctx.lineTo(13 * u, -8 * u);
      ctx.lineTo(11 * u, 2 * u);
      ctx.lineTo(3 * u, 4 * u);
      ctx.lineTo(0, 1.5 * u);
      ctx.lineTo(-3 * u, 4 * u);
      ctx.lineTo(-11 * u, 2 * u);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.globalAlpha = 0.55;
      ctx.fillRect(-10 * u, -6 * u, 9 * u, 2.5 * u);
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#142414';
      ctx.fillRect(-8 * u, 8.5 * u, 16 * u, 4 * u);
      break;
    }

    case 'game_hollow': {
      // Minimalist pale knight mask with dark hollow teardrop eyes & horn tips
      ctx.fillStyle = '#110f1a';
      ctx.beginPath();
      ctx.moveTo(-11 * u, -15 * u);
      ctx.lineTo(-5 * u, -9 * u);
      ctx.lineTo(-12 * u, -8 * u);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(11 * u, -15 * u);
      ctx.lineTo(5 * u, -9 * u);
      ctx.lineTo(12 * u, -8 * u);
      ctx.closePath();
      ctx.fill();
      [-7.5, 7.5].forEach((cx) => {
        ctx.beginPath();
        ctx.ellipse(cx * u, 0.5 * u, 4.4 * u, 6.8 * u, 0, 0, Math.PI * 2);
        ctx.fill();
      });
      break;
    }

    case 'game_portal': {
      // Aperture companion cube corners + radiant central pink heart
      ctx.fillStyle = '#e5e9f0';
      ctx.strokeStyle = '#333942';
      ctx.lineWidth = 1.6 * u;
      ctx.beginPath();
      ctx.arc(0, 0, 9.2 * u, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Pink heart
      ctx.fillStyle = skin.secondary;
      ctx.beginPath();
      ctx.moveTo(0, 5.2 * u);
      ctx.bezierCurveTo(-7.5 * u, 0.5 * u, -7 * u, -6 * u, 0, -2 * u);
      ctx.bezierCurveTo(7 * u, -6 * u, 7.5 * u, 0.5 * u, 0, 5.2 * u);
      ctx.fill();
      break;
    }

    // --- 6 COMPOSER SKINS ---
    case 'comp_beethoven': {
      // Stormy hair waves + intense golden eyes + ivory piano collar
      ctx.fillStyle = '#dfe5f2';
      ctx.strokeStyle = '#090b0e';
      ctx.lineWidth = 1.6 * u;
      ctx.beginPath();
      ctx.moveTo(-15 * u, -5 * u);
      ctx.quadraticCurveTo(-18 * u, -15 * u, -8 * u, -13 * u);
      ctx.quadraticCurveTo(0, -18 * u, 8 * u, -13 * u);
      ctx.quadraticCurveTo(18 * u, -15 * u, 15 * u, -5 * u);
      ctx.lineTo(12 * u, -8 * u);
      ctx.lineTo(-12 * u, -8 * u);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      [-6.5, 6.5].forEach((ex) => {
        ctx.fillStyle = skin.secondary;
        ctx.beginPath();
        ctx.moveTo((ex - 4) * u, -1 * u);
        ctx.lineTo((ex + 4) * u, ex < 0 ? 1.5 * u : -2.5 * u);
        ctx.lineTo(ex * u, 4 * u);
        ctx.closePath();
        ctx.fill();
      });
      // Piano key grin
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-10 * u, 8 * u, 20 * u, 5 * u);
      ctx.fillStyle = '#090b0e';
      [-6.5, -1.5, 4.5].forEach((kx) => ctx.fillRect(kx * u, 8 * u, 2.2 * u, 3.2 * u));
      break;
    }

    case 'comp_mozart': {
      // Powdered regal curl frame + crimson bow + gleaming eyes
      ctx.fillStyle = '#f8f2e4';
      ctx.strokeStyle = '#2d111a';
      ctx.lineWidth = 1.5 * u;
      [-14, 14].forEach((cx) => {
        ctx.beginPath();
        ctx.arc(cx * u, -4 * u, 5 * u, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      ctx.fillStyle = skin.secondary;
      ctx.beginPath();
      ctx.moveTo(-7 * u, -10 * u);
      ctx.lineTo(-4 * u, -15 * u);
      ctx.lineTo(0, -11.5 * u);
      ctx.lineTo(4 * u, -15 * u);
      ctx.lineTo(7 * u, -10 * u);
      ctx.closePath();
      ctx.fill();
      [-6, 6].forEach((ex) => {
        ctx.fillStyle = skin.secondary;
        ctx.beginPath();
        ctx.arc(ex * u, 0, 3.2 * u, 0, Math.PI * 2);
        ctx.fill();
      });
      // Cravat bowtie
      ctx.fillStyle = '#f8f2e4';
      ctx.beginPath();
      ctx.moveTo(0, 10 * u);
      ctx.lineTo(-7 * u, 6.5 * u);
      ctx.lineTo(-7 * u, 13.5 * u);
      ctx.closePath();
      ctx.moveTo(0, 10 * u);
      ctx.lineTo(7 * u, 6.5 * u);
      ctx.lineTo(7 * u, 13.5 * u);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'comp_chopin': {
      // Romantic crescent moon + dreamy glowing eyes + musical note brow
      ctx.fillStyle = skin.secondary;
      ctx.beginPath();
      ctx.arc(0, -8 * u, 6.5 * u, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = skin.primary;
      ctx.beginPath();
      ctx.arc(2.8 * u, -9.2 * u, 5.5 * u, 0, Math.PI * 2);
      ctx.fill();
      [-6.5, 6.5].forEach((ex) => {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(ex * u, 2.2 * u, 4 * u, 2.5 * u, ex < 0 ? 0.14 : -0.14, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#60a5fa';
        ctx.beginPath();
        ctx.arc(ex * u, 2.2 * u, 1.6 * u, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.strokeStyle = skin.secondary;
      ctx.lineWidth = 1.8 * u;
      ctx.beginPath();
      ctx.moveTo(-6 * u, 10 * u);
      ctx.quadraticCurveTo(0, 12.8 * u, 6 * u, 10 * u);
      ctx.stroke();
      break;
    }

    case 'comp_liszt': {
      // Lightning virtuoso goggles + dual musical clef slash
      ctx.fillStyle = skin.secondary;
      ctx.strokeStyle = '#090b0e';
      ctx.lineWidth = 1.6 * u;
      ctx.beginPath();
      ctx.moveTo(-14 * u, -5 * u);
      ctx.lineTo(14 * u, -5 * u);
      ctx.lineTo(11 * u, 2 * u);
      ctx.lineTo(-11 * u, 2 * u);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-9 * u, -3.5 * u, 18 * u, 2 * u);
      // Flame smirk
      ctx.strokeStyle = '#ffe29a';
      ctx.lineWidth = 2.2 * u;
      ctx.beginPath();
      ctx.moveTo(-8 * u, 9 * u);
      ctx.lineTo(-2 * u, 12 * u);
      ctx.lineTo(3 * u, 7.5 * u);
      ctx.lineTo(9 * u, 11 * u);
      ctx.stroke();
      break;
    }

    case 'comp_vivaldi': {
      // Four seasons diamond emblem + leaf brows
      ctx.fillStyle = skin.secondary;
      ctx.strokeStyle = '#091f14';
      ctx.lineWidth = 1.5 * u;
      ctx.beginPath();
      ctx.moveTo(0, -13 * u);
      ctx.lineTo(11 * u, 0);
      ctx.lineTo(0, 13 * u);
      ctx.lineTo(-11 * u, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      const sColors = ['#4ade80', '#facc15', '#f97316', '#38bdf8'];
      const offs = [
        [0, -5],
        [4.5, 0],
        [0, 5],
        [-4.5, 0],
      ];
      offs.forEach(([ox, oy], idx) => {
        ctx.fillStyle = sColors[idx];
        ctx.beginPath();
        ctx.arc(ox * u, oy * u, 2.7 * u, 0, Math.PI * 2);
        ctx.fill();
      });
      break;
    }

    case 'comp_bach': {
      // Symmetrical Baroque organ pipes crest + wise ivory eyes
      ctx.fillStyle = skin.secondary;
      ctx.strokeStyle = '#140c06';
      ctx.lineWidth = 1.3 * u;
      [-10, -5, 0, 5, 10].forEach((px, i) => {
        const h = (i === 2 ? 12 : i === 1 || i === 3 ? 9 : 6) * u;
        ctx.fillRect((px - 1.8) * u, -13 * u, 3.6 * u, h);
        ctx.strokeRect((px - 1.8) * u, -13 * u, 3.6 * u, h);
      });
      [-6.5, 6.5].forEach((ex) => {
        ctx.fillStyle = '#fff3d6';
        ctx.beginPath();
        ctx.roundRect((ex - 3.5) * u, 2 * u, 7 * u, 4.5 * u, 1.5 * u);
        ctx.fill();
      });
      ctx.fillStyle = skin.secondary;
      ctx.fillRect(-9 * u, 9.5 * u, 18 * u, 3 * u);
      break;
    }

    // --- 6 COSMIC SKINS ---
    case 'cosmic_nebula': {
      ctx.strokeStyle = skin.secondary;
      ctx.lineWidth = 2.4 * u;
      ctx.beginPath();
      ctx.ellipse(0, 0, 14.5 * u, 5.5 * u, -0.32, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#fdf4ff';
      ctx.beginPath();
      ctx.arc(0, 0, 6.5 * u, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#a855f7';
      ctx.beginPath();
      ctx.arc(0, 0, 3.5 * u, 0, Math.PI * 2);
      ctx.fill();
      [[-10, -9], [11, -7], [9, 10], [-11, 9]].forEach(([sx, sy]) => {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(sx * u, sy * u, 1.5 * u, 0, Math.PI * 2);
        ctx.fill();
      });
      break;
    }

    case 'cosmic_eclipse': {
      // Glowing solar corona ring behind pitch-black moon disc
      ctx.strokeStyle = '#ff9f1c';
      ctx.lineWidth = 4.2 * u;
      ctx.beginPath();
      ctx.arc(0, 0, 11.2 * u, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#fff3b0';
      ctx.lineWidth = 1.6 * u;
      ctx.beginPath();
      ctx.arc(0, 0, 11.2 * u, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#04040a';
      ctx.beginPath();
      ctx.arc(0, 0, 9.5 * u, 0, Math.PI * 2);
      ctx.fill();
      // Diamond flare dot on rim
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(8 * u, -7.8 * u, 2.8 * u, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'cosmic_supernova': {
      // Explosive 8-point cyan/magenta star burst
      ctx.fillStyle = skin.secondary;
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const ang = (i * Math.PI) / 8;
        const rad = (i % 2 === 0 ? 15 : 5.2) * u;
        if (i === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
        else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
      }
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, 4.4 * u, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'cosmic_comet': {
      // Icy speed streaks + glowing diamond core
      ctx.strokeStyle = skin.secondary;
      ctx.lineWidth = 2.6 * u;
      [-7, 0, 7].forEach((ly) => {
        ctx.beginPath();
        ctx.moveTo(-14 * u, ly * u);
        ctx.lineTo(2 * u, (ly - 2.5) * u);
        ctx.stroke();
      });
      ctx.fillStyle = '#ecfeff';
      ctx.strokeStyle = '#0891b2';
      ctx.lineWidth = 1.6 * u;
      ctx.beginPath();
      ctx.moveTo(12 * u, -2 * u);
      ctx.lineTo(4 * u, -9 * u);
      ctx.lineTo(-4 * u, -2 * u);
      ctx.lineTo(4 * u, 5 * u);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'cosmic_galaxy': {
      // Dual swirling spiral arms + bright core
      ctx.strokeStyle = skin.secondary;
      ctx.lineWidth = 3 * u;
      ctx.beginPath();
      ctx.arc(0, 0, 9.5 * u, 0.2, Math.PI * 0.95);
      ctx.stroke();
      ctx.strokeStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(0, 0, 9.5 * u, Math.PI + 0.2, Math.PI * 1.95);
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, 4.2 * u, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'cosmic_aurora': {
      // Flowing ribbon waves + crisp cyan eyes
      const aColors = ['#34d399', '#22d3ee', '#a855f7'];
      aColors.forEach((col, i) => {
        ctx.strokeStyle = col;
        ctx.lineWidth = 3.2 * u;
        ctx.beginPath();
        ctx.moveTo(-15 * u, (-6 + i * 5) * u);
        ctx.bezierCurveTo(-5 * u, (-13 + i * 5) * u, 5 * u, (2 + i * 5) * u, 15 * u, (-5 + i * 5) * u);
        ctx.stroke();
      });
      [-6.5, 6.5].forEach((ex) => {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ex * u, 0, 2.5 * u, 0, Math.PI * 2);
        ctx.fill();
      });
      break;
    }

    // --- 8 EXTRA PRO SKINS ---
    case 'hero_thunder': {
      // Winged lightning helmet crest + crackling white eyes
      ctx.fillStyle = skin.secondary;
      [-1, 1].forEach((dir) => {
        ctx.beginPath();
        ctx.moveTo(dir * 5 * u, -10 * u);
        ctx.lineTo(dir * 16 * u, -13 * u);
        ctx.lineTo(dir * 12 * u, -3 * u);
        ctx.closePath();
        ctx.fill();
      });
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(0, -8 * u);
      ctx.lineTo(-6 * u, 3 * u);
      ctx.lineTo(0, 3 * u);
      ctx.lineTo(-3 * u, 14 * u);
      ctx.lineTo(7 * u, 0);
      ctx.lineTo(1 * u, 0);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'manga_eclipse': {
      // Split crimson mask + glowing katana eye flare
      ctx.fillStyle = skin.secondary;
      ctx.beginPath();
      ctx.moveTo(-15 * u, 6 * u);
      ctx.lineTo(15 * u, -11 * u);
      ctx.lineTo(15 * u, -6 * u);
      ctx.lineTo(-15 * u, 11 * u);
      ctx.closePath();
      ctx.fill();
      [-7, 7].forEach((ex) => {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(ex * u, -1 * u, 4.2 * u, 2.2 * u, ex < 0 ? 0.25 : -0.25, 0, Math.PI * 2);
        ctx.fill();
      });
      break;
    }

    case 'game_samurai': {
      // Cyber kabuto horns + glowing teal slit visor
      ctx.fillStyle = skin.secondary;
      ctx.beginPath();
      ctx.moveTo(0, -4 * u);
      ctx.lineTo(-13 * u, -15 * u);
      ctx.lineTo(-6 * u, -5 * u);
      ctx.lineTo(0, -8 * u);
      ctx.lineTo(6 * u, -5 * u);
      ctx.lineTo(13 * u, -15 * u);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#050811';
      ctx.fillRect(-13 * u, -1 * u, 26 * u, 8 * u);
      ctx.fillStyle = skin.secondary;
      ctx.fillRect(-10.5 * u, 1.8 * u, 21 * u, 2.6 * u);
      break;
    }

    case 'demon_eclipse': {
      // Fiery horns + jagged solar maw
      ctx.fillStyle = skin.secondary;
      [-1, 1].forEach((dir) => {
        ctx.beginPath();
        ctx.moveTo(dir * 12 * u, -8 * u);
        ctx.lineTo(dir * 2.5 * u, -2.5 * u);
        ctx.lineTo(dir * 10 * u, 1 * u);
        ctx.closePath();
        ctx.fill();
      });
      ctx.fillStyle = '#fff1d0';
      ctx.beginPath();
      ctx.moveTo(-12 * u, 6 * u);
      ctx.lineTo(-7 * u, 11.5 * u);
      ctx.lineTo(-2 * u, 6.5 * u);
      ctx.lineTo(3 * u, 11.5 * u);
      ctx.lineTo(8 * u, 6.5 * u);
      ctx.lineTo(12 * u, 10.5 * u);
      ctx.lineTo(10 * u, 14 * u);
      ctx.lineTo(-10 * u, 14 * u);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'gold_emperor': {
      // Crown jewel crest + royal bevel eyes
      ctx.fillStyle = '#fff7d1';
      ctx.strokeStyle = '#5c3b00';
      ctx.lineWidth = 1.6 * u;
      ctx.beginPath();
      ctx.moveTo(-11 * u, -2 * u);
      ctx.lineTo(-11 * u, -12 * u);
      ctx.lineTo(-4.5 * u, -6 * u);
      ctx.lineTo(0, -14 * u);
      ctx.lineTo(4.5 * u, -6 * u);
      ctx.lineTo(11 * u, -12 * u);
      ctx.lineTo(11 * u, -2 * u);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      [-6.5, 6.5].forEach((ex) => {
        ctx.fillStyle = '#452800';
        ctx.beginPath();
        ctx.roundRect((ex - 3.6) * u, 3 * u, 7.2 * u, 5 * u, 1.5 * u);
        ctx.fill();
      });
      break;
    }

    case 'cyber_neon': {
      // Outrun grid lines + dual cyan/magenta sunglasses
      ctx.strokeStyle = '#00f0ff';
      ctx.lineWidth = 1.3 * u;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(-16 * u, i * 6 * u);
        ctx.lineTo(16 * u, i * 6 * u);
        ctx.stroke();
      }
      ctx.fillStyle = '#0b041c';
      ctx.strokeStyle = skin.secondary;
      ctx.lineWidth = 2 * u;
      ctx.fillRect(-13 * u, -7 * u, 11 * u, 9 * u);
      ctx.strokeRect(-13 * u, -7 * u, 11 * u, 9 * u);
      ctx.fillRect(2 * u, -7 * u, 11 * u, 9 * u);
      ctx.strokeRect(2 * u, -7 * u, 11 * u, 9 * u);
      ctx.fillRect(-2 * u, -4 * u, 4 * u, 2.5 * u);
      break;
    }

    case 'pixel_prism': {
      // Crisp rainbow pixel mosaic grid
      const pCols = ['#ef4444', '#f97316', '#facc15', '#22c55e', '#38bdf8', '#a855f7'];
      for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 3; col++) {
          ctx.fillStyle = pCols[(row * 2 + col) % pCols.length];
          ctx.fillRect((-12 + col * 8) * u, (-12 + row * 8) * u, 7.2 * u, 7.2 * u);
        }
      }
      ctx.fillStyle = '#090b0e';
      ctx.fillRect(-8 * u, -6 * u, 4 * u, 5 * u);
      ctx.fillRect(4 * u, -6 * u, 4 * u, 5 * u);
      break;
    }

    case 'fun_disco': {
      // Mirrorball faceted tiles + funky star shades
      for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 4; col++) {
          const bright = (row + col) % 2 === 0;
          ctx.fillStyle = bright ? '#f8fafc' : '#94a3b8';
          ctx.fillRect((-14 + col * 7) * u, (-14 + row * 7) * u, 6.2 * u, 6.2 * u);
        }
      }
      ctx.fillStyle = '#ec4899';
      ctx.fillRect(-13 * u, -5 * u, 11 * u, 7 * u);
      ctx.fillRect(2 * u, -5 * u, 11 * u, 7 * u);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-2 * u, -3 * u, 4 * u, 2 * u);
      break;
    }

    case 'classic_amber':
    case 'classic_rose':
    default: {
      ctx.fillStyle = skin.secondary;
      ctx.strokeStyle = '#090b0e';
      ctx.lineWidth = 2.1 * u;
      [-12, 3.5].forEach((rx) => {
        ctx.fillRect(rx * u, -10 * u, 8.5 * u, 8.5 * u);
        ctx.strokeRect(rx * u, -10 * u, 8.5 * u, 8.5 * u);
      });
      ctx.fillRect(-12.5 * u, 5.5 * u, 25 * u, 6 * u);
      ctx.strokeRect(-12.5 * u, 5.5 * u, 25 * u, 6 * u);
      break;
    }
  }

  ctx.restore();
}

/**
 * Draws the player in Cube, Ship, or Wave mode with zero shadowBlur overhead.
 */
export function drawPlayer(
  ctx: CanvasRenderingContext2D,
  skin: PlayerSkin,
  mode: GameMode,
  size: number,
  rotationRad: number,
  gravityDir: 1 | -1,
  timeSec: number,
  thrusterOn = false
): void {
  ctx.save();
  ctx.scale(1, gravityDir);
  if (skin.scaleMult && skin.scaleMult !== 1) {
    const s = Math.max(0.65, Math.min(1.5, skin.scaleMult));
    ctx.scale(s, s);
  }

  // Custom Admin Aura Style (zero shadowBlur for rock-solid 60 FPS)
  if (skin.auraStyle && skin.auraStyle !== 'default') {
    const ap = 0.5 + 0.5 * Math.sin(timeSec * 6.5);
    ctx.save();
    if (skin.auraStyle === 'flame') {
      ctx.globalAlpha = 0.34 + ap * 0.2;
      ctx.fillStyle = skin.secondary;
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2 + timeSec * 2.2;
        const r = size * (0.58 + 0.1 * Math.sin(timeSec * 9 + i));
        ctx.beginPath();
        ctx.arc(Math.cos(ang) * r * 0.72, Math.sin(ang) * r * 0.72, size * 0.22, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (skin.auraStyle === 'lightning') {
      ctx.strokeStyle = skin.eyeColor ?? '#7cf0ff';
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.55 + ap * 0.35;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + timeSec * 5;
        const r = size * (i % 2 === 0 ? 0.72 : 0.54 + ap * 0.12);
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
    } else if (skin.auraStyle === 'notes') {
      ctx.fillStyle = skin.secondary;
      ctx.globalAlpha = 0.72;
      for (let i = 0; i < 3; i++) {
        const a = timeSec * 2.1 + (i * Math.PI * 2) / 3;
        const nx = Math.cos(a) * size * 0.78;
        const ny = Math.sin(a) * size * 0.55;
        ctx.beginPath();
        ctx.ellipse(nx, ny, 3.6, 2.6, -0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(nx + 2.8, ny - 8, 1.4, 8);
      }
    } else if (skin.auraStyle === 'frost') {
      ctx.strokeStyle = '#b8f4ff';
      ctx.lineWidth = 1.9;
      ctx.globalAlpha = 0.55 + ap * 0.28;
      for (let i = 0; i < 6; i++) {
        const a = timeSec * 1.4 + (i * Math.PI) / 3;
        const cx = Math.cos(a) * size * 0.72;
        const cy = Math.sin(a) * size * 0.72;
        ctx.beginPath();
        ctx.moveTo(cx - 4, cy);
        ctx.lineTo(cx + 4, cy);
        ctx.moveTo(cx, cy - 4);
        ctx.lineTo(cx, cy + 4);
        ctx.stroke();
      }
    } else if (skin.auraStyle === 'spark') {
      ctx.fillStyle = skin.eyeColor ?? '#ffe478';
      ctx.globalAlpha = 0.6 + ap * 0.35;
      for (let i = 0; i < 6; i++) {
        const a = timeSec * 3.4 + (i * Math.PI * 2) / 6;
        const r = size * (0.62 + 0.14 * Math.sin(timeSec * 8 + i * 2));
        drawMiniStar(ctx, Math.cos(a) * r, Math.sin(a) * r, 4.5, 2, skin.eyeColor ?? '#ffe478');
      }
    } else if (skin.auraStyle === 'prism') {
      const hue = (timeSec * 140) % 360;
      ctx.strokeStyle = `hsl(${hue}, 95%, 65%)`;
      ctx.lineWidth = 3;
      ctx.globalAlpha = 0.62;
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.7, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (skin.id === 'maestro_sovereign') {
    // Regal orbiting golden halo & luminous wings making the exclusive skin unmistakably stand out!
    const pulse = 0.5 + 0.5 * Math.sin(timeSec * 5.2);
    ctx.save();
    // Sweeping celestial obsidian-gold wings
    const wingSpread = size * (0.72 + pulse * 0.08);
    const wingTilt = Math.sin(timeSec * 4.5) * 0.12;
    [-1, 1].forEach((side) => {
      ctx.save();
      ctx.scale(side, 1);
      ctx.rotate(wingTilt);
      ctx.fillStyle = 'rgba(17, 13, 36, 0.9)';
      ctx.strokeStyle = '#ffd95e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(size * 0.34, -size * 0.18);
      ctx.lineTo(wingSpread, -size * 0.42);
      ctx.lineTo(wingSpread * 0.88, -size * 0.08);
      ctx.lineTo(wingSpread * 0.94, size * 0.1);
      ctx.lineTo(size * 0.36, size * 0.24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#78f0ff';
      ctx.globalAlpha = 0.5 + pulse * 0.3;
      ctx.beginPath();
      ctx.moveTo(size * 0.45, -size * 0.16);
      ctx.lineTo(wingSpread * 0.85, -size * 0.32);
      ctx.lineTo(wingSpread * 0.72, -size * 0.04);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });
    // Orbiting golden treble halo ring
    ctx.strokeStyle = '#ffe078';
    ctx.lineWidth = 1.8;
    ctx.globalAlpha = 0.65 + pulse * 0.25;
    ctx.beginPath();
    ctx.ellipse(0, 0, size * 0.76, size * 0.36, timeSec * 1.4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  if (skin.id === 'rush_e_sovereign') {
    const pulse = 0.5 + 0.5 * Math.sin(timeSec * 7.8);
    ctx.save();
    // Blazing crimson-gold lightning wings beating rapidly with Rush E energy!
    const spread = size * (0.76 + pulse * 0.12);
    const tilt = Math.sin(timeSec * 8.5) * 0.16;
    [-1, 1].forEach((side) => {
      ctx.save();
      ctx.scale(side, 1);
      ctx.rotate(tilt);
      ctx.fillStyle = 'rgba(26, 4, 14, 0.92)';
      ctx.strokeStyle = '#ff2f55';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(size * 0.34, -size * 0.18);
      ctx.lineTo(spread, -size * 0.46);
      ctx.lineTo(spread * 0.78, -size * 0.08);
      ctx.lineTo(spread * 0.98, size * 0.12);
      ctx.lineTo(size * 0.36, size * 0.24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffd84a';
      ctx.globalAlpha = 0.6 + pulse * 0.35;
      ctx.beginPath();
      ctx.moveTo(size * 0.46, -size * 0.14);
      ctx.lineTo(spread * 0.88, -size * 0.34);
      ctx.lineTo(spread * 0.68, -size * 0.02);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });
    // Spinning molten-gold halo ring
    ctx.strokeStyle = '#ffb703';
    ctx.lineWidth = 2.0;
    ctx.globalAlpha = 0.7 + pulse * 0.25;
    ctx.beginPath();
    ctx.ellipse(0, 0, size * 0.78, size * 0.34, -timeSec * 2.1, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  drawExclusiveOuterVfx(ctx, skin.id, size, timeSec);

  if (mode === 'cube') {
    ctx.rotate(rotationRad);
    drawCustomSkinOuterAccessory(ctx, skin, size, timeSec);
    drawCubeFace(ctx, skin, size, true);
  } else if (mode === 'ship') {
    ctx.rotate(rotationRad);
    const flameLen = (thrusterOn ? 26 : 14) + Math.sin(timeSec * 45) * 4;
    const fg = ctx.createLinearGradient(-size * 0.55, 0, -size * 0.55 - flameLen, 0);
    fg.addColorStop(0, '#fff7d1');
    fg.addColorStop(0.4, skin.secondary);
    fg.addColorStop(1, 'rgba(255,140,40,0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.moveTo(-size * 0.42, -5.5);
    ctx.lineTo(-size * 0.55 - flameLen, 0);
    ctx.lineTo(-size * 0.42, 5.5);
    ctx.closePath();
    ctx.fill();

    // Mini cube pilot riding atop the ship
    ctx.save();
    ctx.translate(1, -size * 0.24);
    drawCubeFace(ctx, skin, size * 0.58, false);
    ctx.restore();

    // Sculpted ship hull with fast layered outer glow
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-size * 0.58, size * 0.14);
    ctx.lineTo(-size * 0.42, -size * 0.08);
    ctx.lineTo(size * 0.28, -size * 0.06);
    ctx.quadraticCurveTo(size * 0.72, size * 0.08, size * 0.46, size * 0.34);
    ctx.lineTo(-size * 0.48, size * 0.36);
    ctx.closePath();
    ctx.strokeStyle = skin.glow;
    ctx.lineWidth = 7;
    ctx.globalAlpha = 0.35;
    ctx.stroke();
    ctx.globalAlpha = 1;
    const hullGrad = ctx.createLinearGradient(0, -size * 0.1, 0, size * 0.36);
    hullGrad.addColorStop(0, shadeColor(skin.primary, 18));
    hullGrad.addColorStop(1, shadeColor(skin.primary, -35));
    ctx.fillStyle = hullGrad;
    ctx.fill();
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = '#090b0e';
    ctx.stroke();

    // Glowing cockpit strip
    ctx.fillStyle = skin.secondary;
    ctx.beginPath();
    ctx.roundRect(-size * 0.22, size * 0.08, size * 0.52, size * 0.12, 4);
    ctx.fill();
    ctx.restore();
  } else {
    // Wave dart with fast layered outer glow
    ctx.rotate(rotationRad);
    const h = size * 0.46;
    ctx.beginPath();
    ctx.moveTo(size * 0.56, 0);
    ctx.lineTo(-size * 0.42, -h);
    ctx.lineTo(-size * 0.2, 0);
    ctx.lineTo(-size * 0.42, h);
    ctx.closePath();
    ctx.strokeStyle = skin.glow;
    ctx.lineWidth = 8;
    ctx.globalAlpha = 0.35;
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = skin.primary;
    ctx.fill();
    ctx.lineWidth = 2.8;
    ctx.strokeStyle = '#090b0e';
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(size * 0.34, 0);
    ctx.lineTo(-size * 0.16, -h * 0.52);
    ctx.lineTo(-size * 0.06, 0);
    ctx.lineTo(-size * 0.16, h * 0.52);
    ctx.closePath();
    ctx.fillStyle = skin.secondary;
    ctx.fill();
  }

  ctx.restore();
}

function drawMiniStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  fill: string
): void {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 === 0 ? outerR : innerR;
    if (i === 0) ctx.moveTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad);
    else ctx.lineTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function shadeColor(hex: string, percent: number): string {
  const num = parseInt(hex.replace('#', ''), 16);
  const r = Math.min(255, Math.max(0, (num >> 16) + percent));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 0x00ff) + percent));
  const b = Math.min(255, Math.max(0, (num & 0x0000ff) + percent));
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

function drawExclusiveCubeFace(
  ctx: CanvasRenderingContext2D,
  id: SkinId,
  half: number,
  size: number,
  r: number,
  u: number
): void {
  const frameGrad = ctx.createLinearGradient(-half, -half, half, half);
  let eyeColor = '#fff6dc';
  let coreColor = '#ffd966';
  let innerBg = '#06040a';

  switch (id) {
    case 'moonlight_phantom':
      frameGrad.addColorStop(0, '#ffffff');
      frameGrad.addColorStop(0.5, '#d6e2ff');
      frameGrad.addColorStop(1, '#f6eedc');
      eyeColor = '#f8f2e4';
      coreColor = '#b9ceff';
      innerBg = '#06050e';
      break;
    case 'cathedral_gold':
      frameGrad.addColorStop(0, '#fff7dc');
      frameGrad.addColorStop(0.5, '#ffcf66');
      frameGrad.addColorStop(1, '#fff0b8');
      eyeColor = '#fff3cf';
      coreColor = '#ffd466';
      innerBg = '#050307';
      break;
    case 'crimson_rose':
      frameGrad.addColorStop(0, '#ff85a6');
      frameGrad.addColorStop(0.5, '#ff1f4b');
      frameGrad.addColorStop(1, '#ffd4e0');
      eyeColor = '#ff4d73';
      coreColor = '#ff1f4b';
      innerBg = '#0e0206';
      break;
    case 'clockwork_archon':
      frameGrad.addColorStop(0, '#ffe6a3');
      frameGrad.addColorStop(0.5, '#c98426');
      frameGrad.addColorStop(1, '#f5c767');
      eyeColor = '#ffd266';
      coreColor = '#e89d30';
      innerBg = '#0d0804';
      break;
    case 'chopin_nocturne':
      frameGrad.addColorStop(0, '#e8f1ff');
      frameGrad.addColorStop(0.5, '#6e9eff');
      frameGrad.addColorStop(1, '#c8dcff');
      eyeColor = '#d8e8ff';
      coreColor = '#7cb2ff';
      innerBg = '#050716';
      break;
    case 'inferno_toccata':
      frameGrad.addColorStop(0, '#ffe16b');
      frameGrad.addColorStop(0.5, '#ff4514');
      frameGrad.addColorStop(1, '#ff9914');
      eyeColor = '#ff7b1a';
      coreColor = '#ffdd55';
      innerBg = '#120302';
      break;
    case 'glacier_requiem':
      frameGrad.addColorStop(0, '#ffffff');
      frameGrad.addColorStop(0.5, '#52d4ff');
      frameGrad.addColorStop(1, '#c4f6ff');
      eyeColor = '#8ceeff';
      coreColor = '#e0fbff';
      innerBg = '#040e1a';
      break;
    case 'emerald_baroque':
      frameGrad.addColorStop(0, '#ffe078');
      frameGrad.addColorStop(0.5, '#2ed98c');
      frameGrad.addColorStop(1, '#a8ffd6');
      eyeColor = '#4bf0a6';
      coreColor = '#ffe078';
      innerBg = '#030f0b';
      break;
    case 'violet_organ':
      frameGrad.addColorStop(0, '#f5ccff');
      frameGrad.addColorStop(0.5, '#b85cff');
      frameGrad.addColorStop(1, '#ff96e0');
      eyeColor = '#d699ff';
      coreColor = '#ffe078';
      innerBg = '#0d0418';
      break;
    default: // celestial_symphony
      frameGrad.addColorStop(0, '#ffffff');
      frameGrad.addColorStop(0.5, '#ffe078');
      frameGrad.addColorStop(1, '#a8e6ff');
      eyeColor = '#fff6d1';
      coreColor = '#a8e6ff';
      innerBg = '#100b22';
      break;
  }

  // Glowing luminous outer bevel (obsidian + radiant gold/accent style)
  ctx.strokeStyle = frameGrad;
  ctx.lineWidth = 2.6 * u;
  ctx.beginPath();
  ctx.roundRect(-half + 1.5 * u, -half + 1.5 * u, size - 3 * u, size - 3 * u, r);
  ctx.stroke();

  // Inner chamber
  ctx.fillStyle = innerBg;
  ctx.beginPath();
  ctx.roundRect(-half + 5 * u, -half + 5 * u, size - 10 * u, size - 10 * u, Math.max(2, r - 2 * u));
  ctx.fill();

  // Signature center motif per skin
  ctx.save();
  if (id === 'moonlight_phantom') {
    // Full moon disc + crescent cut
    ctx.fillStyle = '#f6eedc';
    ctx.beginPath();
    ctx.arc(0, -1 * u, 9.5 * u, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = innerBg;
    ctx.beginPath();
    ctx.arc(3.5 * u, -2.2 * u, 7.6 * u, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'cathedral_gold') {
    // Glowing lancet arch
    ctx.strokeStyle = frameGrad;
    ctx.lineWidth = 1.6 * u;
    ctx.beginPath();
    ctx.moveTo(-9 * u, 11 * u);
    ctx.lineTo(-9 * u, -1 * u);
    ctx.quadraticCurveTo(-9 * u, -11 * u, 0, -13 * u);
    ctx.quadraticCurveTo(9 * u, -11 * u, 9 * u, -1 * u);
    ctx.lineTo(9 * u, 11 * u);
    ctx.closePath();
    ctx.stroke();
    // Crossbar inside arch
    ctx.beginPath();
    ctx.moveTo(0, -12.5 * u);
    ctx.lineTo(0, 11 * u);
    ctx.moveTo(-8.5 * u, 2 * u);
    ctx.lineTo(8.5 * u, 2 * u);
    ctx.stroke();
  } else if (id === 'crimson_rose') {
    // Layered crimson rose emblem
    ctx.fillStyle = '#990f32';
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * 5.2 * u, Math.sin(a) * 5.2 * u + 1 * u, 5 * u, 3.3 * u, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ff4d73';
    ctx.beginPath();
    ctx.arc(0, 1 * u, 4.2 * u, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'clockwork_archon') {
    // Recessed brass gear teeth
    ctx.strokeStyle = frameGrad;
    ctx.lineWidth = 1.7 * u;
    ctx.beginPath();
    ctx.arc(0, 0.5 * u, 9 * u, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 8.5 * u, Math.sin(a) * 8.5 * u + 0.5 * u);
      ctx.lineTo(Math.cos(a) * 12.2 * u, Math.sin(a) * 12.2 * u + 0.5 * u);
      ctx.stroke();
    }
  } else if (id === 'chopin_nocturne') {
    // Tiny ivory piano keyboard along bottom inside face
    const kw = (size - 12 * u) / 7;
    for (let i = 0; i < 7; i++) {
      ctx.fillStyle = '#e8f1ff';
      ctx.fillRect(-half + 6 * u + i * kw, 4.5 * u, kw - 0.8 * u, 7.5 * u);
      if (i !== 2 && i !== 6) {
        ctx.fillStyle = '#080a1c';
        ctx.fillRect(-half + 6 * u + i * kw + kw * 0.62, 4.5 * u, kw * 0.62, 4.6 * u);
      }
    }
    drawMiniStar(ctx, 0, -9 * u, 4 * u, 1.8 * u, '#c8dcff');
  } else if (id === 'inferno_toccata') {
    // Diagonal magma fissure glow
    ctx.strokeStyle = '#ff3b14';
    ctx.lineWidth = 2 * u;
    ctx.beginPath();
    ctx.moveTo(-12 * u, -12 * u);
    ctx.lineTo(-3 * u, -2 * u);
    ctx.lineTo(2 * u, 5 * u);
    ctx.lineTo(12 * u, 11 * u);
    ctx.moveTo(11 * u, -11 * u);
    ctx.lineTo(2 * u, -2 * u);
    ctx.moveTo(-11 * u, 11 * u);
    ctx.lineTo(-2 * u, 3 * u);
    ctx.stroke();
  } else if (id === 'glacier_requiem') {
    // Diamond frost prism
    ctx.fillStyle = 'rgba(124, 232, 255, 0.25)';
    ctx.strokeStyle = '#a8f2ff';
    ctx.lineWidth = 1.6 * u;
    ctx.beginPath();
    ctx.moveTo(0, -13 * u);
    ctx.lineTo(11 * u, 0);
    ctx.lineTo(0, 13 * u);
    ctx.lineTo(-11 * u, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (id === 'emerald_baroque') {
    // Ornate diamond filigree
    ctx.strokeStyle = '#ffe078';
    ctx.lineWidth = 1.3 * u;
    ctx.beginPath();
    ctx.roundRect(-10.5 * u, -10.5 * u, 21 * u, 21 * u, 4 * u);
    ctx.stroke();
    ctx.fillStyle = '#3ee69a';
    ctx.beginPath();
    ctx.moveTo(0, -8 * u);
    ctx.lineTo(5 * u, 0);
    ctx.lineTo(0, 8 * u);
    ctx.lineTo(-5 * u, 0);
    ctx.closePath();
    ctx.fill();
  } else if (id === 'violet_organ') {
    // Vertical organ pipes inside frame
    const heights = [12, 18, 22, 18, 12];
    heights.forEach((ph, idx) => {
      const px = (-2 + idx) * 4.4 * u;
      ctx.fillStyle = idx === 2 ? '#ffe078' : 'rgba(201,120,255,0.45)';
      ctx.fillRect(px - 1.5 * u, 11 * u - ph * u, 3 * u, ph * u);
    });
  } else {
    // celestial_symphony: radiant sunburst star
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.strokeStyle = i % 2 === 0 ? '#fff1b8' : '#a8e6ff';
      ctx.lineWidth = 1.6 * u;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 5 * u, Math.sin(a) * 5 * u);
      ctx.lineTo(Math.cos(a) * 13 * u, Math.sin(a) * 13 * u);
      ctx.stroke();
    }
    drawMiniStar(ctx, 0, 0, 7 * u, 3 * u, '#ffffff');
  }
  ctx.restore();

  // Sharp iconic Geometry Dash slanted glowing eyes (matches reference keyart aesthetic!)
  ctx.fillStyle = eyeColor;
  ctx.beginPath();
  ctx.moveTo(-11.5 * u, -4.5 * u);
  ctx.lineTo(-2.5 * u, -1.2 * u);
  ctx.lineTo(-10.2 * u, 1.8 * u);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(11.5 * u, -4.5 * u);
  ctx.lineTo(2.5 * u, -1.2 * u);
  ctx.lineTo(10.2 * u, 1.8 * u);
  ctx.closePath();
  ctx.fill();

  // Crisp bright pupil dot
  ctx.fillStyle = coreColor;
  ctx.beginPath();
  ctx.arc(-6.4 * u, -1.2 * u, 1.2 * u, 0, Math.PI * 2);
  ctx.arc(6.4 * u, -1.2 * u, 1.2 * u, 0, Math.PI * 2);
  ctx.fill();

  // Tiny sovereign crown mark on top edge
  ctx.fillStyle = frameGrad;
  ctx.beginPath();
  ctx.moveTo(-7.5 * u, -half + 4.5 * u);
  ctx.lineTo(-5.5 * u, -half - 0.8 * u);
  ctx.lineTo(-2.2 * u, -half + 2.8 * u);
  ctx.lineTo(0, -half - 1.8 * u);
  ctx.lineTo(2.2 * u, -half + 2.8 * u);
  ctx.lineTo(5.5 * u, -half - 0.8 * u);
  ctx.lineTo(7.5 * u, -half + 4.5 * u);
  ctx.closePath();
  ctx.fill();
}

function drawExclusiveOuterVfx(
  ctx: CanvasRenderingContext2D,
  id: SkinId,
  size: number,
  timeSec: number
): void {
  const pulse = 0.5 + 0.5 * Math.sin(timeSec * 4.8);
  ctx.save();

  switch (id) {
    case 'moonlight_phantom': {
      // Luminous pearl full moon halo behind cube + 2 drifting silver crescents
      const r = size * 0.78;
      ctx.strokeStyle = 'rgba(246, 238, 220, 0.55)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 2; i++) {
        const a = timeSec * 1.4 + i * Math.PI;
        const cx = Math.cos(a) * size * 0.82;
        const cy = Math.sin(a) * size * 0.42;
        ctx.fillStyle = '#e8f0ff';
        ctx.beginPath();
        ctx.arc(cx, cy, size * 0.11, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'cathedral_gold': {
      // Double orbital golden musical staff rings
      ctx.strokeStyle = '#ffdf96';
      ctx.lineWidth = 1.5;
      ctx.globalAlpha = 0.6 + pulse * 0.25;
      ctx.beginPath();
      ctx.ellipse(0, 0, size * 0.82, size * 0.34, Math.sin(timeSec * 0.9) * 0.35, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 0.38 + pulse * 0.2;
      ctx.beginPath();
      ctx.ellipse(0, 0, size * 0.74, size * 0.28, -Math.sin(timeSec * 0.9) * 0.35, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    case 'crimson_rose': {
      // 4 swirling crimson rose petals
      for (let i = 0; i < 4; i++) {
        const a = timeSec * 2.1 + (i * Math.PI) / 2;
        const px = Math.cos(a) * size * 0.78;
        const py = Math.sin(a) * size * 0.56;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(a + 0.6);
        ctx.fillStyle = i % 2 === 0 ? '#ff335c' : '#a80f36';
        ctx.beginPath();
        ctx.ellipse(0, 0, size * 0.14, size * 0.07, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      break;
    }
    case 'clockwork_archon': {
      // Twin counter-rotating antique brass gear halos
      const drawMiniGear = (gx: number, gy: number, gr: number, rot: number) => {
        ctx.save();
        ctx.translate(gx, gy);
        ctx.rotate(rot);
        ctx.strokeStyle = '#f5be52';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, gr, 0, Math.PI * 2);
        ctx.stroke();
        for (let t = 0; t < 8; t++) {
          const ta = (t * Math.PI) / 4;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ta) * gr, Math.sin(ta) * gr);
          ctx.lineTo(Math.cos(ta) * (gr + 4), Math.sin(ta) * (gr + 4));
          ctx.stroke();
        }
        ctx.restore();
      };
      drawMiniGear(-size * 0.56, -size * 0.28, size * 0.2, timeSec * 1.8);
      drawMiniGear(size * 0.56, size * 0.28, size * 0.18, -timeSec * 2.2);
      break;
    }
    case 'chopin_nocturne': {
      // Drifting 4-point silver stars constellation
      for (let i = 0; i < 4; i++) {
        const a = timeSec * 1.2 + i * (Math.PI / 2);
        const sx = Math.cos(a) * size * 0.78;
        const sy = Math.sin(a * 1.15) * size * 0.48;
        drawMiniStar(ctx, sx, sy, size * 0.11, size * 0.045, i % 2 === 0 ? '#e6f0ff' : '#8fb8ff');
      }
      break;
    }
    case 'inferno_toccata': {
      // Sweeping magma ember wings
      const spread = size * (0.74 + pulse * 0.1);
      [-1, 1].forEach((side) => {
        ctx.save();
        ctx.scale(side, 1);
        ctx.rotate(Math.sin(timeSec * 6.5) * 0.14);
        ctx.fillStyle = 'rgba(22, 6, 4, 0.9)';
        ctx.strokeStyle = '#ff6b1a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(size * 0.36, -size * 0.12);
        ctx.lineTo(spread, -size * 0.42);
        ctx.lineTo(spread * 0.82, -size * 0.02);
        ctx.lineTo(spread * 0.92, size * 0.22);
        ctx.lineTo(size * 0.36, size * 0.26);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });
      break;
    }
    case 'glacier_requiem': {
      // 4 orbiting aurora crystal shards
      for (let i = 0; i < 4; i++) {
        const a = timeSec * 1.6 + (i * Math.PI) / 2;
        ctx.save();
        ctx.translate(Math.cos(a) * size * 0.76, Math.sin(a) * size * 0.48);
        ctx.rotate(a + Math.PI / 2);
        ctx.fillStyle = '#7ce8ff';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, -size * 0.14);
        ctx.lineTo(size * 0.07, 0);
        ctx.lineTo(0, size * 0.14);
        ctx.lineTo(-size * 0.07, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      break;
    }
    case 'emerald_baroque': {
      // Graceful emerald-gold leaf wings
      const spread = size * (0.7 + pulse * 0.08);
      [-1, 1].forEach((side) => {
        ctx.save();
        ctx.scale(side, 1);
        ctx.rotate(Math.sin(timeSec * 3.8) * 0.1);
        ctx.fillStyle = 'rgba(4, 22, 16, 0.88)';
        ctx.strokeStyle = '#3ee69a';
        ctx.lineWidth = 1.9;
        ctx.beginPath();
        ctx.moveTo(size * 0.34, 0);
        ctx.quadraticCurveTo(spread * 0.9, -size * 0.44, spread, -size * 0.18);
        ctx.quadraticCurveTo(spread * 0.86, size * 0.18, size * 0.36, size * 0.22);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });
      break;
    }
    case 'violet_organ': {
      // Vertical stained-glass halo rays
      ctx.strokeStyle = 'rgba(201, 120, 255, 0.65)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, size * 0.78, size * 0.38, -timeSec * 1.1, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = -2; i <= 2; i++) {
        const px = i * size * 0.18;
        const h = (3 - Math.abs(i)) * size * (0.14 + pulse * 0.05);
        ctx.fillStyle = i === 0 ? '#ffe078' : 'rgba(201,120,255,0.45)';
        ctx.fillRect(px - 2, -size * 0.56 - h, 4, h);
      }
      break;
    }
    case 'celestial_symphony': {
      // Double golden solar halo + luminous ivory wings
      const spread = size * (0.8 + pulse * 0.1);
      [-1, 1].forEach((side) => {
        ctx.save();
        ctx.scale(side, 1);
        ctx.rotate(Math.sin(timeSec * 4.2) * 0.11);
        ctx.fillStyle = 'rgba(255, 241, 184, 0.24)';
        ctx.strokeStyle = '#fff1b8';
        ctx.lineWidth = 2.1;
        ctx.beginPath();
        ctx.moveTo(size * 0.34, -size * 0.18);
        ctx.lineTo(spread, -size * 0.48);
        ctx.lineTo(spread * 0.88, -size * 0.06);
        ctx.lineTo(spread * 0.96, size * 0.18);
        ctx.lineTo(size * 0.36, size * 0.24);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });
      ctx.strokeStyle = '#fff1b8';
      ctx.lineWidth = 1.9;
      ctx.globalAlpha = 0.75 + pulse * 0.2;
      ctx.beginPath();
      ctx.ellipse(0, 0, size * 0.84, size * 0.32, timeSec * 1.3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#a8e6ff';
      ctx.beginPath();
      ctx.ellipse(0, 0, size * 0.74, size * 0.3, -timeSec * 1.3, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    default:
      break;
  }

  ctx.restore();
}
