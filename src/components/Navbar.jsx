// =========================================================
// Navbar — logo, navigation, auth
// =========================================================
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { IconUser, IconLogout, IconCrown } from './Icons';

export default function Navbar({ onOpenAuth }) {
  const { isAuthenticated, user, premium, logout, demo } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link to="/" className="brand" aria-label="RaïmiPrompts — accueil">
          <span className="brand-violet">Raïmi</span>
          <span className="brand-prompt">Prompts</span>
          <span className="blink" aria-hidden="true" />
        </Link>

        <nav className="header-nav">
          <Link to="/" className="link-desktop">Catalogue</Link>
          {premium && <Link to="/premium" className="link-desktop">Premium</Link>}
          <Link to="/premium" className="link-desktop">Tarifs</Link>

          {isAuthenticated ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, position: 'relative' }}>
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => setMenuOpen((o) => !o)}
                aria-expanded={menuOpen}
              >
                <IconUser />
                <span style={{ maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {user?.email}
                </span>
              </button>
              {menuOpen && (
                <div
                  style={{
                    position: 'absolute',
                    top: '110%',
                    right: 0,
                    background: 'var(--color-bg-elev-2)',
                    border: '1px solid var(--color-border)',
                    borderRadius: 'var(--radius-sm)',
                    padding: 8,
                    minWidth: 180,
                    zIndex: 60,
                    boxShadow: 'var(--shadow-card)',
                  }}
                >
                  <div style={{ padding: '8px 10px', fontSize: '0.78rem', color: 'var(--color-text-dim)', fontFamily: 'var(--font-mono)' }}>
                    {premium ? (
                      <span style={{ color: 'var(--color-premium)' }}><IconCrown /> Compte Premium</span>
                    ) : (
                      <>Compte gratuit {demo ? '(démo)' : ''}</>
                    )}
                  </div>
                  {!premium && (
                    <button
                      className="btn btn-premium btn-sm"
                      style={{ width: '100%', marginBottom: 6, marginTop: 4 }}
                      onClick={() => { setMenuOpen(false); navigate('/premium'); }}
                    >
                      <IconCrown /> Passer Premium
                    </button>
                  )}
                  <button
                    className="btn btn-ghost btn-sm"
                    style={{ width: '100%' }}
                    onClick={async () => { setMenuOpen(false); await logout(); navigate('/'); }}
                  >
                    <IconLogout /> Déconnexion
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button className="btn btn-primary btn-sm" onClick={onOpenAuth}>
              Connexion
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}
