// =========================================================
// Netlify Function — Webhook FedaPay
// =========================================================
// Route : POST /api/fedapay-webhook
//
// FedaPay notifie cette route après chaque paiement.
// On vérifie la transaction et on active premium=true pour l'utilisateur
// dans Firestore. La clé Admin SDK Firebase est configurée via les variables
// d'environnement Netlify (ne jamais la mettre dans le frontend).
//
// Variables serveur requises :
//   FEDAPAY_SECRET_KEY
//   FIREBASE_PROJECT_ID
//   FIREBASE_CLIENT_EMAIL   (service account)
//   FIREBASE_PRIVATE_KEY    (clé privée, \n échappés)

async function markUserPremium(userId) {
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  let privateKey = process.env.FIREBASE_PRIVATE_KEY;
  if (!projectId || !clientEmail || !privateKey) {
    throw new Error('Firebase Admin env manquante côté serveur');
  }
  privateKey = privateKey.replace(/\\n/g, '\n');

  // JWT d'accès service account (sans dépendance externe lourde)
  const { GoogleToken } = await import('gtoken');
  const gtoken = new GoogleToken({
    email: clientEmail,
    key: privateKey,
    scope: 'https://www.googleapis.com/auth/datastore',
  });
  const token = await gtoken.getToken();

  const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/users/${userId}?updateMask.fieldPaths=premium`;
  const body = JSON.stringify({
    fields: {
      premium: { booleanValue: true },
    },
  });
  const res = await fetch(url, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Firestore update error ${res.status}: ${text}`);
  }
}

async function verifyFedaPayTransaction(txId) {
  const secretKey = process.env.FEDAPAY_SECRET_KEY;
  if (!secretKey) throw new Error('FEDAPAY_SECRET_KEY manquante');

  const res = await fetch(`https://api.fedapay.com/v1/transactions/${txId}`, {
    headers: {
      Authorization: `Bearer ${secretKey}`,
      'FedaPay-Version': '2023-09-01',
    },
  });
  if (!res.ok) {
    throw new Error(`FedaPay verify error ${res.status}`);
  }
  const data = await res.json();
  const tx = data.data || data;
  return {
    status: tx.status,
    userId: tx.metadata && tx.metadata.userId,
    amount: tx.amount,
  };
}

export const handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method not allowed' };
  }

  let payload;
  try {
    payload = JSON.parse(event.body || '{}');
  } catch {
    return { statusCode: 400, body: 'JSON invalide' };
  }

  // FedaPay envoie un événement avec la transaction
  const txId =
    payload.id ||
    (payload.data && payload.data.id) ||
    (payload.transaction && payload.transaction.id);

  if (!txId) {
    return { statusCode: 400, body: 'Pas de transaction' };
  }

  try {
    const tx = await verifyFedaPayTransaction(txId);
    // On active le premium uniquement si le paiement est confirmé
    if (tx.status === 'approved' || tx.status === 'paid' || tx.status === 'completed') {
      if (tx.userId) {
        await markUserPremium(tx.userId);
      }
    }
    return { statusCode: 200, body: 'ok' };
  } catch (err) {
    console.error('fedapay-webhook error:', err.message);
    return { statusCode: 500, body: err.message };
  }
};
