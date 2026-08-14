// =========================================================
// Page d'accueil — catalogue de prompts (images)
// =========================================================
// Navigation + consultation des prompts gratuits : ouverts à tous.
// Prompts premium : image floutée + cadenas tant que l'utilisateur
// n'est pas premium.

import { useMemo, useState } from 'react';
import { PROMPTS, CATEGORIES } from '../data/prompts';
import PromptCard from '../components/PromptCard';
import AdSlot from '../components/AdSlot';

export default function Home({ onCopied }) {
  const [activeCat, setActiveCat] = useState('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PROMPTS.filter((p) => {
      const catOk = activeCat === 'all' || p.category === activeCat;
      const qOk =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.prompt.toLowerCase().includes(q) ||
        (p.tags || []).some((t) => t.toLowerCase().includes(q));
      return catOk && qOk;
    });
  }, [activeCat, query]);

  return (
    <>
      <section className="hero">
        <div className="container">
          <h1>
            Copie le <span className="grad">prompt</span>.<br />
            Ajoute ta photo. Génère ton image.
          </h1>
          <p>
            Une bibliothèque de prompts IA pour la génération d&apos;images.
            Chaque carte te montre le rendu et le texte exact du prompt.
            Copie-le, colle ta photo de référence, et obtiens ton propre résultat.
          </p>
          <div className="terminal-hint">
            <span className="c-m">$</span> <span className="c-v">cp</span>{' '}
            <span className="c-c">prompt.txt</span> <span className="c-m">→ ton IA générative</span>
          </div>
        </div>
      </section>

      <main className="container">
        {/* Publicité sur page en accès gratuit */}
        <AdSlot label="Espace partenaire" variant="banner" />

        <div className="toolbar">
          <div className="search-box">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="rechercher un prompt…"
              aria-label="Rechercher un prompt"
            />
          </div>
        </div>

        <div className="chip-group" style={{ marginBottom: 24 }}>
          {CATEGORIES.map((c) => (
            <button
              key={c.key}
              className={`chip${activeCat === c.key ? ' active' : ''}`}
              onClick={() => setActiveCat(c.key)}
            >
              {c.icon} {c.label}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="empty-state">
            Aucun prompt trouvé pour cette recherche.<br />
            <span style={{ color: 'var(--color-violet-bright)' }}>try another --query</span>
          </div>
        ) : (
          <div className="grid">
            {filtered.map((p) => (
              <PromptCard key={p.id} prompt={p} onCopied={onCopied} />
            ))}
          </div>
        )}

        {/* Second emplacement publicitaire */}
        <AdSlot label="Espace partenaire" variant="banner" />
      </main>
    </>
  );
}
