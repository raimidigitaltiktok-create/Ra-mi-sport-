// =========================================================
// AuthModal — inscription / connexion par email + mot de passe
// =========================================================
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function AuthModal({ open, onClose }) {
  const { register, login, demo } = useAuth();
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (!open) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (mode === 'register') {
        await register(email, password);
      } else {
        await login(email, password);
      }
      onClose();
    } catch (err) {
      setError(translateAuthError(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={mode === 'login' ? 'Connexion' : 'Créer un compte'}
      >
        <h2>{mode === 'login' ? 'Connexion' : 'Créer un compte'}</h2>
        <p className="modal-sub">
          {mode === 'login'
            ? 'Connecte-toi pour accéder aux prompts premium.'
            : 'Crée ton compte pour débloquer les prompts premium.'}
        </p>

        <div className="auth-tabs">
          <button
            className={mode === 'login' ? 'active' : ''}
            onClick={() => { setMode('login'); setError(''); }}
            type="button"
          >
            Connexion
          </button>
          <button
            className={mode === 'register' ? 'active' : ''}
            onClick={() => { setMode('register'); setError(''); }}
            type="button"
          >
            Inscription
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <label className="field">
            <span>Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="toi@exemple.bj"
              required
              autoComplete="email"
            />
          </label>
          <label className="field">
            <span>Mot de passe</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              minLength={6}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            />
          </label>

          {error && <div className="form-error">{error}</div>}

          <button className="btn btn-primary" type="submit" disabled={busy} style={{ width: '100%' }}>
            {busy ? 'Patiente…' : mode === 'login' ? 'Se connecter' : 'Créer le compte'}
          </button>
        </form>

        {demo && (
          <p className="modal-switch" style={{ marginTop: 16 }}>
            <span className="dim mono" style={{ fontSize: '0.74rem' }}>
              Mode démo actif (Firebase non configuré).
            </span>
          </p>
        )}

        <p className="modal-switch">
          {mode === 'login' ? "Pas encore de compte ? " : 'Déjà un compte ? '}
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              setMode(mode === 'login' ? 'register' : 'login');
              setError('');
            }}
          >
            {mode === 'login' ? 'Inscris-toi' : 'Connecte-toi'}
          </a>
        </p>
      </div>
    </div>
  );
}

function translateAuthError(err) {
  const code = err?.code || '';
  const msg = String(err?.message || '');
  if (code.includes('email-already-in-use') || msg.includes('already'))
    return 'Cet email est déjà utilisé. Connecte-toi.';
  if (code.includes('invalid-credential') || code.includes('wrong-password'))
    return 'Email ou mot de passe incorrect.';
  if (code.includes('weak-password'))
    return 'Le mot de passe doit faire au moins 6 caractères.';
  if (code.includes('invalid-email'))
    return 'Adresse email invalide.';
  if (code.includes('too-many-requests'))
    return 'Trop de tentatives. Réessaie plus tard.';
  return msg || 'Une erreur est survenue. Réessaie.';
}
