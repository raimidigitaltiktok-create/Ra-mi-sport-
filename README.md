# 🏆 RaimiSport - Guide de déploiement sur Vercel

## Étapes pour mettre en ligne

### 1. Créer un compte Vercel (gratuit)
- Va sur https://vercel.com
- Clique "Sign Up"
- Connecte-toi avec **GitHub** (recommandé)

### 2. Installer Vercel CLI sur ton PC
Ouvre le terminal et tape :
```bash
npm install -g vercel
```

### 3. Déployer le projet
Dans le dossier `raimisport/`, tape :
```bash
vercel
```
- Réponds "Y" à toutes les questions
- À la fin tu auras une URL comme : `https://raimisport.vercel.app`

### 4. Déploiement en production
```bash
vercel --prod
```

---

## Structure du projet
```
raimisport/
├── api/
│   └── football.js   ← Backend (clé API cachée ici)
├── public/
│   └── index.html    ← Ton site
├── package.json
├── vercel.json
└── README.md
```

## Comment ça fonctionne
- Les utilisateurs visitent ton site → `index.html`
- Le site appelle ton backend → `/api/football`
- Le backend vérifie le cache → appelle API-Football si nécessaire
- **La clé API n'est JAMAIS visible par les utilisateurs** ✅
- **Le cache est partagé entre tous les utilisateurs** ✅

## Économies de requêtes
- 1000 utilisateurs simultanés = toujours ~1 requête par refresh
- Tes 100 requêtes/jour suffisent même avec beaucoup de visiteurs !
