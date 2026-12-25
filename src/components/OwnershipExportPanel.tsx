import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Code2,
  Copy,
  Download,
  FileJson,
  FileText,
  Film,
  Music2,
  RotateCcw,
  Terminal,
  Upload,
} from './Icons';
import { sanitizeAdminConfig } from '../game/admin';
import {
  buildCommandsGuide,
  buildFullGameExportPackage,
  buildShareableScript,
  buildTypeScriptDataSnippet,
  type MediaManifestItem,
} from '../game/exportKit';
import { clearAllMedia, listAllMediaEntries, type StoredMediaEntry } from '../game/mediaStore';
import type { AdminConfig, LevelData, SavedProgress } from '../game/types';

type ExportView = 'json' | 'script' | 'typescript' | 'guide';

interface OwnershipExportPanelProps {
  adminConfig: AdminConfig;
  allLevels: LevelData[];
  progress: SavedProgress;
  onUpdateConfig: (next: AdminConfig) => void;
  onResetConfig: () => void;
  onMediaChanged?: () => void;
  onNotice: (msg: string) => void;
  onError: (msg: string) => void;
}

function downloadTextFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} Mo`;
}

export function OwnershipExportPanel({
  adminConfig,
  allLevels,
  progress,
  onUpdateConfig,
  onResetConfig,
  onMediaChanged,
  onNotice,
  onError,
}: OwnershipExportPanelProps) {
  const [view, setView] = useState<ExportView>('json');
  const [copied, setCopied] = useState(false);
  const [pasteText, setPasteText] = useState('');
  const [mediaEntries, setMediaEntries] = useState<StoredMediaEntry[]>([]);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const previewRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    void listAllMediaEntries().then(setMediaEntries);
  }, []);

  const mediaManifest: MediaManifestItem[] = useMemo(
    () =>
      mediaEntries.map((m) => ({
        key: m.key,
        name: m.name,
        mime: m.mime,
        sizeBytes: m.size,
      })),
    [mediaEntries]
  );

  const exportPkg = useMemo(
    () => buildFullGameExportPackage(adminConfig, allLevels, progress, mediaManifest),
    [adminConfig, allLevels, progress, mediaManifest]
  );

  const contentMap = useMemo<Record<ExportView, { text: string; filename: string; mime: string }>>(
    () => ({
      json: {
        text: JSON.stringify(exportPkg, null, 2),
        filename: 'sonate-gd-pack-complet.json',
        mime: 'application/json',
      },
      script: {
        text: buildShareableScript(exportPkg),
        filename: 'sonate-gd-script-partage.js',
        mime: 'application/javascript',
      },
      typescript: {
        text: buildTypeScriptDataSnippet(adminConfig, allLevels),
        filename: 'exportedGameData.ts',
        mime: 'text/typescript',
      },
      guide: {
        text: buildCommandsGuide(adminConfig, allLevels),
        filename: 'sonate-gd-guide-commandes.md',
        mime: 'text/markdown',
      },
    }),
    [adminConfig, allLevels, exportPkg]
  );

  const activeData = contentMap[view];

  const handleCopy = async (text: string, label: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else if (previewRef.current) {
        previewRef.current.select();
        document.execCommand('copy');
      }
      setCopied(true);
      onNotice(`${label} copié dans le presse-papiers !`);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      onError('Impossible de copier automatiquement. Sélectionne le texte manuellement.');
    }
  };

  const applyImportedObject = (parsed: unknown) => {
    if (!parsed || typeof parsed !== 'object') {
      onError('Données invalides : format JSON attendu.');
      return;
    }
    const obj = parsed as Record<string, unknown>;
    // Accept either a FullGameExportPackage (with .adminConfig) or a raw AdminConfig
    const rawConfig = obj.adminConfig && typeof obj.adminConfig === 'object' ? obj.adminConfig : obj;
    const clean = sanitizeAdminConfig(rawConfig);
    onUpdateConfig(clean);
    onNotice('Pack complet importé et appliqué en direct !');
    setPasteText('');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        applyImportedObject(JSON.parse(String(reader.result)));
      } catch {
        onError('Fichier JSON invalide.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleImportPaste = () => {
    if (!pasteText.trim()) {
      onError('Colle d’abord un JSON dans la zone ci-dessus.');
      return;
    }
    try {
      applyImportedObject(JSON.parse(pasteText));
    } catch {
      onError('Texte JSON invalide. Vérifie qu’il n’est pas tronqué.');
    }
  };

  const handleDownloadMedia = (entry: StoredMediaEntry) => {
    const url = URL.createObjectURL(entry.blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = entry.name || `${entry.key.replace(':', '-')}`;
    a.click();
    URL.revokeObjectURL(url);
    onNotice(`Fichier « ${entry.name} » téléchargé.`);
  };

  return (
    <div className="space-y-4 text-xs">
      {/* Ownership summary card */}
      <div className="p-4 rounded-xl bg-gradient-to-br from-[#ffd84a]/15 to-[#b460ff]/15 border border-[#ffd84a]/50 space-y-2">
        <h3 className="font-bold text-[#ffd84a] text-sm">
          Tes Données & Scripts — Propriété 100%
        </h3>
        <p className="text-[#e8dcff]">
          Copie ou télécharge l’intégralité de ton jeu : thème, touches clavier, menu, physique,
          niveaux complets, skins personnalisés et guide de commandes. Donne le script ou le JSON à
          n’importe qui pour reproduire ou modifier ton jeu sans dépendance.
        </p>
        <div className="flex flex-wrap gap-2 pt-1 text-[11px] font-bold">
          <span className="px-2.5 py-1 rounded-lg bg-black/40 border border-white/15">
            {exportPkg.stats.levelsCount} niveaux ({exportPkg.stats.totalObjects} objets)
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-black/40 border border-white/15">
            {exportPkg.stats.customSkinsCount} skins perso
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-black/40 border border-white/15">
            {exportPkg.stats.skinOverridesCount} skins modifiés
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-black/40 border border-white/15">
            {mediaEntries.length} médias importés
          </span>
        </div>
      </div>

      {/* Format switcher + Copy / Download actions */}
      <div className="space-y-2.5 p-3.5 rounded-xl bg-white/[0.04] border border-white/10">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
          {[
            { id: 'json', label: 'JSON Complet', icon: FileJson },
            { id: 'script', label: 'Script JS', icon: Terminal },
            { id: 'typescript', label: 'Code TS', icon: Code2 },
            { id: 'guide', label: 'Guide Commandes', icon: FileText },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setView(item.id as ExportView)}
                className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg font-bold border transition-colors ${
                  view === item.id
                    ? 'bg-[#ffd84a] text-[#110829] border-white'
                    : 'bg-black/35 border-white/10 text-[#cbbce8] hover:bg-white/10'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void handleCopy(activeData.text, activeData.filename)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#ffd84a] text-[#110829] font-bold hover:bg-[#ffe478]"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            Copier tout
          </button>
          <button
            type="button"
            onClick={() => {
              downloadTextFile(activeData.filename, activeData.text, activeData.mime);
              onNotice(`Téléchargement de ${activeData.filename} lancé.`);
            }}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white/12 hover:bg-white/22 font-semibold"
          >
            <Download className="w-4 h-4" />
            Télécharger ({activeData.filename})
          </button>
          <span className="ml-auto self-center text-[10px] text-white/50 font-mono-nums">
            {formatBytes(new Blob([activeData.text]).size)}
          </span>
        </div>

        <textarea
          ref={previewRef}
          readOnly
          value={activeData.text}
          rows={9}
          className="w-full p-3 rounded-lg bg-black/60 border border-white/15 font-mono text-[10px] leading-relaxed text-[#c6f3ff] resize-y"
        />
      </div>

      {/* Import / Paste restore */}
      <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10 space-y-2.5">
        <h4 className="font-bold text-[#ffd84a] text-sm">Importer / Restaurer un Pack</h4>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/20 font-semibold"
          >
            <Upload className="w-3.5 h-3.5" />
            Importer fichier .json
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={handleImportPaste}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-500/25 hover:bg-emerald-500/40 text-emerald-100 font-semibold"
          >
            <Check className="w-3.5 h-3.5" />
            Appliquer le JSON collé
          </button>
        </div>
        <textarea
          value={pasteText}
          onChange={(e) => setPasteText(e.target.value)}
          placeholder="Colle ici un JSON exporté depuis ton jeu…"
          rows={3}
          className="w-full p-2.5 rounded-lg bg-black/45 border border-white/15 font-mono text-[10px] text-white placeholder:text-white/35"
        />
      </div>

      {/* Imported IndexedDB Media List */}
      <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10 space-y-2">
        <h4 className="font-bold text-[#ffd84a]">Médias importés sur cet appareil ({mediaEntries.length})</h4>
        {mediaEntries.length === 0 ? (
          <p className="text-white/50">
            Aucune musique ni vidéo de fond importée pour l’instant.
          </p>
        ) : (
          <div className="space-y-1.5">
            {mediaEntries.map((entry) => (
              <div
                key={entry.key}
                className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-black/35 border border-white/10"
              >
                <div className="flex items-center gap-2 min-w-0">
                  {entry.key.startsWith('audio:') ? (
                    <Music2 className="w-4 h-4 text-[#52f0ff] shrink-0" />
                  ) : (
                    <Film className="w-4 h-4 text-fuchsia-300 shrink-0" />
                  )}
                  <div className="min-w-0">
                    <div className="truncate font-semibold text-white">{entry.name}</div>
                    <div className="text-[10px] text-white/45 font-mono-nums">
                      {entry.key} · {formatBytes(entry.size)}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleDownloadMedia(entry)}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 font-semibold shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  Récupérer
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Factory reset */}
      <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-400/35 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="font-bold text-red-200">Réinitialisation usine</h4>
          <p className="text-red-100/75 text-[11px]">
            Remet thème, touches, menu, physique, niveaux, skins et supprime les médias importés.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            void clearAllMedia().then(() => {
              onResetConfig();
              setMediaEntries([]);
              onMediaChanged?.();
              onNotice('Tout a été remis à zéro.');
            });
          }}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-red-500/25 hover:bg-red-500/40 text-red-100 font-bold"
        >
          <RotateCcw className="w-4 h-4" />
          Tout réinitialiser
        </button>
      </div>
    </div>
  );
}
