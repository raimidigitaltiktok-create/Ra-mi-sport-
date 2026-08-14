// =========================================================
// Footer
// =========================================================
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div>
          <span className="mono">
            <span style={{ color: 'var(--color-violet-bright)' }}>Raïmi</span>
            <span style={{ color: 'var(--color-cyan)' }}>Prompts</span>
          </span>
          <span className="dim"> — bibliothèque de prompts IA, faite à Cotonou 🇧🇯</span>
        </div>
        <div style={{ display: 'flex', gap: 18 }}>
          <Link to="/">Catalogue</Link>
          <Link to="/premium">Premium</Link>
        </div>
      </div>
    </footer>
  );
}
