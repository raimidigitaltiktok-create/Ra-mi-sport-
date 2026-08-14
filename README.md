# 💜 RaïmiPrompts

Bibliothèque de **prompts IA pour la génération d'images**, destinée à un public francophone.
Chaque carte affiche une image générée par IA et, juste en dessous, le **texte exact du prompt** à copier en un clic. Le visiteur colle ensuite ce prompt dans son outil d'IA générative en y ajoutant sa propre photo de référence pour obtenir un rendu similaire avec son visage.

> Identité visuelle **Raïmi Tech** : violet électrique + cyan vif sur fond sombre, ambiance terminal / éditeur de code (le prompt est une recette technique à copier-coller).

---

## ✨ Fonctionnalités

- **Catalogue de prompts** organisé par catégories : pluie cinématique, anniversaire, cartoon, 3D / Pixar, portrait studio, polaroid vintage.
- **Accès gratuit** : navigation et consultation des prompts gratuits ouverts à tous, sans inscription.
- **Prompts premium** : image floutée + cadenas pour les non-premium ; bouton « Copier » désactivé jusqu'au déblocage.
- **Comptes utilisateurs** via **Firebase Auth** (email + mot de passe) + statut premium stocké dans **Firestore**.
- **Paiement Mobile Money** (UEMOA / Bénin) via **FedaPay** — MTN MoMo, Moov Money, carte bancaire.
- **Monétisation display** : emplacements **Adsterra / Monetag** sur les pages en accès gratuit.
- **Contenu géré manuellement** : les images et prompts sont ajoutés directement dans le code par l'administrateur (pas de panneau d'admin).

---

## 🛠 Stack technique

| Rôle | Techno |
|---|---|
| Frontend | React 18 + Vite + React Router |
| Auth + base de données | Firebase (Auth + Firestore) |
| Paiement | FedaPay (Mobile Money UEMOA) via Netlify Functions |
| Hébergement | Netlify |
| Publicité | Adsterra / Monetag |

---

## 🚀 Démarrage local

```bash
# 1. Installer les dépendances
npm install

# 2. Configurer les variables d'environnement
cp .env.example .env.local
#   → édite .env.local avec tes clés Firebase et FedaPay

# 3. Lancer en dev
npm run dev
```

Le site tourne sur `http://localhost:5173`.

> ⚠️ **Mode démo** : si aucune variable Firebase n'est renseignée, le site reste navigable (consultation des prompts gratuits). L'auth et le premium sont simulés en local via `localStorage` — utile pour tester l'UX sans backend.

---

## 📂 Structure du projet

```
raimiprompts/
├── public/
│   ├── favicon.svg
│   └── images/              ← images générées par IA (à déposer ici)
├── src/
│   ├── components/
│   │   ├── AdSlot.jsx        ← emplacement pub (Adsterra / Monetag)
│   │   ├── AuthModal.jsx     ← inscription / connexion
│   │   ├── Footer.jsx
│   │   ├── Icons.jsx
│   │   ├── Navbar.jsx
│   │   ├── PromptCard.jsx    ← carte prompt (image + prompt + copie + lock)
│   │   └── Toast.jsx
│   ├── context/
│   │   └── AuthContext.jsx   ← état auth + premium global
│   ├── data/
│   │   └── prompts.js        ← ⭐ CATALOGUE : ajout manuel des prompts ici
│   ├── lib/
│   │   ├── auth.js           ← Firebase Auth + statut premium
│   │   ├── firebase.js       ← init Firebase
│   │   └── payment.js        ← FedaPay checkout
│   ├── pages/
│   │   ├── Home.jsx          ← catalogue (page d'accueil)
│   │   └── Premium.jsx       ← page paiement premium
│   ├── styles/
│   │   └── global.css        ← design system Raïmi Tech
│   ├── App.jsx
│   └── main.jsx
├── netlify/
│   └── functions/
│       ├── create-checkout.js   ← crée une session FedaPay (clé secrète serveur)
│       └── fedapay-webhook.js   ← active premium après paiement validé
├── firestore.rules          ← règles de sécurité (premium non modifiable côté client)
├── netlify.toml             ← config build + redirections SPA
├── .env.example             ← modèle de variables d'environnement
└── package.json
```

---

## 🧩 Ajouter un prompt (manuellement)

Tout le contenu se gère dans **`src/data/prompts.js`**.

1. **Dépose l'image** générée par IA dans `public/images/` (ex. `ma-scene.jpg`).
2. **Ajoute une entrée** dans le tableau `PROMPTS` :

```js
{
  id: 'mon-prompt-slug',          // identifiant unique
  title: 'Titre affiché sur la carte',
  category: 'rain',               // rain | birthday | cartoon | pixar3d | studio | vintage
  premium: false,                 // true = réservé aux comptes premium
  tags: ['pluie', 'cinematic'],  // pour la recherche
  image: '/images/ma-scene.jpg',  // chemin depuis /public
  prompt: 'Cinematic portrait of [INSERER_PHOTO_REFERENCE] in heavy rain...',
}
```

3. C'est tout. Le nouveau prompt apparaît automatiquement dans le catalogue.

> Le placeholder `[INSERER_PHOTO_REFERENCE]` indique à l'utilisateur où coller sa propre photo de référence dans l'outil d'IA.

### Ajouter une catégorie

Dans `src/data/prompts.js`, ajoute une entrée dans `CATEGORIES` :

```js
{ key: 'video', label: 'Vidéo IA', icon: '🎬' },
```

---

## 🔥 Configuration Firebase

1. Crée un projet sur [console.firebase.google.com](https://console.firebase.google.com).
2. Active **Authentication → Sign-in method → Email/Mot de passe**.
3. Crée une base **Firestore** (mode production).
4. Dans **Paramètres du projet → Vos applications**, ajoute une app Web et copie la config.
5. Renseigne les valeurs dans `.env.local` :

```
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

### Règles Firestore

Déploie [`firestore.rules`](./firestore.rules) :

```bash
# Avec Firebase CLI
firebase deploy --only firestore:rules
```

Ces règles garantissent qu'**un client ne peut jamais s'activer premium lui-même** : seul le webhook serveur (via Firebase Admin SDK) peut écrire `premium: true`.

### Compte de service (pour le webhook Netlify)

Dans **Paramètres du projet → Comptes de service**, génère une clé privée. Récupère :
- `project_id`
- `client_email`
- `private_key`

À configurer côté Netlify (voir ci-dessous).

---

## 💳 Configuration FedaPay (Mobile Money UEMOA)

1. Crée un compte sur [fedapay.com](https://fedapay.com) (basé en Afrique de l'Ouest, idéal pour le Bénin).
2. Dans **Settings → API Keys**, récupère :
   - la **clé publique** (`pk_sandbox_...` ou `pk_live_...`)
   - la **clé secrète** (`sk_sandbox_...` ou `sk_live_...`)
3. Renseigne dans `.env.local` :

```
VITE_FEDAPAY_PUBLIC_KEY=pk_sandbox_...     # exposée côté client
FEDAPAY_SECRET_KEY=sk_sandbox_...          # SECRÈTE, serveur uniquement
VITE_PREMIUM_PRICE_FCFA=5000               # tarif
VITE_PREMIUM_CURRENCY=XOF
VITE_SITE_URL=https://raimiprompts.netlify.app
```

### Flux de paiement

1. L'utilisateur clique sur « Payer » → la Netlify Function `create-checkout` crée une transaction FedaPay (clé secrète serveur) et renvoie une URL de paiement.
2. Redirection vers la page FedaPay (MTN MoMo / Moov Money / carte).
3. Après paiement, FedaPay appelle le webhook `fedapay-webhook` qui vérifie la transaction et active `premium: true` dans Firestore.
4. L'utilisateur voit instantanément tous les prompts premium débloqués.

> Pense à configurer l'URL du webhook dans le dashboard FedaPay : `https://raimiprompts.netlify.app/api/fedapay-webhook`

---

## 📡 Configuration Netlify

### Variables d'environnement (Site settings → Environment variables)

| Variable | Description |
|---|---|
| `VITE_FIREBASE_*` | Config Firebase frontend |
| `VITE_FEDAPAY_PUBLIC_KEY` | Clé publique FedaPay |
| `FEDAPAY_SECRET_KEY` | Clé secrète FedaPay (serveur) |
| `VITE_PREMIUM_PRICE_FCFA` | Tarif premium |
| `VITE_SITE_URL` | URL publique du site |
| `FIREBASE_PROJECT_ID` | ID projet Firebase (serveur) |
| `FIREBASE_CLIENT_EMAIL` | Email du compte de service (serveur) |
| `FIREBASE_PRIVATE_KEY` | Clé privée du compte de service (serveur, `\n` échappés) |
| `VITE_ADSTERRA_KEY` | (optionnel) ID de zone Adsterra |
| `VITE_MONETAG_KEY` | (optionnel) ID de zone Monetag |

### Déploiement

```bash
npm run build          # build de production dans dist/
```

Soit via **Netlify CLI** :
```bash
npm i -g netlify
netlify deploy --prod --dir=dist
```

Soit en connectant le dépôt GitHub à Netlify (auto-déploiement à chaque push). Le fichier `netlify.toml` configure déjà le build et les redirections SPA.

---

## 📢 Monétisation display (Adsterra / Monetag)

Les emplacements pub sont dans `src/components/AdSlot.jsx`, placés sur les pages en accès gratuit.

1. Crée un compte sur [Adsterra](https://adsterra.com) ou [Monetag](https://monetag.com).
2. Crée un bloc publicitaire (banner natif / social bar).
3. Renseigne l'ID de zone dans `.env.local` :
   ```
   VITE_ADSTERRA_KEY=ton_id_de_zone
   ```
   Le script de la régie est alors injecté automatiquement. Sans clé, un emplacement « réservé » s'affiche en attendant l'activation.

---

## 🔮 À venir (non prioritaire)

- Section **prompts de génération de vidéo** — la structure de données et le catalogue sont prêts à accueillir une catégorie `video` quand la fonctionnalité sera activée.

---

## 🧱 Bonnes pratiques

- **Clés secrètes** (`FEDAPAY_SECRET_KEY`, `FIREBASE_PRIVATE_KEY`) : uniquement côté serveur (Netlify Functions), jamais dans le bundle frontend.
- **Règles Firestore** : le client ne peut pas modifier son statut `premium`.
- **Images** : dépose-les dans `public/images/` ; n'ajoute pas de chemins externes non maîtrisés.

---

Fait avec 💜 à Cotonou, Bénin 🇧🇯
