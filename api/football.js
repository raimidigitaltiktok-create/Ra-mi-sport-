// ============================================
// RaimiSport - Backend API (Vercel Serverless)
// La clé API est cachée ici, personne ne peut la voir
// ============================================

const API_KEY = '7706b918aac79b7a8f60d2eb8f19a115';
const BASE_URL = 'https://v3.football.api-sports.io';

// Cache partagé entre TOUS les utilisateurs (mémoire serveur)
const CACHE = {};

const TTL = {
  fixtures_today: 2 * 60 * 1000,      // 2 min (matchs du jour)
  fixtures_live:  90 * 1000,           // 1.5 min (si match en direct)
  fixtures_past:  24 * 60 * 60 * 1000, // 24h (jour passé)
  leagues:        24 * 60 * 60 * 1000, // 24h (liste championnats)
  events:         90 * 1000,           // 1.5 min (événements live)
  events_ft:      24 * 60 * 60 * 1000, // 24h (match terminé)
  statistics:     90 * 1000,
  statistics_ft:  24 * 60 * 60 * 1000,
  lineups:        10 * 60 * 1000,
  lineups_ft:     24 * 60 * 60 * 1000,
};

function cacheGet(key) {
  const c = CACHE[key];
  if (!c) return null;
  if (Date.now() > c.exp) { delete CACHE[key]; return null; }
  return c.data;
}

function cacheSet(key, data, ttl) {
  CACHE[key] = { data, exp: Date.now() + ttl };
}

// Choisir le bon TTL selon le type de requête
function chooseTTL(endpoint, query) {
  const today = new Date().toISOString().split('T')[0];

  if (endpoint === 'leagues') return TTL.leagues;

  if (endpoint === 'fixtures') {
    const date = query.date;
    if (date && date < today) return TTL.fixtures_past;
    return TTL.fixtures_today;
  }

  if (endpoint === 'fixtures/events') return TTL.events;
  if (endpoint === 'fixtures/statistics') return TTL.statistics;
  if (endpoint === 'fixtures/lineups') return TTL.lineups;

  return 5 * 60 * 1000; // 5 min par défaut
}

module.exports = async (req, res) => {
  // CORS : autoriser toutes les origines (ton site peut appeler ce backend)
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  // Récupérer l'endpoint depuis la requête
  // Ex: /api/football?endpoint=fixtures&date=2026-03-09
  const { endpoint, ...queryParams } = req.query;

  if (!endpoint) {
    res.status(400).json({ error: 'endpoint manquant' });
    return;
  }

  // Construire la clé de cache unique
  const cacheKey = endpoint + JSON.stringify(queryParams);

  // Vérifier le cache
  const cached = cacheGet(cacheKey);
  if (cached) {
    console.log(`📦 Cache HIT: ${cacheKey}`);
    res.setHeader('X-Cache', 'HIT');
    res.status(200).json({ response: cached, cached: true });
    return;
  }

  // Construire l'URL API-Football
  const params = new URLSearchParams(queryParams).toString();
  const apiUrl = `${BASE_URL}/${endpoint}${params ? '?' + params : ''}`;

  console.log(`🌐 API CALL: ${apiUrl}`);

  try {
    const apiRes = await fetch(apiUrl, {
      headers: { 'x-apisports-key': API_KEY }
    });

    if (!apiRes.ok) {
      throw new Error(`API-Football error: ${apiRes.status}`);
    }

    const data = await apiRes.json();

    if (data.errors && Object.keys(data.errors).length > 0) {
      throw new Error(Object.values(data.errors)[0]);
    }

    const result = data.response || [];

    // Mettre en cache avec le bon TTL
    const ttl = chooseTTL(endpoint, queryParams);
    cacheSet(cacheKey, result, ttl);

    res.setHeader('X-Cache', 'MISS');
    res.setHeader('X-Requests-Remaining', data.results || '?');
    res.status(200).json({ response: result, cached: false });

  } catch (err) {
    console.error('Erreur:', err.message);
    res.status(500).json({ error: err.message });
  }
};
