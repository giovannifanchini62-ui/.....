import { formatKeyCode } from './admin';
import type { AdminConfig, LevelData, SavedProgress } from './types';

export interface MediaManifestItem {
  key: string;
  name: string;
  mime: string;
  sizeBytes: number;
}

export interface FullGameExportPackage {
  format: 'sonate-geometry-dash-full-export';
  version: 2;
  exportedAt: string;
  gameTitle: string;
  stats: {
    levelsCount: number;
    customSkinsCount: number;
    skinOverridesCount: number;
    totalObjects: number;
    mediaAssetsCount: number;
  };
  adminConfig: AdminConfig;
  levels: LevelData[];
  progress: SavedProgress;
  mediaManifest: MediaManifestItem[];
}

export function buildFullGameExportPackage(
  adminConfig: AdminConfig,
  levels: LevelData[],
  progress: SavedProgress,
  mediaManifest: MediaManifestItem[]
): FullGameExportPackage {
  const totalObjects = levels.reduce((acc, l) => acc + (l.objects?.length ?? 0), 0);
  return {
    format: 'sonate-geometry-dash-full-export',
    version: 2,
    exportedAt: new Date().toISOString(),
    gameTitle: `${adminConfig.titleTop} ${adminConfig.titleMain}`.trim(),
    stats: {
      levelsCount: levels.length,
      customSkinsCount: adminConfig.customSkins?.length ?? 0,
      skinOverridesCount: Object.keys(adminConfig.skinOverrides ?? {}).length,
      totalObjects,
      mediaAssetsCount: mediaManifest.length,
    },
    adminConfig,
    levels,
    progress,
    mediaManifest,
  };
}

/**
 * Generates a self-contained JS script that anyone can paste into the browser
 * console (or run inside another build of the game) to immediately apply the
 * exact configuration, theme, keybindings, menu composition, physics, levels,
 * and custom skins.
 */
export function buildShareableScript(pkg: FullGameExportPackage): string {
  const payload = JSON.stringify(pkg.adminConfig, null, 2);
  const progressPayload = JSON.stringify(pkg.progress);
  return `// =========================================================================
// ${pkg.gameTitle} — Script complet de configuration & commandes
// Exporté le : ${new Date(pkg.exportedAt).toLocaleString('fr-FR')}
// Niveaux : ${pkg.stats.levelsCount} (${pkg.stats.totalObjects} objets) · Skins perso : ${pkg.stats.customSkinsCount}
// =========================================================================
(function applySonateGameData() {
  const CONFIG = ${payload};
  const PROGRESS = ${progressPayload};

  try {
    localStorage.setItem('opus-dash-admin-config-v1', JSON.stringify(CONFIG));
    localStorage.setItem('opus-dash-progress-v1', JSON.stringify(PROGRESS));
  } catch (err) {
    console.error('Erreur stockage local:', err);
  }

  if (typeof window.__SONATE_IMPORT_CONFIG__ === 'function') {
    window.__SONATE_IMPORT_CONFIG__(CONFIG);
    console.log('✅ Configuration appliquée en direct !');
  } else {
    console.log('✅ Configuration enregistrée. Recharge la page (F5) pour tout charger.');
  }
})();
`;
}

/**
 * Generates a clean TypeScript module snippet so a developer can drop all
 * levels, theme, keybindings, physics, and custom skins directly into source code.
 */
export function buildTypeScriptDataSnippet(
  adminConfig: AdminConfig,
  levels: LevelData[]
): string {
  return `// Données complètes exportées — ${adminConfig.titleTop} ${adminConfig.titleMain}
// Colle ce fichier dans src/game/exportedGameData.ts pour réutiliser 100% du jeu.

import type { AdminConfig, LevelData } from './types';

export const EXPORTED_ADMIN_CONFIG: AdminConfig = ${JSON.stringify(adminConfig, null, 2)};

export const EXPORTED_LEVELS: LevelData[] = ${JSON.stringify(levels, null, 2)};
`;
}

/**
 * Generates a human-readable shareable Markdown reference listing every control,
 * menu button, skin, level, boss setting, and physics multiplier.
 */
export function buildCommandsGuide(
  adminConfig: AdminConfig,
  levels: LevelData[]
): string {
  const k = adminConfig.keybindings;
  const p = adminConfig.physics;
  const t = adminConfig.touch;

  const lines: string[] = [
    `# ${adminConfig.titleTop} ${adminConfig.titleMain}`,
    `_${adminConfig.theme.subtitle}_`,
    ``,
    `## 1. Commandes Clavier`,
    `- Sauter / Voler / Vague : \`${formatKeyCode(k.jump)}\` (${k.jump})`,
    `- Pause : \`${formatKeyCode(k.pause)}\` (${k.pause}) ou \`Échap\``,
    `- Recommencer : \`${formatKeyCode(k.restart)}\` (${k.restart})`,
    `- Poser un repère (Entraînement) : \`${formatKeyCode(k.checkpoint)}\` (${k.checkpoint})`,
    `- Piano Tiles Pistes 1–4 : \`${formatKeyCode(k.pianoLane0)}\` / \`${formatKeyCode(k.pianoLane1)}\` / \`${formatKeyCode(k.pianoLane2)}\` / \`${formatKeyCode(k.pianoLane3)}\``,
    `- Boss Ange / Démon : ↑ \`${formatKeyCode(k.bossUp)}\` · ↓ \`${formatKeyCode(k.bossDown)}\` · ← \`${formatKeyCode(k.bossLeft)}\` · → \`${formatKeyCode(k.bossRight)}\``,
    ``,
    `## 2. Contrôles Tactiles & HUD`,
    `- Mode tactile : ${t.touchMode === 'button' ? 'Bouton dédié' : 'Écran entier'}`,
    `- Bouton Saut visible : ${t.showJumpButton ? `Oui (${t.jumpButtonSide}, taille ${t.jumpButtonSize}, "${t.jumpButtonLabel}")` : 'Non'}`,
    `- Labels pistes Piano Tiles : ${t.pianoLaneLabels.join(' · ')}`,
    `- Progression : Barre ${t.showProgressBar ? 'ON' : 'OFF'} · % ${adminConfig.showPercentHud ? 'ON' : 'OFF'} · Pièces ${t.showCoinsHud ? 'ON' : 'OFF'}`,
    ``,
    `## 3. Composition du Menu`,
    `- Haut : ${adminConfig.menuLayout.topButtons.map((b) => `${b.label || b.id}${b.visible ? '' : ' (masqué)'}`).join(', ')}`,
    `- Centre : ${adminConfig.menuLayout.trioButtons.map((b) => `${b.label || b.id}${b.visible ? '' : ' (masqué)'}`).join(', ')}`,
    `- Bas : ${adminConfig.menuLayout.bottomButtons.map((b) => `${b.label || b.id}${b.visible ? '' : ' (masqué)'}`).join(', ')}`,
    ``,
    `## 4. Thème & Couleurs`,
    `- Fond haut/bas : \`${adminConfig.theme.menuBgTop}\` → \`${adminConfig.theme.menuBgBottom}\``,
    `- Accent principal / secondaire : \`${adminConfig.theme.accentColor}\` / \`${adminConfig.theme.accentSecondary}\``,
    `- Texte : \`${adminConfig.theme.textColor}\` · Panneaux : \`${adminConfig.theme.panelBg}\` · Bordures : \`${adminConfig.theme.borderColor}\``,
    `- Barre HUD : \`${adminConfig.theme.hudBarColor}\` · Rayon boutons : ${adminConfig.theme.buttonRadius}px · Taille police : ×${adminConfig.theme.fontScale.toFixed(2)}`,
    ``,
    `## 5. Physique & Boss`,
    `- Vitesse globale : ×${adminConfig.speedGlobalMult.toFixed(2)} · Caméra : ×${adminConfig.cameraMotionMult.toFixed(2)}`,
    `- Cube : gravité ×${p.cubeGravityMult.toFixed(2)} · saut ×${p.cubeJumpMult.toFixed(2)}`,
    `- Vaisseau : gravité ×${p.shipGravityMult.toFixed(2)} · poussée ×${p.shipThrustMult.toFixed(2)}`,
    `- Vague : pente ×${p.waveSlopeMult.toFixed(2)} · Hitbox ×${p.hitboxForgiveness.toFixed(2)}`,
    `- Boss : ${p.bossHp} PV · ${p.bossHits} notes/vagues · Vitesse ×${adminConfig.bossSpeedMult.toFixed(2)} · Pression ×${adminConfig.bossPressureMult.toFixed(2)}`,
    `- Audio : Volume ${Math.round(adminConfig.masterVolume * 100)}% · Fondu entrée ${adminConfig.audioFadeInSec.toFixed(1)}s · Fondu sortie ${adminConfig.audioFadeOutSec.toFixed(1)}s`,
    ``,
    `## 6. Niveaux (${levels.length})`,
    ...levels.map(
      (l) =>
        `- **${l.number}. ${l.title}** (${l.composer}) — ${l.difficulty}, ${l.bpm} BPM, ${l.objects.length} objets${
          l.hasBossDuel ? `, Boss: ${l.bossKind ?? 'demon'}` : ''
        }`
    ),
    ``,
    `## 7. Skins Personnalisés (${adminConfig.customSkins.length})`,
    ...(adminConfig.customSkins.length === 0
      ? ['- Aucun skin créé pour le moment.']
      : adminConfig.customSkins.map(
          (s) =>
            `- **${s.name}** (\`${s.id}\`) — Primaire \`${s.primary}\`, Secondaire \`${s.secondary}\`, Aura \`${s.auraStyle ?? 'default'}\``
        )),
    ``,
    `## 8. Astuce Partage / Propriété 100%`,
    `Importe le fichier JSON complet depuis **Studio Admin → Export 100%** ou exécute le **Script JS** généré dans la console navigateur pour transférer l'intégralité de ton jeu à n'importe qui.`,
  ];

  return lines.join('\n');
}
