// =========================================================
// Paiement premium — FedaPay (Mobile Money UEMOA / Bénin)
// =========================================================
// FedaPay est adapté à la zone UEMOA (Bénin, Côte d'Ivoire, Sénégal...).
// Il accepte MTN MoMo, Moov Money, et carte bancaire.
//
// Flux :
//  1. Le client clique sur « Passer premium ».
//  2. On appelle la Netlify Function /api/create-checkout qui crée une
//     session FedaPay côté serveur (clé secrète non exposée) et renvoie
//     l'URL de checkout.
//  3. On redirige le client vers FedaPay (page ou widget mobile money).
//  4. Après paiement, FedaPay redirige vers VITE_SITE_URL/premium?status=...
//     et notifie un webhook /api/fedapay-webhook qui marque l'utilisateur
//     premium=true dans Firestore.

export const PREMIUM_PRICE_FCFA =
  Number(import.meta.env.VITE_PREMIUM_PRICE_FCFA) || 5000;
export const PREMIUM_CURRENCY =
  import.meta.env.VITE_PREMIUM_CURRENCY || 'XOF';

export function formatPrice() {
  return new Intl.NumberFormat('fr-FR').format(PREMIUM_PRICE_FCFA);
}

// Crée une session de paiement et renvoie l'URL de checkout FedaPay.
export async function createCheckoutSession({ userId, email }) {
  const res = await fetch('/api/create-checkout', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, email }),
  });
  if (!res.ok) {
    const msg = await res.text().catch(() => '');
    throw new Error(
      `Impossible de démarrer le paiement FedaPay. ${msg}`.trim()
    );
  }
  const data = await res.json();
  return data; // { checkoutUrl, id }
}

// Redirige vers l'URL de checkout FedaPay.
export function redirectToCheckout(url) {
  if (url) window.location.href = url;
}
