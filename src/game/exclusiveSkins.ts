import type { SkinId } from './types';

export type LegendarySkinId =
  | 'maestro_sovereign'
  | 'rush_e_sovereign'
  | 'moonlight_phantom'
  | 'cathedral_gold'
  | 'crimson_rose'
  | 'clockwork_archon'
  | 'chopin_nocturne'
  | 'inferno_toccata'
  | 'glacier_requiem'
  | 'emerald_baroque'
  | 'violet_organ'
  | 'celestial_symphony';

export interface LegendarySkinMeta {
  id: LegendarySkinId;
  defaultName: string;
  tagline: string;
  freeRule?: string;
  features: [string, string];
  primary: string;
  secondary: string;
  sparkColor: string;
  accentBorder: string;
  accentGlow: string;
  buttonGradient: string;
  unitAmountCents: number;
  priceLabel: string;
}

export const EXCLUSIVE_SKINS: LegendarySkinMeta[] = [
  {
    id: 'maestro_sovereign',
    defaultName: 'Maestro Souverain',
    tagline: "Ailes célestes d'obsidienne, halo orbital doré, couronne royale et regard prisme cyan & or.",
    freeRule: 'Winter Wind ou 100 % des niveaux',
    features: ['Ailes animées & halo orbital exclusifs', 'Compatible Cube, Vaisseau & Vague'],
    primary: '#110d24',
    secondary: '#ffd95e',
    sparkColor: '#80eeff',
    accentBorder: 'border-[#ffd84a]/80',
    accentGlow: 'rgba(255, 222, 102, 0.44)',
    buttonGradient: 'from-[#ffd84a] via-[#ffb82e] to-[#ffd84a]',
    unitAmountCents: 199,
    priceLabel: '1,99 €',
  },
  {
    id: 'rush_e_sovereign',
    defaultName: 'Virtuose Rush E',
    tagline: 'Visière piano-OLED ardente, ailes éclair cramoisi & or, couronne acérée et glyphe E incandescent.',
    freeRule: 'Battre le niveau officiel Rush E',
    features: ['Ailes rapides cramoisi & halo inversé', 'Compatible Cube, Vaisseau & Vague'],
    primary: '#16060e',
    secondary: '#ff2f55',
    sparkColor: '#ff5c7c',
    accentBorder: 'border-[#ff335c]/80',
    accentGlow: 'rgba(255, 47, 85, 0.42)',
    buttonGradient: 'from-[#ff335c] via-[#ff7b39] to-[#ffd84a]',
    unitAmountCents: 199,
    priceLabel: '1,99 €',
  },
  {
    id: 'moonlight_phantom',
    defaultName: 'Spectre Sélène',
    tagline: 'Obsidienne nocturne, halo de pleine lune nacrée et croissants argentés en lévitation.',
    features: ['Halo lunaire & croissants en orbite', 'Compatible Cube, Vaisseau & Vague'],
    primary: '#0a0812',
    secondary: '#f6eedc',
    sparkColor: '#d9e4ff',
    accentBorder: 'border-[#f6eedc]/75',
    accentGlow: 'rgba(246, 238, 220, 0.36)',
    buttonGradient: 'from-[#f6eedc] via-[#cdd7f0] to-[#f6eedc]',
    unitAmountCents: 199,
    priceLabel: '1,99 €',
  },
  {
    id: 'cathedral_gold',
    defaultName: "Cathédrale d'Or",
    tagline: 'Cube d’obsidienne pure ciselé d’or incandescent, ogive gothique et portées flottantes.',
    features: ['Ogive gothique & portées orbitales', 'Compatible Cube, Vaisseau & Vague'],
    primary: '#07050a',
    secondary: '#ffdf96',
    sparkColor: '#ffbe4d',
    accentBorder: 'border-[#ffdf96]/80',
    accentGlow: 'rgba(255, 223, 150, 0.40)',
    buttonGradient: 'from-[#fff2c2] via-[#f0b446] to-[#ffdf96]',
    unitAmountCents: 199,
    priceLabel: '1,99 €',
  },
  {
    id: 'crimson_rose',
    defaultName: 'Rose Écarlate',
    tagline: 'Velours carmin sombre, cœur d’épines lumineux et pétales de rose tournoyant autour du cube.',
    features: ['Pétales écarlates animés en spirale', 'Compatible Cube, Vaisseau & Vague'],
    primary: '#150409',
    secondary: '#ff335c',
    sparkColor: '#ff7fa0',
    accentBorder: 'border-[#ff335c]/80',
    accentGlow: 'rgba(255, 51, 92, 0.40)',
    buttonGradient: 'from-[#ff335c] via-[#d91e4f] to-[#ff7fa0]',
    unitAmountCents: 199,
    priceLabel: '1,99 €',
  },
  {
    id: 'clockwork_archon',
    defaultName: 'Horloger Astral',
    tagline: 'Bronze antique forgé et laiton doré avec deux engrenages d’horlogerie contrarotatifs.',
    features: ['Engrenages dorés contrarotatifs', 'Compatible Cube, Vaisseau & Vague'],
    primary: '#140e07',
    secondary: '#f5be52',
    sparkColor: '#ffe299',
    accentBorder: 'border-[#f5be52]/80',
    accentGlow: 'rgba(245, 190, 82, 0.38)',
    buttonGradient: 'from-[#f5be52] via-[#c98426] to-[#ffe299]',
    unitAmountCents: 199,
    priceLabel: '1,99 €',
  },
  {
    id: 'chopin_nocturne',
    defaultName: "Nocturne d'Ébène",
    tagline: 'Indigo de minuit, visière en clavier de piano nacré et constellation d’étoiles argentées.',
    features: ['Clavier nacré & constellation mobile', 'Compatible Cube, Vaisseau & Vague'],
    primary: '#080a1c',
    secondary: '#c8dcff',
    sparkColor: '#8fb8ff',
    accentBorder: 'border-[#a8c8ff]/75',
    accentGlow: 'rgba(168, 200, 255, 0.38)',
    buttonGradient: 'from-[#c8dcff] via-[#6e9eff] to-[#e6f0ff]',
    unitAmountCents: 199,
    priceLabel: '1,99 €',
  },
  {
    id: 'inferno_toccata',
    defaultName: 'Toccata Infernale',
    tagline: 'Cœur de magma charbon, failles incandescentes, couronne ardente et ailes de braise.',
    features: ['Ailes de braise & étincelles vives', 'Compatible Cube, Vaisseau & Vague'],
    primary: '#160604',
    secondary: '#ff6b1a',
    sparkColor: '#ffc84a',
    accentBorder: 'border-[#ff6b1a]/85',
    accentGlow: 'rgba(255, 107, 26, 0.45)',
    buttonGradient: 'from-[#ff6b1a] via-[#ff3b14] to-[#ffd24a]',
    unitAmountCents: 249,
    priceLabel: '2,49 €',
  },
  {
    id: 'glacier_requiem',
    defaultName: 'Requiem Boréal',
    tagline: 'Givre abyssal sculpté en cristal cyan, couronne de diamant et éclats boréaux en orbite.',
    features: ['Cristaux boréaux & couronne de givre', 'Compatible Cube, Vaisseau & Vague'],
    primary: '#061322',
    secondary: '#7ce8ff',
    sparkColor: '#d4f8ff',
    accentBorder: 'border-[#7ce8ff]/80',
    accentGlow: 'rgba(124, 232, 255, 0.42)',
    buttonGradient: 'from-[#7ce8ff] via-[#3bb4ff] to-[#d9f7ff]',
    unitAmountCents: 249,
    priceLabel: '2,49 €',
  },
  {
    id: 'emerald_baroque',
    defaultName: "Baroque d'Émeraude",
    tagline: 'Émeraude royale cerclée de filigrane doré avec ailes harmoniques lumineuses.',
    features: ['Ailes harmoniques émeraude & or', 'Compatible Cube, Vaisseau & Vague'],
    primary: '#041610',
    secondary: '#3ee69a',
    sparkColor: '#ffe078',
    accentBorder: 'border-[#3ee69a]/80',
    accentGlow: 'rgba(62, 230, 154, 0.40)',
    buttonGradient: 'from-[#3ee69a] via-[#1ab874] to-[#a8ffd6]',
    unitAmountCents: 249,
    priceLabel: '2,49 €',
  },
  {
    id: 'violet_organ',
    defaultName: 'Orgue Impérial',
    tagline: 'Améthyste de cathédrale, prisme de vitrail illuminé et tuyaux d’orgue dorés.',
    features: ['Prisme vitrail & tuyaux d’orgue', 'Compatible Cube, Vaisseau & Vague'],
    primary: '#150724',
    secondary: '#c978ff',
    sparkColor: '#ff96e0',
    accentBorder: 'border-[#c978ff]/80',
    accentGlow: 'rgba(201, 120, 255, 0.42)',
    buttonGradient: 'from-[#c978ff] via-[#8c3dff] to-[#f0b8ff]',
    unitAmountCents: 249,
    priceLabel: '2,49 €',
  },
  {
    id: 'celestial_symphony',
    defaultName: 'Symphonie Céleste',
    tagline: 'Édition suprême astral or blanc : double halo solaire, ailes clé de sol et aura radiante.',
    features: ['Double halo solaire & ailes clé de sol', 'Compatible Cube, Vaisseau & Vague'],
    primary: '#18122b',
    secondary: '#fff1b8',
    sparkColor: '#ffcf66',
    accentBorder: 'border-[#fff1b8]/90',
    accentGlow: 'rgba(255, 241, 184, 0.50)',
    buttonGradient: 'from-[#fff6d1] via-[#ffd84a] to-[#a8e6ff]',
    unitAmountCents: 299,
    priceLabel: '2,99 €',
  },
];

export const EXCLUSIVE_SKIN_IDS: readonly LegendarySkinId[] = EXCLUSIVE_SKINS.map((s) => s.id);

export function isExclusiveSkinId(raw: unknown): raw is LegendarySkinId {
  return typeof raw === 'string' && (EXCLUSIVE_SKIN_IDS as readonly string[]).includes(raw);
}

export function buildAllExclusiveUnlockedMap(): Record<string, boolean> {
  const map: Record<string, boolean> = {};
  for (const id of EXCLUSIVE_SKIN_IDS) map[id] = true;
  return map;
}

export function getExclusiveMeta(id: SkinId): LegendarySkinMeta | undefined {
  return EXCLUSIVE_SKINS.find((s) => s.id === id);
}
