// =========================================================
// Service d'authentification + statut premium
// =========================================================
// - Inscription / connexion par email + mot de passe (Firebase Auth)
// - Le statut premium est stocké dans Firestore : users/{uid}.premium (bool)
// - Une Netlify Function marque premium=true après paiement FedaPay validé.
//
// En mode démo (sans Firebase configuré), tout fonctionne en local :
// le statut premium est simulé via localStorage pour permettre les tests.

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as fbSignOut,
  onAuthStateChanged,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  setDoc,
  onSnapshot,
} from 'firebase/firestore';
import { auth, db, firebaseConfigured } from './firebase';

const DEMO_PREMIUM_KEY = 'raimiprompts_demo_premium';

// Crée / met à jour le document utilisateur dans Firestore
async function ensureUserDoc(user) {
  if (!db || !user) return null;
  const ref = doc(db, 'users', user.uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    await setDoc(ref, {
      email: user.email,
      premium: false,
      createdAt: Date.now(),
    });
    return { premium: false, email: user.email };
  }
  return snap.data();
}

export async function registerEmail(email, password) {
  if (!firebaseConfigured) {
    // Mode démo : on simule un utilisateur
    return {
      uid: 'demo-' + btoa(email),
      email,
      premium: localStorage.getItem(DEMO_PREMIUM_KEY) === '1',
      demo: true,
    };
  }
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  await ensureUserDoc(cred.user);
  return cred.user;
}

export async function loginEmail(email, password) {
  if (!firebaseConfigured) {
    return {
      uid: 'demo-' + btoa(email),
      email,
      premium: localStorage.getItem(DEMO_PREMIUM_KEY) === '1',
      demo: true,
    };
  }
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return cred.user;
}

export async function signOut() {
  if (!firebaseConfigured) return;
  await fbSignOut(auth);
}

// Active le mode premium en démo (bouton de test local uniquement)
export function setDemoPremium(value) {
  if (value) localStorage.setItem(DEMO_PREMIUM_KEY, '1');
  else localStorage.removeItem(DEMO_PREMIUM_KEY);
}

// Abonne un callback aux changements d'auth + statut premium.
// Retourne une fonction de désabonnement.
export function subscribeAuth(callback) {
  if (!firebaseConfigured) {
    // Mode démo : pas d'utilisateur connecté par défaut
    callback({ user: null, premium: false, loading: false, demo: true });
    return () => {};
  }

  let unsubUserDoc = null;
  callback({ user: null, premium: false, loading: true });

  const unsubAuth = onAuthStateChanged(auth, async (user) => {
    if (unsubUserDoc) {
      unsubUserDoc();
      unsubUserDoc = null;
    }
    if (!user) {
      callback({ user: null, premium: false, loading: false });
      return;
    }
    // S'assurer que le doc utilisateur existe, puis s'abonner en temps réel
    await ensureUserDoc(user);
    const ref = doc(db, 'users', user.uid);
    unsubUserDoc = onSnapshot(
      ref,
      (snap) => {
        const data = snap.data() || {};
        callback({ user, premium: Boolean(data.premium), loading: false });
      },
      () => callback({ user, premium: false, loading: false })
    );
  });

  return () => {
    unsubAuth();
    if (unsubUserDoc) unsubUserDoc();
  };
}
