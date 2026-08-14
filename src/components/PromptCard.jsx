// =========================================================
// PromptCard — carte d'un prompt
// =========================================================
// - Affiche l'image générée par IA
// - Sous l'image : le texte exact du prompt (bloc façon terminal)
// - Bouton "Copier" : copie le prompt dans le presse-papiers
// - Pour un prompt premium : si l'utilisateur n'est PAS premium,
//   l'image est floutée + cadenas, et le bouton copier est désactivé.

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { CATEGORY_MAP } from '../data/prompts';
import {
  IconCopy,
  IconLock,
  IconCrown,
  IconExpand,
} from './Icons';

export default function PromptCard({ prompt, onCopied }) {
  const { premium, isAuthenticated, demo, enableDemoPremium } = useAuth();
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState(false);

  const cat = CATEGORY_MAP[prompt.category] || { label: prompt.category };
  // L'accès au prompt premium nécessite un compte premium actif
  const isLocked = prompt.premium && !premium;

  async function handleCopy() {
    if (isLocked) return;
    try {
      await navigator.clipboard.writeText(prompt.prompt);
      onCopied?.('Prompt copié ! Colle-le dans ton IA avec ta photo.');
    } catch {
      // Fallback pour navigateurs sans Clipboard API
      const ta = document.createElement('textarea');
      ta.value = prompt.prompt;
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        onCopied?.('Prompt copié ! Colle-le dans ton IA avec ta photo.');
      } catch {
        onCopied?.('Copie impossible, sélectionne le texte manuellement.');
      }
      document.body.removeChild(ta);
    }
  }

  function handleUnlock() {
    if (!isAuthenticated) {
      navigate('/premium');
    } else {
      if (demo) {
        enableDemoPremium();
        onCopied?.('Mode démo : premium activé localement.');
      } else {
        navigate('/premium');
      }
    }
  }

  return (
    <article className="card">
      <div className="card-image-wrap">
        <img
          src={prompt.image}
          alt={prompt.title}
          className={`card-image${isLocked ? ' locked' : ''}`}
          loading="lazy"
          onError={(e) => {
            // Image de repli si le fichier n'existe pas encore
            e.currentTarget.style.background =
              'linear-gradient(135deg, #1a1a2e, #16213e)';
            e.currentTarget.style.objectFit = 'cover';
            e.currentTarget.setAttribute('aria-label', 'Image générée par IA (à venir)');
          }}
        />
        <div className="card-badge">
          {prompt.premium ? (
            <span className="badge badge-premium">Premium</span>
          ) : (
            <span className="badge badge-free">Gratuit</span>
          )}
          <span className="badge badge-cat">{cat.icon} {cat.label}</span>
        </div>

        {isLocked && (
          <div className="card-lock-overlay">
            <IconLock />
            <span className="lock-text">
              Prompt Premium<br />
              <span className="dim" style={{ fontSize: '0.72rem' }}>
                Débloque avec un compte premium
              </span>
            </span>
            <button className="btn btn-premium btn-sm" onClick={handleUnlock}>
              <IconCrown /> Débloquer
            </button>
          </div>
        )}
      </div>

      <div className="card-body">
        <h3 className="card-title">{prompt.title}</h3>

        <div className="prompt-block">
          <div className="prompt-header">
            <div className="prompt-dots">
              <span className="d1" />
              <span className="d2" />
              <span className="d3" />
            </div>
            <span className="prompt-filename">prompt.txt</span>
          </div>
          <div
            className={`prompt-content${expanded ? ' expanded' : ''}`}
            style={isLocked ? { filter: 'blur(5px)', userSelect: 'none' } : undefined}
          >
            {isLocked ? '•••••••••••••••••••••••••••••••••••••••••••••••••••••••••' : prompt.prompt}
          </div>
        </div>

        <div className="card-actions">
          <button
            className={`btn ${isLocked ? 'btn-ghost' : 'btn-cyan'} btn-sm`}
            disabled={isLocked}
            onClick={handleCopy}
            title={isLocked ? 'Débloque le premium pour copier' : 'Copier le prompt'}
          >
            <IconCopy /> Copier le prompt
          </button>
          {!isLocked && prompt.prompt.length > 180 && (
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => setExpanded((e) => !e)}
              title={expanded ? 'Réduire' : 'Voir tout le prompt'}
            >
              <IconExpand /> {expanded ? 'Réduire' : 'Lire tout'}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
