import { useState } from 'react';
import { Download, Smartphone, X } from './Icons';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton({ variant = 'menu' }: { variant?: 'menu' | 'modal' }) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) return null;

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      {variant === 'modal' ? (
        <button
          onClick={handleClick}
          className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-[#ffd84a]/15 border border-[#ffd84a]/45 hover:bg-[#ffd84a]/25 text-[#ffe680] transition-colors"
        >
          <span className="flex items-center gap-2 font-medium">
            <Smartphone className="w-4 h-4" />
            Installer sur téléphone (Version test)
          </span>
          <Download className="w-4 h-4" />
        </button>
      ) : (
        <button
          onClick={handleClick}
          aria-label="Installer sur téléphone"
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#24135e]/85 border-2 border-[#b480ff]/80 hover:bg-[#341c82] text-[#f5ecff] text-xs font-gd-sub font-bold uppercase shadow-[0_0_16px_rgba(140,80,255,0.45)] transition-all whitespace-nowrap"
        >
          <Download className="w-3.5 h-3.5 text-[#ffd84a]" />
          Installer
        </button>
      )}

      {showGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4">
          <div className="w-full max-w-sm bg-[#110a2d] border-2 border-[#a86eff]/75 rounded-2xl p-6 text-[#f5ecff] shadow-2xl relative">
            <button
              onClick={() => setShowGuide(false)}
              className="absolute top-3.5 right-3.5 p-1.5 rounded-lg text-[#c5b5eb] hover:text-white"
              aria-label="Fermer"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="font-gd text-xl text-[#ffd84a] mb-2">Version Test Mobile</h3>
            {isIOS ? (
              <p className="text-sm text-[#ddd1fa] leading-relaxed">
                Ouvre ce jeu dans <strong>Safari</strong>, appuie sur le bouton <strong>Partager</strong>, puis sur <strong>Sur l’écran d’accueil</strong> pour jouer en plein écran hors-ligne.
              </p>
            ) : (
              <div className="text-sm text-[#ddd1fa] leading-relaxed space-y-2.5">
                <p>
                  Sur <strong>Android (Chrome)</strong>, ouvre le menu <strong>⋮</strong> en haut à droite puis appuie sur <strong>Installer l’application</strong> (ou <strong>Ajouter à l’écran d’accueil</strong>).
                </p>
                <p className="text-xs text-[#b5a3df]">
                  Le jeu se lancera en plein écran sans barre de navigateur, même hors connexion.
                </p>
              </div>
            )}
            <button
              onClick={() => setShowGuide(false)}
              className="mt-5 w-full py-2.5 rounded-xl bg-[#ffd84a] text-[#110829] font-bold text-sm hover:bg-[#ffe478]"
            >
              Compris
            </button>
          </div>
        </div>
      )}
    </>
  );
}
