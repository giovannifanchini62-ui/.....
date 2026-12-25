import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Film,
  Image as ImageIcon,
  KeyRound,
  Keyboard,
  Layers,
  LogOut,
  Music2,
  Paintbrush,
  Palette,
  PenTool,
  Play,
  Plus,
  RotateCcw,
  Search,
  Shield,
  SlidersHorizontal,
  Smartphone,
  Square,
  Trash2,
  Upload,
  User,
  X,
} from './Icons';
import { ControlsMenuPanel } from './ControlsMenuPanel';
import { OwnershipExportPanel } from './OwnershipExportPanel';
import { SkinStudioPanel } from './SkinStudioPanel';
import { usePWAInstall } from '../hooks/usePWAInstall';
import {
  DEFAULT_THEME,
  claimOwnerAccount,
  isOwnerConfigured,
  loginAccount,
  registerPlayerAccount,
  sanitizeAdminConfig,
  updateOwnerCredentials,
  type SessionUser,
} from '../game/admin';
import { TRACK_SCORES } from '../game/audio';
import { BIOMES } from '../game/constants';
import { createEmptyCustomLevel } from '../game/levels';
import {
  audioMediaKey,
  bgMediaKey,
  clearAllMedia,
  deleteMediaBlob,
  getMediaObjectUrl,
  saveMediaBlob,
} from '../game/mediaStore';
import { PLAYER_SKINS, drawPlayer, getSkinById } from '../game/skins';
import type {
  AdminConfig,
  AdminThemeConfig,
  BiomeId,
  DifficultyLabel,
  GameMode,
  LevelData,
  LevelMediaMeta,
  SavedProgress,
  SkinId,
  TrackId,
} from '../game/types';

type ModalTab = 'account' | 'mobile' | 'theme' | 'controls' | 'game' | 'levels' | 'skins' | 'backup';

const SHARED_APP_URL =
  'https://ais-pre-jbv76hfgz5wlkgddesdwfw-568063444825.europe-west1.run.app';

interface AccountAdminModalProps {
  sessionUser: SessionUser | null;
  adminConfig: AdminConfig;
  allLevels: LevelData[];
  progress: SavedProgress;
  initialTab?: ModalTab;
  onAuthChange: (user: SessionUser | null) => void;
  onUpdateConfig: (next: AdminConfig) => void;
  onResetConfig: () => void;
  onOpenLevelEditor: (level: LevelData) => void;
  onMediaChanged?: () => void;
  onClose: () => void;
}

const TRACK_LIST = Object.values(TRACK_SCORES);

export function AccountAdminModal({
  sessionUser,
  adminConfig,
  allLevels,
  progress,
  initialTab = 'account',
  onAuthChange,
  onUpdateConfig,
  onResetConfig,
  onOpenLevelEditor,
  onMediaChanged,
  onClose,
}: AccountAdminModalProps) {
  const isAdmin = Boolean(sessionUser?.isAdmin);
  const [tab, setTab] = useState<ModalTab>(isAdmin ? initialTab : 'account');
  const [ownerExists, setOwnerExists] = useState<boolean>(() => isOwnerConfigured());
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [copiedUrl, setCopiedUrl] = useState(false);

  const mobileAppUrl = useMemo(() => {
    if (typeof window !== 'undefined' && window.location.origin.includes('ais-pre-')) {
      return window.location.origin;
    }
    return SHARED_APP_URL;
  }, []);

  // Auth form states
  const [authMode, setAuthMode] = useState<'login' | 'register' | 'claim'>(() =>
    isOwnerConfigured() ? 'login' : 'claim'
  );
  const [pseudo, setPseudo] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Admin editor sub-selections
  const [editingLevelId, setEditingLevelId] = useState<string>(allLevels[0]?.id ?? '');
  const [levelSearch, setLevelSearch] = useState('');
  const [editingSkinId, setEditingSkinId] = useState<SkinId>(PLAYER_SKINS[0].id);
  const [previewMode, setPreviewMode] = useState<GameMode>('cube');
  const [previewingAudio, setPreviewingAudio] = useState(false);
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);

  const fileRef = useRef<HTMLInputElement | null>(null);
  const urlInputRef = useRef<HTMLInputElement | null>(null);
  const levelAudioInputRef = useRef<HTMLInputElement | null>(null);
  const levelBgInputRef = useRef<HTMLInputElement | null>(null);
  const globalBgInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      previewAudioRef.current?.pause();
    };
  }, []);

  const filteredLevels = useMemo(() => {
    const q = levelSearch.trim().toLowerCase();
    if (!q) return allLevels;
    return allLevels.filter(
      (l) =>
        l.title.toLowerCase().includes(q) ||
        l.composer.toLowerCase().includes(q) ||
        l.difficulty.toLowerCase().includes(q)
    );
  }, [allLevels, levelSearch]);

  const selectedLevel = useMemo(
    () => allLevels.find((l) => l.id === editingLevelId) ?? allLevels[0] ?? null,
    [allLevels, editingLevelId]
  );

  const levelMeta: LevelMediaMeta = useMemo(
    () => (selectedLevel ? adminConfig.levelMediaMeta?.[selectedLevel.id] ?? {} : {}),
    [adminConfig.levelMediaMeta, selectedLevel]
  );

  const allSkins = useMemo(
    () => [...PLAYER_SKINS, ...(adminConfig.customSkins ?? [])],
    [adminConfig.customSkins]
  );

  const flashNotice = (msg: string) => {
    setAuthNotice(msg);
    setAuthError(null);
    window.setTimeout(() => setAuthNotice((p) => (p === msg ? null : p)), 3200);
  };

  const handleCopyMobileUrl = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(mobileAppUrl);
      } else if (urlInputRef.current) {
        urlInputRef.current.select();
        document.execCommand('copy');
      }
      setCopiedUrl(true);
      flashNotice('Lien mobile copié dans le presse-papiers.');
      window.setTimeout(() => setCopiedUrl(false), 2200);
    } catch {
      urlInputRef.current?.select();
      setAuthError('Sélectionne le lien et copie-le manuellement.');
    }
  };

  const handleDirectInstall = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) flashNotice('Application mobile installée avec la nouvelle icône.');
    } else {
      setTab('mobile');
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthNotice(null);
    setBusy(true);
    try {
      if (authMode === 'claim') {
        if (password !== confirmPw) throw new Error('Les mots de passe ne correspondent pas.');
        const user = await claimOwnerAccount(pseudo, password);
        setOwnerExists(true);
        onAuthChange(user);
        setPassword('');
        setConfirmPw('');
        setTab('theme');
        flashNotice('Compte propriétaire créé. Studio Admin A→Z complet déverrouillé !');
      } else if (authMode === 'register') {
        if (password !== confirmPw) throw new Error('Les mots de passe ne correspondent pas.');
        const user = await registerPlayerAccount(pseudo, password);
        onAuthChange(user);
        setPassword('');
        setConfirmPw('');
        flashNotice(`Compte joueur « ${user.pseudo} » créé.`);
      } else {
        const user = await loginAccount(pseudo, password);
        onAuthChange(user);
        setPassword('');
        if (user.isAdmin) {
          setTab('theme');
          flashNotice('Accès Admin A→Z déverrouillé pour cette session.');
        } else {
          flashNotice(`Connecté en tant que ${user.pseudo}.`);
        }
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Erreur de connexion.');
    } finally {
      setBusy(false);
    }
  };

  const handleChangeOwnerPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin || !sessionUser) return;
    setAuthError(null);
    if (password !== confirmPw) {
      setAuthError('Les mots de passe ne correspondent pas.');
      return;
    }
    setBusy(true);
    try {
      const updated = await updateOwnerCredentials(pseudo.trim() || sessionUser.pseudo, password);
      onAuthChange(updated);
      setPseudo('');
      setPassword('');
      setConfirmPw('');
      flashNotice('Identifiants propriétaire mis à jour.');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Impossible de mettre à jour.');
    } finally {
      setBusy(false);
    }
  };

  const patchConfig = (patch: Partial<AdminConfig>) => {
    onUpdateConfig({ ...adminConfig, ...patch });
  };

  const patchTheme = (patch: Partial<AdminThemeConfig>) => {
    onUpdateConfig({
      ...adminConfig,
      theme: { ...adminConfig.theme, ...patch },
    });
  };

  const patchLevel = (lvl: LevelData, patch: Partial<LevelData>) => {
    const updated: LevelData = { ...lvl, ...patch, updatedAt: Date.now() };
    onUpdateConfig({
      ...adminConfig,
      levelOverrides: { ...adminConfig.levelOverrides, [lvl.id]: updated },
    });
  };

  const patchLevelMeta = (levelId: string, patch: Partial<LevelMediaMeta>) => {
    const prev = adminConfig.levelMediaMeta?.[levelId] ?? {};
    onUpdateConfig({
      ...adminConfig,
      levelMediaMeta: {
        ...adminConfig.levelMediaMeta,
        [levelId]: { ...prev, ...patch },
      },
    });
  };

  const handleUploadLevelAudio = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !selectedLevel) return;
    try {
      await saveMediaBlob(audioMediaKey(selectedLevel.id), file, file.name);
      patchLevelMeta(selectedLevel.id, { audioName: file.name });
      onMediaChanged?.();
      flashNotice(`Audio « ${file.name} » importé pour ${selectedLevel.title} !`);
    } catch {
      setAuthError("Impossible d'enregistrer ce fichier audio.");
    }
  };

  const handleRemoveLevelAudio = async () => {
    if (!selectedLevel) return;
    previewAudioRef.current?.pause();
    setPreviewingAudio(false);
    await deleteMediaBlob(audioMediaKey(selectedLevel.id));
    patchLevelMeta(selectedLevel.id, { audioName: undefined });
    onMediaChanged?.();
    flashNotice('Audio personnalisé retiré (retour à la piste classique).');
  };

  const handleTogglePreviewLevelAudio = async () => {
    if (!selectedLevel) return;
    if (previewingAudio && previewAudioRef.current) {
      previewAudioRef.current.pause();
      setPreviewingAudio(false);
      return;
    }
    const found = await getMediaObjectUrl(audioMediaKey(selectedLevel.id));
    if (!found) return;
    if (!previewAudioRef.current) {
      previewAudioRef.current = new Audio();
    }
    previewAudioRef.current.src = found.url;
    previewAudioRef.current.volume = Math.min(1, adminConfig.masterVolume * 1.5);
    previewAudioRef.current.onended = () => setPreviewingAudio(false);
    void previewAudioRef.current.play().catch(() => {});
    setPreviewingAudio(true);
  };

  const handleUploadLevelBg = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !selectedLevel) return;
    const kind: 'image' | 'video' = file.type.startsWith('video/') ? 'video' : 'image';
    try {
      await saveMediaBlob(bgMediaKey(selectedLevel.id), file, file.name);
      patchLevelMeta(selectedLevel.id, {
        bgName: file.name,
        bgKind: kind,
        bgOpacity: levelMeta.bgOpacity ?? 0.72,
        bgBlur: levelMeta.bgBlur ?? 0,
        bgDim: levelMeta.bgDim ?? 0.3,
      });
      onMediaChanged?.();
      flashNotice(`Fond ${kind === 'video' ? 'vidéo' : 'image'} appliqué à ${selectedLevel.title} !`);
    } catch {
      setAuthError("Impossible d'enregistrer ce fond.");
    }
  };

  const handleRemoveLevelBg = async () => {
    if (!selectedLevel) return;
    await deleteMediaBlob(bgMediaKey(selectedLevel.id));
    patchLevelMeta(selectedLevel.id, { bgName: undefined, bgKind: undefined });
    onMediaChanged?.();
    flashNotice('Fond personnalisé du niveau retiré.');
  };

  const handleUploadGlobalBg = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const kind: 'image' | 'video' = file.type.startsWith('video/') ? 'video' : 'image';
    try {
      await saveMediaBlob(bgMediaKey('global'), file, file.name);
      patchConfig({ globalBgName: file.name, globalBgKind: kind });
      onMediaChanged?.();
      flashNotice(`Fond global ${kind === 'video' ? 'vidéo' : 'image'} importé !`);
    } catch {
      setAuthError("Impossible d'enregistrer ce fond global.");
    }
  };

  const handleRemoveGlobalBg = async () => {
    await deleteMediaBlob(bgMediaKey('global'));
    patchConfig({ globalBgName: undefined, globalBgKind: undefined });
    onMediaChanged?.();
    flashNotice('Fond global retiré.');
  };

  const handleAddLevel = () => {
    const created = createEmptyCustomLevel(`Niveau ${allLevels.length + 1}`);
    created.number = String(allLevels.length + 1);
    created.isOfficial = true;
    created.composer = 'Création Admin';
    onUpdateConfig({
      ...adminConfig,
      extraLevels: [...adminConfig.extraLevels, created],
    });
    setEditingLevelId(created.id);
    flashNotice('Nouveau niveau ajouté.');
  };

  const handleDuplicateLevel = (lvl: LevelData) => {
    const copy: LevelData = {
      ...structuredClone(lvl),
      id: `admin-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      title: `${lvl.title} (Copie)`,
      number: `${lvl.number}+`,
      isOfficial: true,
      updatedAt: Date.now(),
    };
    onUpdateConfig({
      ...adminConfig,
      extraLevels: [...adminConfig.extraLevels, copy],
    });
    setEditingLevelId(copy.id);
    flashNotice('Niveau dupliqué.');
  };

  const handleDeleteLevel = (lvl: LevelData) => {
    if (allLevels.length <= 1) {
      setAuthError('Impossible de supprimer le dernier niveau restant.');
      return;
    }
    const nextDeleted = Array.from(new Set([...adminConfig.deletedLevelIds, lvl.id]));
    const nextExtras = adminConfig.extraLevels.filter((e) => e.id !== lvl.id);
    onUpdateConfig({
      ...adminConfig,
      deletedLevelIds: nextDeleted,
      extraLevels: nextExtras,
    });
    const fallback = allLevels.find((l) => l.id !== lvl.id);
    if (fallback) setEditingLevelId(fallback.id);
    flashNotice(`Niveau « ${lvl.title} » retiré.`);
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="safe-pad fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-2 sm:p-4"
    >
      <div
        className="w-full max-w-5xl max-h-[94%] flex flex-col border-2 rounded-2xl shadow-[0_0_55px_rgba(140,70,255,0.45)] overflow-hidden text-[#f5ecff]"
        style={{
          backgroundColor: adminConfig.theme.panelBg,
          borderColor: adminConfig.theme.borderColor,
          color: adminConfig.theme.textColor,
        }}
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-6 py-3 border-b border-white/12 shrink-0">
          <div className="flex items-center gap-2.5">
            {isAdmin ? (
              <Shield className="w-5 h-5" style={{ color: adminConfig.theme.accentColor }} />
            ) : (
              <User className="w-5 h-5 text-[#7ad8ff]" />
            )}
            <h2 className="font-gd text-lg sm:text-2xl">
              {isAdmin ? 'Studio Admin A→Z' : 'Compte & Connexion'}
            </h2>
            {sessionUser && (
              <span
                className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${
                  isAdmin
                    ? 'bg-[#ffd84a]/20 text-[#ffd84a] border border-[#ffd84a]/50'
                    : 'bg-white/10 text-[#9ee8ff]'
                }`}
              >
                {sessionUser.pseudo}
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            aria-label="Fermer"
            className="p-1.5 rounded-lg text-[#c5b5eb] hover:text-white hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation tabs */}
        <div className="flex items-center gap-1.5 px-4 sm:px-6 py-2 border-b border-white/10 overflow-x-auto shrink-0">
          {(
            [
              { id: 'account', label: 'Compte', icon: KeyRound, show: true },
              { id: 'mobile', label: 'App Mobile', icon: Smartphone, show: isAdmin },
              { id: 'theme', label: 'Thème & Menu', icon: Paintbrush, show: isAdmin },
              { id: 'controls', label: 'Touches & Menu', icon: Keyboard, show: isAdmin },
              { id: 'game', label: 'Jeu & Audio', icon: SlidersHorizontal, show: isAdmin },
              { id: 'levels', label: `Niveaux (${allLevels.length})`, icon: Layers, show: isAdmin },
              { id: 'skins', label: `Studio Skins (${allSkins.length})`, icon: Palette, show: isAdmin },
              { id: 'backup', label: 'Export 100%', icon: Download, show: isAdmin },
            ] as const
          )
            .filter((t) => t.show)
            .map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    active ? 'text-[#110829]' : 'bg-white/8 text-[#cbbce8] hover:bg-white/15 hover:text-white'
                  }`}
                  style={active ? { backgroundColor: adminConfig.theme.accentColor } : undefined}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {t.label}
                </button>
              );
            })}
        </div>

        {/* Notifications */}
        {(authError || authNotice) && (
          <div
            className={`mx-4 sm:mx-6 mt-3 px-3.5 py-2 rounded-lg text-xs font-medium border shrink-0 ${
              authError
                ? 'bg-red-500/18 border-red-400/50 text-red-200'
                : 'bg-emerald-500/18 border-emerald-400/50 text-emerald-100'
            }`}
          >
            {authError ?? authNotice}
          </div>
        )}

        {/* Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1">
          {/* ---------------- ACCOUNT TAB ---------------- */}
          {tab === 'account' && (
            <div className="max-w-md mx-auto space-y-5">
              {!sessionUser ? (
                <>
                  <div className="flex items-center gap-1.5 p-1 bg-white/8 rounded-xl">
                    {!ownerExists && (
                      <button
                        type="button"
                        onClick={() => {
                          setAuthMode('claim');
                          setAuthError(null);
                        }}
                        className={`flex-1 py-2 rounded-lg text-xs font-bold transition-colors ${
                          authMode === 'claim' ? 'bg-[#ffd84a] text-[#110829]' : 'text-[#cbbce8]'
                        }`}
                      >
                        Créer Admin
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('login');
                        setAuthError(null);
                      }}
                      className={`flex-1 py-2 rounded-lg text-xs font-bold transition-colors ${
                        authMode === 'login' ? 'bg-[#ffd84a] text-[#110829]' : 'text-[#cbbce8]'
                      }`}
                    >
                      Connexion
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('register');
                        setAuthError(null);
                      }}
                      className={`flex-1 py-2 rounded-lg text-xs font-bold transition-colors ${
                        authMode === 'register' ? 'bg-[#ffd84a] text-[#110829]' : 'text-[#cbbce8]'
                      }`}
                    >
                      Compte joueur
                    </button>
                  </div>

                  <p className="text-xs text-[#b8a7e0] leading-relaxed">
                    {authMode === 'claim'
                      ? 'Première configuration : choisis ton pseudo et ton mot de passe propriétaire pour déverrouiller le Studio Admin A→Z complet.'
                      : authMode === 'register'
                        ? 'Crée un compte joueur local avec ton pseudo.'
                        : 'Connecte-toi avec ton pseudo et ton mot de passe. Si c’est le compte propriétaire, le Studio Admin A→Z s’ouvrira immédiatement.'}
                  </p>

                  <form onSubmit={handleAuthSubmit} className="space-y-3">
                    <label className="block text-xs">
                      <span className="text-[#cbbce8]">Pseudo ou e-mail</span>
                      <input
                        value={pseudo}
                        onChange={(e) => setPseudo(e.target.value)}
                        required
                        autoComplete="username"
                        placeholder="Ex. Maestro ou ton e-mail propriétaire"
                        className="mt-1 w-full px-3 py-2.5 rounded-xl bg-black/40 border border-white/15 text-sm text-white focus:outline-none focus:border-[#ffd84a]"
                      />
                    </label>
                    <label className="block text-xs">
                      <span className="text-[#cbbce8]">Mot de passe</span>
                      <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        autoComplete={authMode === 'login' ? 'current-password' : 'new-password'}
                        placeholder={authMode === 'claim' ? 'Au moins 6 caractères' : '••••••••'}
                        className="mt-1 w-full px-3 py-2.5 rounded-xl bg-black/40 border border-white/15 text-sm text-white focus:outline-none focus:border-[#ffd84a]"
                      />
                    </label>
                    {(authMode === 'claim' || authMode === 'register') && (
                      <label className="block text-xs">
                        <span className="text-[#cbbce8]">Confirmer le mot de passe</span>
                        <input
                          type="password"
                          value={confirmPw}
                          onChange={(e) => setConfirmPw(e.target.value)}
                          required
                          autoComplete="new-password"
                          placeholder="Répète ton mot de passe"
                          className="mt-1 w-full px-3 py-2.5 rounded-xl bg-black/40 border border-white/15 text-sm text-white focus:outline-none focus:border-[#ffd84a]"
                        />
                      </label>
                    )}
                    <button
                      type="submit"
                      disabled={busy}
                      className="w-full py-3 rounded-xl bg-[#ffd84a] text-[#120829] font-bold text-sm hover:bg-[#ffe478] disabled:opacity-50 transition-colors"
                    >
                      {busy
                        ? 'Vérification...'
                        : authMode === 'claim'
                          ? 'Enregistrer le compte propriétaire'
                          : authMode === 'register'
                            ? 'Créer mon compte joueur'
                            : 'Se connecter'}
                    </button>
                  </form>
                </>
              ) : (
                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-white/6 border border-white/12 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-bold text-white">{sessionUser.pseudo}</div>
                      <div className="text-xs text-[#b8a7e0]">
                        {isAdmin ? 'Propriétaire · Accès Admin A→Z actif en mémoire' : 'Compte joueur'}
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        onAuthChange(null);
                        setTab('account');
                        setAuthMode(ownerExists ? 'login' : 'claim');
                      }}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 hover:bg-red-500/30 text-xs font-semibold"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Déconnexion
                    </button>
                  </div>

                  {isAdmin && (
                    <div className="p-3.5 rounded-xl bg-gradient-to-r from-[#ffd84a]/16 via-[#b460ff]/12 to-transparent border border-[#ffd84a]/45 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src="/logo.png"
                          alt="Icône SonateGD"
                          className="w-11 h-11 rounded-xl border border-[#ffd84a]/60 shrink-0 object-cover"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-[#ffd84a] flex items-center gap-1.5">
                            <Smartphone className="w-3.5 h-3.5 shrink-0" />
                            <span>Application Mobile Directe</span>
                          </div>
                          <p className="text-[11px] text-[#d9ccf2] leading-snug">
                            Installe la version mobile avec ta nouvelle icône en plein écran.
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleDirectInstall()}
                        className="px-3.5 py-2 rounded-lg bg-[#ffd84a] text-[#110829] text-xs font-bold hover:bg-[#ffe478] whitespace-nowrap shrink-0 transition-colors"
                      >
                        {isInstalled
                          ? 'Gérer l’app →'
                          : isInstallable
                            ? 'Installer maintenant'
                            : 'Ouvrir App Mobile →'}
                      </button>
                    </div>
                  )}

                  {isAdmin && (
                    <form onSubmit={handleChangeOwnerPassword} className="space-y-3 p-4 rounded-xl bg-black/30 border border-white/10">
                      <h3 className="text-xs font-bold text-[#ffd84a] uppercase tracking-wider">
                        Modifier pseudo / mot de passe propriétaire
                      </h3>
                      <input
                        value={pseudo}
                        onChange={(e) => setPseudo(e.target.value)}
                        placeholder={`Nouveau pseudo (actuel : ${sessionUser.pseudo})`}
                        className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/15 text-xs text-white"
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          required
                          placeholder="Nouveau mot de passe (6+)"
                          className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/15 text-xs text-white"
                        />
                        <input
                          type="password"
                          value={confirmPw}
                          onChange={(e) => setConfirmPw(e.target.value)}
                          required
                          placeholder="Confirmer"
                          className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/15 text-xs text-white"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={busy}
                        className="px-4 py-2 rounded-lg bg-[#ffd84a] text-[#110829] text-xs font-bold hover:bg-[#ffe478] disabled:opacity-50"
                      >
                        Mettre à jour les identifiants
                      </button>
                    </form>
                  )}
                </div>
              )}

              <p className="text-[11px] text-[#9b8ac7] text-center leading-relaxed">
                Stockage local sécurisé sur cet appareil (médias importés stockés dans IndexedDB pour ne jamais saturer la mémoire).
              </p>
            </div>
          )}

          {/* ---------------- MOBILE APP (PWA) TAB ---------------- */}
          {tab === 'mobile' && isAdmin && (
            <div className="max-w-2xl mx-auto space-y-4 text-xs">
              <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-[#231454]/90 via-[#150c35]/95 to-[#0b061d] border border-[#ffd84a]/45 flex flex-col sm:flex-row items-center gap-4">
                <img
                  src="/logo.png"
                  alt="Nouvelle icône The Sonate of Geometry Dash"
                  className="w-24 h-24 rounded-2xl border-2 border-[#ffd84a]/80 shadow-[0_0_28px_rgba(255,216,74,0.32)] object-cover shrink-0"
                />
                <div className="flex-1 text-center sm:text-left space-y-2 min-w-0">
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                    <h3 className="font-gd text-base sm:text-lg text-[#ffe89a]">
                      The Sonate of Geometry Dash
                    </h3>
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${
                        isInstalled
                          ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                          : isInstallable
                            ? 'bg-[#ffd84a]/20 border-[#ffd84a]/60 text-[#ffd84a]'
                            : 'bg-sky-500/18 border-sky-400/45 text-sky-200'
                      }`}
                    >
                      {isInstalled
                        ? 'Installée sur cet appareil'
                        : isInstallable
                          ? 'Prête à installer'
                          : 'Installation guidée'}
                    </span>
                  </div>
                  <p className="text-[#cfc2eb] leading-relaxed">
                    Nom court : <strong className="text-white">SonateGD</strong> · Plein écran paysage · Nouvelle icône appliquée sur iOS, Android et navigateur.
                  </p>
                  <div className="pt-1 flex flex-wrap items-center justify-center sm:justify-start gap-2">
                    {isInstalled ? (
                      <div className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500/20 border border-emerald-400/50 text-emerald-100 font-bold">
                        <Check className="w-4 h-4" />
                        Déjà installée en application
                      </div>
                    ) : isInstallable ? (
                      <button
                        type="button"
                        onClick={() => void install()}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#ffd84a] text-[#110829] font-bold hover:bg-[#ffe478] transition-colors"
                      >
                        <Smartphone className="w-4 h-4" />
                        Installer l’application sur cet appareil
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 border border-white/15 text-[#e6dcff] font-semibold">
                        <Smartphone className="w-3.5 h-3.5 text-[#ffd84a]" />
                        {isIOS
                          ? 'Safari : Partager → Sur l’écran d’accueil'
                          : 'Chrome : Menu ⋮ → Installer l’application'}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-white/[0.04] border border-white/12 space-y-2.5">
                <h4 className="font-bold text-[#ffd84a] uppercase tracking-wider text-[11px]">
                  Lien direct à ouvrir sur ton téléphone
                </h4>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    ref={urlInputRef}
                    readOnly
                    value={mobileAppUrl}
                    onFocus={(e) => e.currentTarget.select()}
                    className="flex-1 px-3 py-2.5 rounded-xl bg-black/45 border border-white/15 text-xs font-mono-nums text-[#f5ecff]"
                  />
                  <button
                    type="button"
                    onClick={() => void handleCopyMobileUrl()}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#ffd84a] text-[#110829] font-bold hover:bg-[#ffe478] whitespace-nowrap shrink-0"
                  >
                    {copiedUrl ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    {copiedUrl ? 'Copié !' : 'Copier le lien'}
                  </button>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-white/[0.04] border border-white/10 space-y-2.5">
                <h4 className="font-bold text-[#ffd84a] uppercase tracking-wider text-[11px]">
                  Aperçu de la nouvelle icône (tous formats)
                </h4>
                <div className="flex flex-wrap items-end gap-5">
                  {[
                    { src: '/pwa-512x512.png', label: 'Standard (512)', cls: 'w-16 h-16 rounded-2xl' },
                    { src: '/pwa-maskable-512x512.png', label: 'Android rond', cls: 'w-16 h-16 rounded-full bg-[#050302]' },
                    { src: '/apple-touch-icon.png', label: 'iOS (180)', cls: 'w-14 h-14 rounded-xl' },
                    { src: '/favicon.png', label: 'Onglet (64)', cls: 'w-9 h-9 rounded-lg' },
                  ].map((it) => (
                    <div key={it.label} className="flex flex-col items-center gap-1.5">
                      <img src={it.src} alt={it.label} className={`${it.cls} border border-white/20 object-cover`} />
                      <span className="text-[10px] text-[#b8a7e0]">{it.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ---------------- THEME & MENU TAB ---------------- */}
          {tab === 'theme' && isAdmin && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="space-y-3 p-4 rounded-xl bg-white/[0.04] border border-white/10">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-[#ffd84a] uppercase tracking-wider">Textes du Menu</h3>
                  <button
                    type="button"
                    onClick={() => patchTheme({ ...DEFAULT_THEME })}
                    className="flex items-center gap-1 px-2 py-1 rounded bg-white/10 hover:bg-white/20 text-[10px]"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Thème défaut
                  </button>
                </div>
                <label className="block">
                  <span className="text-[#cbbce8]">Ligne supérieure du titre</span>
                  <input
                    value={adminConfig.titleTop}
                    onChange={(e) => patchConfig({ titleTop: e.target.value })}
                    className="mt-1 w-full px-3 py-2 rounded-lg bg-black/40 border border-white/15 text-sm text-white"
                  />
                </label>
                <label className="block">
                  <span className="text-[#cbbce8]">Titre principal</span>
                  <input
                    value={adminConfig.titleMain}
                    onChange={(e) => patchConfig({ titleMain: e.target.value })}
                    className="mt-1 w-full px-3 py-2 rounded-lg bg-black/40 border border-white/15 text-sm text-white"
                  />
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <label className="block">
                    <span className="text-[#cbbce8]">Sous-titre</span>
                    <input
                      value={adminConfig.theme.subtitle}
                      onChange={(e) => patchTheme({ subtitle: e.target.value })}
                      className="mt-1 w-full px-3 py-2 rounded-lg bg-black/40 border border-white/15 text-white"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[#cbbce8]">Bouton central</span>
                    <input
                      value={adminConfig.theme.playLabel}
                      onChange={(e) => patchTheme({ playLabel: e.target.value })}
                      className="mt-1 w-full px-3 py-2 rounded-lg bg-black/40 border border-white/15 text-white"
                    />
                  </label>
                </div>

                <label className="block pt-1">
                  <div className="flex justify-between">
                    <span className="text-[#cbbce8]">Arrondi des boutons</span>
                    <span className="font-mono-nums text-[#ffd84a]">{adminConfig.theme.buttonRadius}px</span>
                  </div>
                  <input
                    type="range"
                    min={4}
                    max={28}
                    value={adminConfig.theme.buttonRadius}
                    onChange={(e) => patchTheme({ buttonRadius: Number(e.target.value) })}
                    className="mt-1 w-full accent-[#ffd84a]"
                  />
                </label>
                <label className="block">
                  <div className="flex justify-between">
                    <span className="text-[#cbbce8]">Échelle texte</span>
                    <span className="font-mono-nums text-[#ffd84a]">×{adminConfig.theme.fontScale.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={0.85}
                    max={1.2}
                    step={0.01}
                    value={adminConfig.theme.fontScale}
                    onChange={(e) => patchTheme({ fontScale: Number(e.target.value) })}
                    className="mt-1 w-full accent-[#ffd84a]"
                  />
                </label>
              </div>

              <div className="space-y-3 p-4 rounded-xl bg-white/[0.04] border border-white/10">
                <h3 className="font-bold text-[#ffd84a] uppercase tracking-wider">Couleurs du Jeu & Menu</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {(
                    [
                      ['menuBgTop', 'Fond haut'],
                      ['menuBgBottom', 'Fond bas'],
                      ['accentColor', 'Accent Or'],
                      ['accentSecondary', 'Accent 2'],
                      ['textColor', 'Textes'],
                      ['panelBg', 'Panneaux'],
                      ['borderColor', 'Bordures'],
                      ['hudBarColor', 'Barre HUD'],
                    ] as const
                  ).map(([key, label]) => (
                    <label key={key} className="block">
                      <span className="text-[10px] text-[#cbbce8] block truncate">{label}</span>
                      <input
                        type="color"
                        value={adminConfig.theme[key]}
                        onChange={(e) => patchTheme({ [key]: e.target.value })}
                        className="mt-1 w-full h-9 rounded-lg bg-transparent cursor-pointer border border-white/15"
                      />
                    </label>
                  ))}
                </div>

                {/* Live Theme Preview */}
                <div
                  className="mt-2 p-4 rounded-xl border-2 flex flex-col items-center gap-2 text-center"
                  style={{
                    background: `linear-gradient(180deg, ${adminConfig.theme.menuBgTop}, ${adminConfig.theme.menuBgBottom})`,
                    borderColor: adminConfig.theme.borderColor,
                    color: adminConfig.theme.textColor,
                  }}
                >
                  <div className="text-[10px] uppercase tracking-widest opacity-80">{adminConfig.titleTop}</div>
                  <div className="font-gd text-base">{adminConfig.titleMain}</div>
                  <div className="text-[10px] opacity-85">{adminConfig.theme.subtitle}</div>
                  <span
                    className="px-4 py-1.5 text-xs font-black text-[#110829]"
                    style={{
                      backgroundColor: adminConfig.theme.accentColor,
                      borderRadius: `${adminConfig.theme.buttonRadius}px`,
                    }}
                  >
                    {adminConfig.theme.playLabel}
                  </span>
                  <div className="w-full h-1.5 rounded-full bg-black/50 overflow-hidden mt-1">
                    <div className="h-full w-2/3" style={{ backgroundColor: adminConfig.theme.hudBarColor }} />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ---------------- GAME, AUDIO & GLOBAL BG TAB ---------------- */}
          {tab === 'game' && isAdmin && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="space-y-3 p-4 rounded-xl bg-white/[0.04] border border-white/10">
                <h3 className="font-bold text-[#ffd84a] uppercase tracking-wider">Audio & Fondus (Tous Niveaux)</h3>
                <label className="block">
                  <div className="flex justify-between">
                    <span className="text-[#cbbce8]">Volume principal</span>
                    <span className="font-mono-nums text-[#ffd84a]">{Math.round(adminConfig.masterVolume * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0.05}
                    max={0.65}
                    step={0.01}
                    value={adminConfig.masterVolume}
                    onChange={(e) => patchConfig({ masterVolume: Number(e.target.value) })}
                    className="mt-1 w-full accent-[#ffd84a]"
                  />
                </label>
                <label className="block">
                  <div className="flex justify-between">
                    <span className="text-[#cbbce8]">Boost des basses</span>
                    <span className="font-mono-nums text-[#ffd84a]">+{adminConfig.bassBoostDb.toFixed(1)} dB</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={6}
                    step={0.2}
                    value={adminConfig.bassBoostDb}
                    onChange={(e) => patchConfig({ bassBoostDb: Number(e.target.value) })}
                    className="mt-1 w-full accent-[#ffd84a]"
                  />
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="block">
                    <div className="flex justify-between">
                      <span className="text-[#cbbce8]">Fondu d’entrée</span>
                      <span className="font-mono-nums text-[#ffd84a]">{adminConfig.audioFadeInSec.toFixed(1)}s</span>
                    </div>
                    <input
                      type="range"
                      min={0.2}
                      max={5.0}
                      step={0.1}
                      value={adminConfig.audioFadeInSec}
                      onChange={(e) => patchConfig({ audioFadeInSec: Number(e.target.value) })}
                      className="mt-1 w-full accent-[#ffd84a]"
                    />
                  </label>
                  <label className="block">
                    <div className="flex justify-between">
                      <span className="text-[#cbbce8]">Fondu de sortie</span>
                      <span className="font-mono-nums text-[#ffd84a]">{adminConfig.audioFadeOutSec.toFixed(1)}s</span>
                    </div>
                    <input
                      type="range"
                      min={0.4}
                      max={6.0}
                      step={0.1}
                      value={adminConfig.audioFadeOutSec}
                      onChange={(e) => patchConfig({ audioFadeOutSec: Number(e.target.value) })}
                      className="mt-1 w-full accent-[#ffd84a]"
                    />
                  </label>
                </div>

                <h3 className="font-bold text-[#ffd84a] uppercase tracking-wider pt-2">Fond Global (Image / Vidéo)</h3>
                <p className="text-[11px] text-[#b8a7e0]">
                  S’applique à tous les niveaux qui n’ont pas leur propre fond personnalisé.
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => globalBgInputRef.current?.click()}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#ffd84a] text-[#110829] font-bold hover:bg-[#ffe478]"
                  >
                    <Film className="w-3.5 h-3.5" />
                    Importer Image / Vidéo
                  </button>
                  {adminConfig.globalBgName && (
                    <button
                      type="button"
                      onClick={() => void handleRemoveGlobalBg()}
                      className="flex items-center gap-1 px-2.5 py-2 rounded-lg bg-red-500/20 text-red-200 hover:bg-red-500/35"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Retirer
                    </button>
                  )}
                  <input
                    ref={globalBgInputRef}
                    type="file"
                    accept="image/*,video/*"
                    onChange={(e) => void handleUploadGlobalBg(e)}
                    className="hidden"
                  />
                </div>
                {adminConfig.globalBgName && (
                  <div className="space-y-2 p-2.5 rounded-lg bg-black/30 border border-white/10">
                    <div className="text-[11px] text-emerald-200 truncate">
                      Actif : {adminConfig.globalBgName} ({adminConfig.globalBgKind === 'video' ? 'Vidéo' : 'Image'})
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <label>
                        <span className="text-[10px] text-[#cbbce8]">Opacité {Math.round(adminConfig.globalBgOpacity * 100)}%</span>
                        <input
                          type="range"
                          min={0.1}
                          max={1}
                          step={0.05}
                          value={adminConfig.globalBgOpacity}
                          onChange={(e) => patchConfig({ globalBgOpacity: Number(e.target.value) })}
                          className="w-full accent-[#ffd84a]"
                        />
                      </label>
                      <label>
                        <span className="text-[10px] text-[#cbbce8]">Flou {adminConfig.globalBgBlur}px</span>
                        <input
                          type="range"
                          min={0}
                          max={16}
                          step={1}
                          value={adminConfig.globalBgBlur}
                          onChange={(e) => patchConfig({ globalBgBlur: Number(e.target.value) })}
                          className="w-full accent-[#ffd84a]"
                        />
                      </label>
                      <label>
                        <span className="text-[10px] text-[#cbbce8]">Sombre {Math.round(adminConfig.globalBgDim * 100)}%</span>
                        <input
                          type="range"
                          min={0}
                          max={0.85}
                          step={0.05}
                          value={adminConfig.globalBgDim}
                          onChange={(e) => patchConfig({ globalBgDim: Number(e.target.value) })}
                          className="w-full accent-[#ffd84a]"
                        />
                      </label>
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-3 p-4 rounded-xl bg-white/[0.04] border border-white/10">
                <h3 className="font-bold text-[#ffd84a] uppercase tracking-wider">Gameplay, Boss & Pianiste</h3>
                <div className="grid grid-cols-2 gap-3">
                  <label className="block">
                    <div className="flex justify-between">
                      <span className="text-[#cbbce8]">Vitesse globale</span>
                      <span className="font-mono-nums text-[#ffd84a]">×{adminConfig.speedGlobalMult.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      min={0.6}
                      max={1.6}
                      step={0.05}
                      value={adminConfig.speedGlobalMult}
                      onChange={(e) => patchConfig({ speedGlobalMult: Number(e.target.value) })}
                      className="mt-1 w-full accent-[#ffd84a]"
                    />
                  </label>
                  <label className="block">
                    <div className="flex justify-between">
                      <span className="text-[#cbbce8]">Caméra</span>
                      <span className="font-mono-nums text-[#ffd84a]">×{adminConfig.cameraMotionMult.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={2}
                      step={0.05}
                      value={adminConfig.cameraMotionMult}
                      onChange={(e) => patchConfig({ cameraMotionMult: Number(e.target.value) })}
                      className="mt-1 w-full accent-[#ffd84a]"
                    />
                  </label>
                  <label className="block">
                    <div className="flex justify-between">
                      <span className="text-[#cbbce8]">Vitesse Boss</span>
                      <span className="font-mono-nums text-[#ffd84a]">×{adminConfig.bossSpeedMult.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      min={0.7}
                      max={1.6}
                      step={0.05}
                      value={adminConfig.bossSpeedMult}
                      onChange={(e) => patchConfig({ bossSpeedMult: Number(e.target.value) })}
                      className="mt-1 w-full accent-[#ffd84a]"
                    />
                  </label>
                  <label className="block">
                    <div className="flex justify-between">
                      <span className="text-[#cbbce8]">Pression Boss</span>
                      <span className="font-mono-nums text-[#ffd84a]">×{adminConfig.bossPressureMult.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      min={0.6}
                      max={1.8}
                      step={0.05}
                      value={adminConfig.bossPressureMult}
                      onChange={(e) => patchConfig({ bossPressureMult: Number(e.target.value) })}
                      className="mt-1 w-full accent-[#ffd84a]"
                    />
                  </label>
                </div>

                <label className="block">
                  <div className="flex justify-between">
                    <span className="text-[#cbbce8]">Aura du pianiste</span>
                    <span className="font-mono-nums text-[#ffd84a]">×{adminConfig.pianistPowerMult.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={2}
                    step={0.05}
                    value={adminConfig.pianistPowerMult}
                    onChange={(e) => patchConfig({ pianistPowerMult: Number(e.target.value) })}
                    className="mt-1 w-full accent-[#ffd84a]"
                  />
                </label>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  {(
                    [
                      ['showPianist', 'Pianiste en fond'],
                      ['customIntroEnabled', 'Intro animée 4K'],
                      ['enableAutoBiome', 'Décors auto'],
                      ['enableScreenFlash', 'Flashs & ondes'],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => patchConfig({ [key]: !adminConfig[key] })}
                      className="flex items-center justify-between px-3 py-2 rounded-lg bg-white/8 hover:bg-white/14"
                    >
                      <span className="truncate">{label}</span>
                      <span className={`font-bold ${adminConfig[key] ? 'text-emerald-300' : 'text-rose-300'}`}>
                        {adminConfig[key] ? 'ON' : 'OFF'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ---------------- LEVELS TAB (WITH CUSTOM AUDIO & VIDEO BG) ---------------- */}
          {tab === 'levels' && isAdmin && (
            <div className="grid grid-cols-1 md:grid-cols-[240px_1fr] gap-4 text-xs">
              <div className="space-y-2">
                <button
                  onClick={handleAddLevel}
                  className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg bg-[#ffd84a] text-[#110829] font-bold hover:bg-[#ffe478]"
                >
                  <Plus className="w-4 h-4" />
                  Créer un niveau
                </button>
                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#b8a7e0]" />
                  <input
                    value={levelSearch}
                    onChange={(e) => setLevelSearch(e.target.value)}
                    placeholder="Filtrer un niveau..."
                    className="w-full pl-8 pr-2.5 py-1.5 rounded-lg bg-black/40 border border-white/15 text-xs text-white"
                  />
                </div>
                <div className="max-h-80 overflow-y-auto space-y-1.5 pr-1">
                  {filteredLevels.map((lvl) => {
                    const active = lvl.id === selectedLevel?.id;
                    const m = adminConfig.levelMediaMeta?.[lvl.id];
                    return (
                      <button
                        key={lvl.id}
                        onClick={() => {
                          previewAudioRef.current?.pause();
                          setPreviewingAudio(false);
                          setEditingLevelId(lvl.id);
                        }}
                        className={`w-full text-left px-3 py-2 rounded-lg border transition-colors ${
                          active
                            ? 'bg-[#2b1870] border-[#ffd84a] text-white'
                            : 'bg-white/[0.04] border-white/10 text-[#cbbce8] hover:bg-white/10'
                        }`}
                      >
                        <div className="font-bold truncate flex items-center justify-between gap-1">
                          <span className="truncate">
                            {lvl.number}. {lvl.title}
                          </span>
                          <span className="flex items-center gap-1 shrink-0">
                            {m?.audioName && <Music2 className="w-3 h-3 text-emerald-300" />}
                            {m?.bgName &&
                              (m.bgKind === 'video' ? (
                                <Film className="w-3 h-3 text-sky-300" />
                              ) : (
                                <ImageIcon className="w-3 h-3 text-amber-300" />
                              ))}
                          </span>
                        </div>
                        <div className="text-[10px] opacity-75">
                          {lvl.difficulty} · {lvl.speed} u/s · {lvl.bpm} BPM
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {selectedLevel && (
                <div className="space-y-3 p-4 rounded-xl bg-white/[0.04] border border-white/10">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-bold text-[#ffd84a] text-sm">{selectedLevel.title}</h3>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => {
                          onClose();
                          onOpenLevelEditor(selectedLevel);
                        }}
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#b460ff] text-white font-semibold hover:bg-[#c57bff]"
                      >
                        <PenTool className="w-3.5 h-3.5" />
                        Éditer la carte
                      </button>
                      <button
                        onClick={() => handleDuplicateLevel(selectedLevel)}
                        title="Dupliquer"
                        className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteLevel(selectedLevel)}
                        title="Supprimer"
                        className="p-1.5 rounded-lg bg-red-500/20 hover:bg-red-500/35 text-red-200"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Core level properties */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    <label className="col-span-2">
                      <span className="text-[#cbbce8]">Titre</span>
                      <input
                        value={selectedLevel.title}
                        onChange={(e) => patchLevel(selectedLevel, { title: e.target.value })}
                        className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/40 border border-white/15 text-white"
                      />
                    </label>
                    <label>
                      <span className="text-[#cbbce8]">Numéro</span>
                      <input
                        value={selectedLevel.number}
                        onChange={(e) => patchLevel(selectedLevel, { number: e.target.value })}
                        className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/40 border border-white/15 text-white"
                      />
                    </label>
                    <label>
                      <span className="text-[#cbbce8]">Compositeur</span>
                      <input
                        value={selectedLevel.composer}
                        onChange={(e) => patchLevel(selectedLevel, { composer: e.target.value })}
                        className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/40 border border-white/15 text-white"
                      />
                    </label>
                    <label>
                      <span className="text-[#cbbce8]">Difficulté</span>
                      <select
                        value={selectedLevel.difficulty}
                        onChange={(e) =>
                          patchLevel(selectedLevel, { difficulty: e.target.value as DifficultyLabel })
                        }
                        className="mt-1 w-full px-2 py-1.5 rounded-lg bg-black/40 border border-white/15 text-white"
                      >
                        {(['Facile', 'Moyen', 'Intermédiaire', 'Difficile', 'Virtuose', 'Extrême', 'Légendaire'] as DifficultyLabel[]).map((d) => (
                          <option key={d} value={d} className="bg-[#110a2d]">
                            {d}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      <span className="text-[#cbbce8]">Ambiance</span>
                      <select
                        value={selectedLevel.initialBiome}
                        onChange={(e) =>
                          patchLevel(selectedLevel, { initialBiome: e.target.value as BiomeId })
                        }
                        className="mt-1 w-full px-2 py-1.5 rounded-lg bg-black/40 border border-white/15 text-white"
                      >
                        {Object.values(BIOMES).map((b) => (
                          <option key={b.id} value={b.id} className="bg-[#110a2d]">
                            {b.label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      <span className="text-[#cbbce8]">Vitesse (u/s)</span>
                      <input
                        type="number"
                        step={0.1}
                        min={5}
                        max={16}
                        value={selectedLevel.speed}
                        onChange={(e) => patchLevel(selectedLevel, { speed: Number(e.target.value) })}
                        className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/40 border border-white/15 font-mono-nums text-white"
                      />
                    </label>
                    <label>
                      <span className="text-[#cbbce8]">BPM</span>
                      <input
                        type="number"
                        min={60}
                        max={240}
                        value={selectedLevel.bpm}
                        onChange={(e) => patchLevel(selectedLevel, { bpm: Number(e.target.value) })}
                        className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/40 border border-white/15 font-mono-nums text-white"
                      />
                    </label>
                    <label>
                      <span className="text-[#cbbce8]">Longueur</span>
                      <input
                        type="number"
                        min={60}
                        max={1200}
                        value={selectedLevel.length}
                        onChange={(e) => patchLevel(selectedLevel, { length: Number(e.target.value) })}
                        className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-black/40 border border-white/15 font-mono-nums text-white"
                      />
                    </label>
                    <label className="col-span-2">
                      <span className="text-[#cbbce8]">Piste par défaut</span>
                      <select
                        value={selectedLevel.trackId}
                        onChange={(e) => {
                          const tid = e.target.value as TrackId;
                          patchLevel(selectedLevel, { trackId: tid, bpm: TRACK_SCORES[tid].bpm });
                        }}
                        className="mt-1 w-full px-2 py-1.5 rounded-lg bg-black/40 border border-white/15 text-white"
                      >
                        {TRACK_LIST.map((t) => (
                          <option key={t.id} value={t.id} className="bg-[#110a2d]">
                            {t.title} ({t.bpm} BPM)
                          </option>
                        ))}
                      </select>
                    </label>
                    <div className="flex flex-col justify-end">
                      <span className="text-[#cbbce8]">Fin de niveau</span>
                      <div className="mt-1 px-2.5 py-1.5 rounded-lg bg-black/30 border border-white/10 text-[#ffe49e]">
                        Outro cinématique
                      </div>
                    </div>
                  </div>

                  {/* Custom Audio Import & Fades for this level */}
                  <div className="p-3 rounded-xl bg-black/30 border border-emerald-400/25 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-emerald-300 flex items-center gap-1.5">
                        <Music2 className="w-3.5 h-3.5" />
                        Son personnalisé (MP3 / WAV / OGG)
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => levelAudioInputRef.current?.click()}
                          className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-400 text-[#091c12] font-bold hover:bg-emerald-300"
                        >
                          <Upload className="w-3 h-3" />
                          Importer un son
                        </button>
                        {levelMeta.audioName && (
                          <>
                            <button
                              type="button"
                              onClick={() => void handleTogglePreviewLevelAudio()}
                              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20"
                              title="Écouter / Stop"
                            >
                              {previewingAudio ? <Square className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleRemoveLevelAudio()}
                              className="p-1.5 rounded-lg bg-red-500/20 text-red-200 hover:bg-red-500/35"
                              title="Retirer le son"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </>
                        )}
                        <input
                          ref={levelAudioInputRef}
                          type="file"
                          accept="audio/*"
                          onChange={(e) => void handleUploadLevelAudio(e)}
                          className="hidden"
                        />
                      </div>
                    </div>
                    {levelMeta.audioName && (
                      <div className="text-[11px] text-emerald-100 truncate">
                        Son importé : <strong>{levelMeta.audioName}</strong>
                      </div>
                    )}
                    <div className="grid grid-cols-3 gap-2">
                      <label>
                        <span className="text-[10px] text-[#cbbce8]">
                          Fondu entrée {(levelMeta.fadeInSec ?? adminConfig.audioFadeInSec).toFixed(1)}s
                        </span>
                        <input
                          type="range"
                          min={0.1}
                          max={5}
                          step={0.1}
                          value={levelMeta.fadeInSec ?? adminConfig.audioFadeInSec}
                          onChange={(e) => patchLevelMeta(selectedLevel.id, { fadeInSec: Number(e.target.value) })}
                          className="w-full accent-emerald-400"
                        />
                      </label>
                      <label>
                        <span className="text-[10px] text-[#cbbce8]">
                          Fondu sortie {(levelMeta.fadeOutSec ?? adminConfig.audioFadeOutSec).toFixed(1)}s
                        </span>
                        <input
                          type="range"
                          min={0.4}
                          max={6}
                          step={0.1}
                          value={levelMeta.fadeOutSec ?? adminConfig.audioFadeOutSec}
                          onChange={(e) => patchLevelMeta(selectedLevel.id, { fadeOutSec: Number(e.target.value) })}
                          className="w-full accent-emerald-400"
                        />
                      </label>
                      <label>
                        <span className="text-[10px] text-[#cbbce8]">
                          Pression Boss ×{(levelMeta.bossPressure ?? 1).toFixed(2)}
                        </span>
                        <input
                          type="range"
                          min={0.6}
                          max={1.8}
                          step={0.05}
                          value={levelMeta.bossPressure ?? 1}
                          onChange={(e) => patchLevelMeta(selectedLevel.id, { bossPressure: Number(e.target.value) })}
                          className="w-full accent-rose-400"
                        />
                      </label>
                    </div>
                  </div>

                  {/* Custom Background Image / Video Import for this level */}
                  <div className="p-3 rounded-xl bg-black/30 border border-sky-400/25 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-sky-300 flex items-center gap-1.5">
                        <Film className="w-3.5 h-3.5" />
                        Fond personnalisé (Image ou Vidéo MP4/WebM)
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => levelBgInputRef.current?.click()}
                          className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-400 text-[#051829] font-bold hover:bg-sky-300"
                        >
                          <Upload className="w-3 h-3" />
                          Importer Image / Vidéo
                        </button>
                        {levelMeta.bgName && (
                          <button
                            type="button"
                            onClick={() => void handleRemoveLevelBg()}
                            className="p-1.5 rounded-lg bg-red-500/20 text-red-200 hover:bg-red-500/35"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                        <input
                          ref={levelBgInputRef}
                          type="file"
                          accept="image/*,video/*"
                          onChange={(e) => void handleUploadLevelBg(e)}
                          className="hidden"
                        />
                      </div>
                    </div>
                    {levelMeta.bgName && (
                      <div className="space-y-2">
                        <div className="text-[11px] text-sky-100 truncate">
                          Actif : <strong>{levelMeta.bgName}</strong> ({levelMeta.bgKind === 'video' ? 'Vidéo' : 'Image'})
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          <label>
                            <span className="text-[10px] text-[#cbbce8]">
                              Opacité {Math.round((levelMeta.bgOpacity ?? 0.7) * 100)}%
                            </span>
                            <input
                              type="range"
                              min={0.1}
                              max={1}
                              step={0.05}
                              value={levelMeta.bgOpacity ?? 0.7}
                              onChange={(e) => patchLevelMeta(selectedLevel.id, { bgOpacity: Number(e.target.value) })}
                              className="w-full accent-sky-400"
                            />
                          </label>
                          <label>
                            <span className="text-[10px] text-[#cbbce8]">Flou {levelMeta.bgBlur ?? 0}px</span>
                            <input
                              type="range"
                              min={0}
                              max={16}
                              step={1}
                              value={levelMeta.bgBlur ?? 0}
                              onChange={(e) => patchLevelMeta(selectedLevel.id, { bgBlur: Number(e.target.value) })}
                              className="w-full accent-sky-400"
                            />
                          </label>
                          <label>
                            <span className="text-[10px] text-[#cbbce8]">
                              Sombre {Math.round((levelMeta.bgDim ?? 0.3) * 100)}%
                            </span>
                            <input
                              type="range"
                              min={0}
                              max={0.85}
                              step={0.05}
                              value={levelMeta.bgDim ?? 0.3}
                              onChange={(e) => patchLevelMeta(selectedLevel.id, { bgDim: Number(e.target.value) })}
                              className="w-full accent-sky-400"
                            />
                          </label>
                          <label>
                            <span className="text-[10px] text-[#cbbce8]">Teinte</span>
                            <input
                              type="color"
                              value={levelMeta.bgColorTint ?? '#090617'}
                              onChange={(e) => patchLevelMeta(selectedLevel.id, { bgColorTint: e.target.value })}
                              className="mt-0.5 w-full h-7 rounded bg-transparent cursor-pointer"
                            />
                          </label>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ---------------- CONTROLS, MENU & PHYSICS TAB ---------------- */}
          {tab === 'controls' && isAdmin && (
            <ControlsMenuPanel
              adminConfig={adminConfig}
              onUpdateConfig={onUpdateConfig}
              onNotice={flashNotice}
            />
          )}

          {/* ---------------- SKINS STUDIO TAB ---------------- */}
          {tab === 'skins' && isAdmin && (
            <SkinStudioPanel
              adminConfig={adminConfig}
              onUpdateConfig={onUpdateConfig}
              onNotice={flashNotice}
              onError={setAuthError}
            />
          )}

          {/* ---------------- FULL OWNERSHIP EXPORT / IMPORT TAB ---------------- */}
          {tab === 'backup' && isAdmin && (
            <OwnershipExportPanel
              adminConfig={adminConfig}
              allLevels={allLevels}
              progress={progress}
              onUpdateConfig={onUpdateConfig}
              onResetConfig={onResetConfig}
              onMediaChanged={onMediaChanged}
              onNotice={flashNotice}
              onError={setAuthError}
            />
          )}
        </div>
      </div>
    </div>
  );
}
