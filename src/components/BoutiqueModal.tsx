import { useEffect, useRef, useState } from 'react';
import { Check, Crown, Lock, ShoppingBag, Sparkles, X } from './Icons';
import { EXCLUSIVE_SKINS, type LegendarySkinId } from '../game/exclusiveSkins';
import { drawPlayer, getSkinById } from '../game/skins';
import type { GameMode, SkinId, SkinOverride } from '../game/types';

export type { LegendarySkinId } from '../game/exclusiveSkins';

interface BoutiqueModalProps {
  unlocked: boolean;
  unlockedSkins?: Record<string, boolean>;
  equippedSkin: SkinId;
  completedCount: number;
  totalLevels: number;
  skinOverrides?: Partial<Record<SkinId, SkinOverride>>;
  onEquipSkin: (skinId: LegendarySkinId) => void;
  onClose: () => void;
}

function LegendaryPreview({
  skinId,
  mode,
  accentGlow,
  sparkColor,
  primarySpark,
  skinOverrides,
}: {
  skinId: LegendarySkinId;
  mode: GameMode;
  accentGlow: string;
  sparkColor: string;
  primarySpark: string;
  skinOverrides?: Partial<Record<SkinId, SkinOverride>>;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let raf = 0;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const skin = getSkinById(skinId, skinOverrides);
    const start = performance.now();

    const draw = (now: number) => {
      const t = (now - start) / 1000;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = 156;
      const h = 118;
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const glow = ctx.createRadialGradient(w / 2, h / 2, 8, w / 2, h / 2, 64);
      glow.addColorStop(0, accentGlow);
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      for (let i = 0; i < 6; i++) {
        const a = t * 1.25 + i * (Math.PI / 3);
        const rx = w / 2 + Math.cos(a) * 46;
        const ry = h / 2 + Math.sin(a * 1.3) * 28;
        ctx.fillStyle = i % 2 === 0 ? primarySpark : sparkColor;
        ctx.globalAlpha = 0.45 + 0.45 * Math.sin(t * 3.1 + i);
        ctx.beginPath();
        ctx.arc(rx, ry, 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      ctx.save();
      ctx.translate(w / 2, h / 2 + Math.sin(t * 2.4) * 4);
      const rot = mode === 'cube' ? Math.sin(t * 1.25) * 0.14 : Math.sin(t * 2) * 0.08;
      drawPlayer(ctx, skin, mode, mode === 'ship' ? 54 : 58, rot, 1, t, true);
      ctx.restore();

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [skinId, mode, accentGlow, sparkColor, primarySpark, skinOverrides]);

  return <canvas ref={canvasRef} className="w-[156px] h-[118px]" />;
}

export function BoutiqueModal({
  unlocked,
  unlockedSkins,
  equippedSkin,
  completedCount,
  totalLevels,
  skinOverrides,
  onEquipSkin,
  onClose,
}: BoutiqueModalProps) {
  const [previewMode, setPreviewMode] = useState<GameMode>('cube');
  const [checkoutBusyId, setCheckoutBusyId] = useState<LegendarySkinId | null>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [stripeConfigured, setStripeConfigured] = useState<boolean | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/payments/status')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!cancelled && data && typeof data.configured === 'boolean') {
          setStripeConfigured(data.configured);
        }
      })
      .catch(() => {
        if (!cancelled) setStripeConfigured(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleCheckout = async (skinId: LegendarySkinId, priceLabel: string) => {
    setCheckoutError(null);
    setCheckoutBusyId(skinId);
    try {
      const res = await fetch('/api/payments/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ skinId }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.url) {
        window.location.assign(data.url);
        return;
      }
      setCheckoutError(
        data?.error ||
          `Le paiement réel par carte (${priceLabel}) n'est pas encore activé sur ce serveur. Ajoute STRIPE_SECRET_KEY dans les secrets serveur pour encaisser via Stripe.`
      );
    } catch {
      setCheckoutError(
        'Impossible de joindre le service de paiement Stripe pour le moment. Vérifie ta connexion et réessaie.'
      );
    } finally {
      setCheckoutBusyId(null);
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const progressPct = Math.min(100, Math.round((completedCount / Math.max(1, totalLevels)) * 100));
  const ownedCount = EXCLUSIVE_SKINS.filter(
    (s) => Boolean(unlockedSkins?.[s.id]) || (s.id === 'maestro_sovereign' && unlocked)
  ).length;

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="safe-pad fixed inset-0 z-50 flex items-center justify-center bg-black/82 backdrop-blur-md p-2.5 sm:p-4"
    >
      <div className="relative w-full max-w-6xl max-h-[92%] flex flex-col overflow-hidden rounded-2xl border-2 border-[#ffd84a]/75 bg-gradient-to-b from-[#170f2e] via-[#0e081c] to-[#07040e] shadow-[0_0_64px_rgba(255,212,74,0.24)]">
        {/* Sticky Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-6 py-3.5 border-b border-[#ffd84a]/20 bg-[#120b24]/95 backdrop-blur-md shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <ShoppingBag className="w-5 h-5 text-[#ffd84a] shrink-0" />
            <div className="min-w-0">
              <h2 className="font-gd text-lg sm:text-2xl text-[#fff5cc] leading-none truncate">
                Boutique Exclusive · {EXCLUSIVE_SKINS.length} Skins
              </h2>
              <p className="text-[11px] text-[#cbbce8] mt-1 font-mono-nums">
                {ownedCount} / {EXCLUSIVE_SKINS.length} débloqués · 1,99 € à 2,99 €
              </p>
            </div>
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
                  className={`px-2.5 py-1 text-[11px] font-bold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    previewMode === m.id
                      ? 'bg-[#ffd84a] text-[#110829]'
                      : 'text-[#cbbce8] hover:text-white'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
            <button
              onClick={onClose}
              aria-label="Fermer la boutique"
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[#e8dcf7] transition-colors shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 min-h-0 overflow-y-auto p-3.5 sm:p-5 space-y-4">
          {(stripeConfigured === false || checkoutError) && (
            <div>
              {checkoutError ? (
                <p className="text-xs leading-relaxed text-[#ffe7a6] bg-[#362209]/85 border border-[#ffd84a]/50 rounded-xl px-3.5 py-2.5">
                  {checkoutError}
                </p>
              ) : (
                <p className="text-xs leading-relaxed text-[#d9ecff] bg-[#0e223d]/85 border border-sky-400/40 rounded-xl px-3.5 py-2.5">
                  Paiement Stripe réel prêt côté serveur pour les {EXCLUSIVE_SKINS.length} skins exclusifs : ajoute la variable <span className="font-mono font-bold">STRIPE_SECRET_KEY</span> dans les secrets serveur pour activer l’encaissement par carte bancaire.
                </p>
              )}
            </div>
          )}

          {/* 12 Exclusive Skins Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
            {EXCLUSIVE_SKINS.map((item) => {
              const isUnlocked =
                Boolean(unlockedSkins?.[item.id]) || (item.id === 'maestro_sovereign' && unlocked);
              const isEquipped = equippedSkin === item.id;
              const busy = checkoutBusyId === item.id;
              const displayName = skinOverrides?.[item.id]?.name ?? item.defaultName;

              return (
                <div
                  key={item.id}
                  className={`flex flex-col gap-2.5 rounded-2xl bg-black/45 border-2 ${item.accentBorder} p-3.5 sm:p-4 transition-transform hover:-translate-y-0.5`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 text-[10px] font-gd-sub font-bold uppercase tracking-[0.18em] text-[#ffd84a]">
                      <Crown className="w-3 h-3 fill-current" />
                      {item.freeRule ? 'Légendaire' : 'Exclusif Payant'}
                    </span>
                    <span className="font-mono-nums text-xs font-extrabold text-[#fff5cc]">
                      {item.priceLabel}
                    </span>
                  </div>

                  <div className="flex justify-center">
                    <LegendaryPreview
                      skinId={item.id}
                      mode={previewMode}
                      accentGlow={item.accentGlow}
                      sparkColor={item.sparkColor}
                      primarySpark={item.secondary}
                      skinOverrides={skinOverrides}
                    />
                  </div>

                  <div>
                    <h3 className="font-gd text-lg text-[#fff4c4] leading-tight">
                      {displayName}
                    </h3>
                    <p className="text-[11px] text-[#d4c8f0]/90 mt-1 leading-snug">
                      {item.tagline}
                    </p>
                  </div>

                  <div className="space-y-1 text-[11px] text-[#efe5ff]/90">
                    {item.features.map((feat) => (
                      <div key={feat} className="flex items-center gap-1.5">
                        <Sparkles className="w-3 h-3 text-[#ffd84a] shrink-0" />
                        <span>{feat}</span>
                      </div>
                    ))}
                    {item.freeRule && (
                      <div className="flex items-center gap-1.5 text-[#ffe899]">
                        <Crown className="w-3 h-3 text-[#ffd84a] shrink-0" />
                        <span>
                          Gratuit : <strong>{item.freeRule}</strong>
                        </span>
                      </div>
                    )}
                  </div>

                  {item.id === 'maestro_sovereign' && (
                    <div className="rounded-xl bg-white/6 border border-white/10 px-2.5 py-2">
                      <div className="flex items-center justify-between text-[10px] mb-1">
                        <span className="text-[#c7b9eb]">Progression niveaux</span>
                        <span className="font-mono-nums font-bold text-[#ffd84a]">
                          {completedCount} / {totalLevels}
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-black/55 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-[#ffd84a] via-[#fff099] to-[#68e8ff]"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                    </div>
                  )}

                  <div className="mt-auto pt-1">
                    {isUnlocked ? (
                      <button
                        onClick={() => onEquipSkin(item.id)}
                        className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl font-gd text-sm whitespace-nowrap transition-transform active:scale-95 ${
                          isEquipped
                            ? 'bg-emerald-500/25 border-2 border-emerald-400 text-emerald-200'
                            : 'bg-[#ffd84a] text-[#110829] hover:bg-[#ffe478]'
                        }`}
                      >
                        <Check className="w-4 h-4 stroke-[3]" />
                        {isEquipped ? 'Équipé' : 'Équiper'}
                      </button>
                    ) : (
                      <button
                        onClick={() => handleCheckout(item.id, item.priceLabel)}
                        disabled={checkoutBusyId !== null}
                        className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gradient-to-r ${item.buttonGradient} text-[#110829] font-gd text-sm whitespace-nowrap shadow-[0_0_20px_rgba(255,212,74,0.28)] hover:brightness-110 active:scale-95 disabled:opacity-60 transition-all`}
                      >
                        <Lock className="w-3.5 h-3.5 stroke-[2.6]" />
                        {busy ? 'Ouverture Stripe...' : `Acheter · ${item.priceLabel}`}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
