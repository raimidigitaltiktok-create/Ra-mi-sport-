// =========================================================
// Netlify Function — crée une session de paiement FedaPay
// =========================================================
// Route : POST /api/create-checkout
// Body  : { userId, email }
// Sortie: { checkoutUrl, id }
//
// La clé secrète FedaPay (FEDAPAY_SECRET_KEY) est côté serveur,
// jamais exposée dans le bundle frontend.

const PREMIUM_PRICE_FCFA = Number(process.env.VITE_PREMIUM_PRICE_FCFA) || 5000;
const SITE_URL = process.env.VITE_SITE_URL || process.env.URL || '';

// Utilise le SDK FedaPay Node si installé, sinon appel HTTP direct vers l'API.
async function createFedaPaySession({ userId, email }) {
  const secretKey = process.env.FEDAPAY_SECRET_KEY;
  if (!secretKey) {
    throw new Error('FEDAPAY_SECRET_KEY manquante côté serveur');
  }

  const body = {
    description: 'Abonnement Premium RaïmiPrompts',
    amount: PREMIUM_PRICE_FCFA,
    currency: { code: 'XOF' },
    callback_url: `${SITE_URL}/premium`,
    customer: email ? { email } : undefined,
    metadata: { userId },
  };

  const res = await fetch('https://api.fedapay.com/v1/transactions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${secretKey}`,
      'FedaPay-Version': '2023-09-01',
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`FedaPay API error ${res.status}: ${text}`);
  }

  const data = await res.json();
  const tx = data.data || data;
  // L'URL de paiement est obtenue via le token de transaction
  const tokenRes = await fetch(
    `https://api.fedapay.com/v1/transactions/${tx.id}/token`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${secretKey}`,
        'FedaPay-Version': '2023-09-01',
      },
    }
  );
  if (!tokenRes.ok) {
    // En fallback on renvoie une URL de redirection directe
    return {
      id: tx.id,
      checkoutUrl: `${SITE_URL}/premium?status=pending&id=${tx.id}`,
    };
  }
  const tokenData = await tokenRes.json();
  const token = tokenData.token || (tokenData.data && tokenData.data.token);
  const checkoutUrl = token
    ? `https://www.fedapay.com/t/${token}`
    : `${SITE_URL}/premium?status=pending&id=${tx.id}`;
  return { id: tx.id, checkoutUrl };
}

export const handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: 'Method not allowed' }),
    };
  }

  let payload;
  try {
    payload = JSON.parse(event.body || '{}');
  } catch {
    return {
      statusCode: 400,
      body: JSON.stringify({ error: 'JSON invalide' }),
    };
  }

  const { userId, email } = payload;
  if (!userId) {
    return {
      statusCode: 400,
      body: JSON.stringify({ error: 'userId requis' }),
    };
  }

  try {
    const session = await createFedaPaySession({ userId, email });
    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(session),
    };
  } catch (err) {
    return {
      statusCode: 502,
      body: JSON.stringify({ error: err.message }),
    };
  }
};
