import type { FirebaseApp } from 'firebase/app';
import type { Auth, GoogleAuthProvider } from 'firebase/auth';
import type { Firestore } from 'firebase/firestore';
import { getFirebaseConfig } from './config';

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;
let googleProvider: GoogleAuthProvider | null = null;

export interface FirebaseAuthRefs {
  app: FirebaseApp;
  auth: Auth;
  googleProvider: GoogleAuthProvider;
}

export async function initFirebaseAuth(): Promise<FirebaseAuthRefs | null> {
  if (app && auth && googleProvider) {
    return { app, auth, googleProvider };
  }

  const config = getFirebaseConfig();
  if (!config) return null;

  try {
    const [{ initializeApp }, { getAuth, GoogleAuthProvider: GAP }] = await Promise.all([
      import('firebase/app'),
      import('firebase/auth'),
    ]);

    if (!app) app = initializeApp(config);
    if (!auth) auth = getAuth(app);
    if (!googleProvider) {
      googleProvider = new GAP();
      googleProvider.setCustomParameters({ prompt: 'select_account' });
    }

    return { app, auth, googleProvider };
  } catch (error) {
    console.error('Firebase Auth initialization failed:', error);
    return null;
  }
}

export async function initFirestore(): Promise<Firestore | null> {
  if (db) return db;
  try {
    if (!app) {
      const refs = await initFirebaseAuth();
      if (!refs) return null;
    }
    if (!app) return null;
    const { getFirestore } = await import('firebase/firestore');
    db = getFirestore(app);
    return db;
  } catch (error) {
    console.error('Firestore initialization failed:', error);
    return null;
  }
}

export function getAuthRef(): Auth | null {
  return auth;
}

export function getDbRef(): Firestore | null {
  return db;
}

export function getGoogleProviderRef(): GoogleAuthProvider | null {
  return googleProvider;
}
