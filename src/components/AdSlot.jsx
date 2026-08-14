// =========================================================
// AdSlot — emplacement publicitaire (Adsterra / Monetag)
// =========================================================
// La monétisation display se place sur les pages en accès gratuit.
//
// Deux mécanismes :
//  1. Si un code Adsterra/Monetag est fourni via VITE_ADSTERRA_KEY /
//     VITE_MONETAG_KEY, on injecte le script de la régie.
//  2. Sinon, on affiche un emplacement réservé en attendant l'activation.
//
// L'administrateur colle ses codes de régie dans le .env ou directement
// dans ce composant (placeholder) selon les instructions du README.

import { useEffect, useRef } from 'react';

const ADSTERRA_KEY = import.meta.env.VITE_ADSTERRA_KEY || '';
const MONETAG_KEY = import.meta.env.VITE_MONETAG_KEY || '';

export default function AdSlot({ label = 'Publicité', variant = 'banner' }) {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return;
    // Adsterra : on charge le script natif si une clé est configurée
    if (ADSTERRA_KEY) {
      const s = document.createElement('script');
      s.src = `https://www.profitableratecpm.com/${ADSTERRA_KEY}/invoke.js`;
      s.async = true;
      s.setAttribute('data-cfasync', 'false');
      containerRef.current.appendChild(s);
    }
  }, []);

  // Si une régie est active, on laisse la régie remplir le conteneur
  const hasNetwork = Boolean(ADSTERRA_KEY || MONETAG_KEY);

  return (
    <div
      className={`ad-slot ad-${variant}`}
      ref={containerRef}
      aria-label="Bloc publicitaire"
    >
      <div className="ad-label">— {label} —</div>
      {!hasNetwork && (
        <div className="ad-placeholder">
          Emplacement publicitaire
          <br />
          <span style={{ fontSize: '0.7rem' }}>
            (Adsterra / Monetag — à activer dans .env ou ce composant)
          </span>
        </div>
      )}
    </div>
  );
}
