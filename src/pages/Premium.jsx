// =========================================================
// Page Premium — paiement Mobile Money (FedaPay)
// =========================================================
// Adapté à la zone UEMOA (Bénin) : MTN MoMo, Moov Money, carte.
// Après paiement validé (webhook FedaPay → Firestore), l'utilisateur
// est marqué premium et voit tous les prompts débloqués.

import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  createCheckoutSession,
  redirectToCheckout,
  formatPrice,
  PREMIUM_CURRENCY,
} from '../lib/payment';
import { IconCheck, IconCrown } from '../components/Icons';

const FEATURES = [
  'Accès à tous les prompts premium (les plus qualitatifs)',
  'Copie en un clic des prompts réservés',
  'Nouveaux prompts premium ajoutés en priorité',
  'Sans publicité display sur ton compte',
];

export default function Premium({ onRequireAuth }) {
  const { isAuthenticated, user, premium, demo, enableDemoPremium, refreshPremium } = useAuth();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  // Retour de redirection FedaPay : ?status=approved&id=...
  useEffect(() => {
    const status = params.get('status');
    if (status === 'approved' || status === 'paid' || status === 'completed') {
      refreshPremium();
      // Nettoyer l'URL
      navigate('/premium', { replace: true });
    } else if (status === 'declined' || status === 'canceled') {
      setError('Le paiement a été annulé ou refusé. Réessaie quand tu veux.');
    }
  }, [params, refreshPremium, navigate]);

  async function handlePay() {
    setError('');
    if (!isAuthenticated) {
      onRequireAuth?.();
      return;
    }
    setBusy(true);
    try {
      const session = await createCheckoutSession({
        userId: user.uid,
        email: user.email,
      });
      redirectToCheckout(session.checkoutUrl);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  // En mode démo : bouton pour activer premium localement
  function handleDemoUnlock() {
    enableDemoPremium();
  }

  if (premium) {
    return (
      <main className="container premium-page">
        <div className="premium-card">
          <div style={{ position: 'relative', zIndex: 1 }}>
            <div style={{ color: 'var(--color-success)', display: 'inline-flex' }}>
              <IconCrown style={{ width: 48, height: 48 }} />
            </div>
            <h1 style={{ fontSize: '1.8rem', marginTop: 12 }}>Compte Premium actif ✨</h1>
            <p className="muted" style={{ marginTop: 8 }}>
              Tu as accès à tous les prompts de la bibliothèque, sans restriction.
            </p>
            <button
              className="btn btn-cyan"
              style={{ marginTop: 24 }}
              onClick={() => navigate('/')}
            >
              ← Retour au catalogue
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="container premium-page">
      <div className="premium-card">
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ color: 'var(--color-premium)', display: 'inline-flex' }}>
            <IconCrown style={{ width: 56, height: 56 }} />
          </div>
          <h1 style={{ fontSize: '1.6rem', marginTop: 8 }}>Passe Premium</h1>
          <p className="muted" style={{ marginTop: 6 }}>
            Débloque tous les prompts premium et copie-les en un clic.
          </p>

          <div className="premium-price">
            {formatPrice()} <small>{PREMIUM_CURRENCY} / vie</small>
          </div>
          <p className="dim mono" style={{ fontSize: '0.78rem' }}>
            Paiement Mobile Money — MTN MoMo, Moov Money, carte (Bénin / UEMOA)
          </p>

          <ul className="premium-features">
            {FEATURES.map((f) => (
              <li key={f}>
                <IconCheck style={{ width: 18, height: 18 }} />
                <span>{f}</span>
              </li>
            ))}
          </ul>

          {error && (
            <p style={{ color: 'var(--color-danger)', fontFamily: 'var(--font-mono)', fontSize: '0.82rem', marginBottom: 12 }}>
              {error}
            </p>
          )}

          {isAuthenticated ? (
            <button
              className="btn btn-premium"
              onClick={handlePay}
              disabled={busy}
              style={{ width: '100%' }}
            >
              {busy ? 'Redirection vers FedaPay…' : (
                <>
                  <IconCrown /> Payer {formatPrice()} {PREMIUM_CURRENCY}
                </>
              )}
            </button>
          ) : (
            <button
              className="btn btn-premium"
              onClick={onRequireAuth}
              style={{ width: '100%' }}
            >
              <IconCrown /> Connecte-toi pour passer premium
            </button>
          )}

          {demo && (
            <button
              className="btn btn-ghost btn-sm"
              onClick={handleDemoUnlock}
              style={{ width: '100%', marginTop: 10 }}
            >
              [Mode démo] Activer premium localement
            </button>
          )}

          <p className="dim mono" style={{ fontSize: '0.7rem', marginTop: 14 }}>
            Paiement sécurisé via FedaPay. Aucune donnée bancaire stockée.
          </p>
        </div>
      </div>
    </main>
  );
}
