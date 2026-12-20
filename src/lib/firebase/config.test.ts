import { describe, expect, it } from 'vitest';
import { parseFirebaseConfig, isFirebaseConfigComplete } from './config';

describe('firebase config', () => {
  it('returns null when required env values are missing', () => {
    const config = parseFirebaseConfig({
      VITE_FIREBASE_API_KEY: 'test-key',
    });
    expect(config).toBeNull();
    expect(isFirebaseConfigComplete(config)).toBe(false);
  });

  it('returns normalized config when all required env values are present', () => {
    const config = parseFirebaseConfig({
      VITE_FIREBASE_API_KEY: 'AIzaTestKey',
      VITE_FIREBASE_AUTH_DOMAIN: 'cal.firebaseapp.com',
      VITE_FIREBASE_PROJECT_ID: 'cal-proj',
      VITE_FIREBASE_STORAGE_BUCKET: 'cal-proj.firebasestorage.app',
      VITE_FIREBASE_MESSAGING_SENDER_ID: '123456',
      VITE_FIREBASE_APP_ID: '1:123456:web:abc',
    });
    expect(config).toEqual({
      apiKey: 'AIzaTestKey',
      authDomain: 'cal.firebaseapp.com',
      projectId: 'cal-proj',
      storageBucket: 'cal-proj.firebasestorage.app',
      messagingSenderId: '123456',
      appId: '1:123456:web:abc',
    });
    expect(isFirebaseConfigComplete(config)).toBe(true);
  });

  it('rejects placeholder values from .env.example', () => {
    const config = parseFirebaseConfig({
      VITE_FIREBASE_API_KEY: 'YOUR_ACTUAL_API_KEY',
      VITE_FIREBASE_AUTH_DOMAIN: 'YOUR_PROJECT_ID.firebaseapp.com',
      VITE_FIREBASE_PROJECT_ID: 'YOUR_PROJECT_ID',
      VITE_FIREBASE_STORAGE_BUCKET: 'YOUR_PROJECT_ID.firebasestorage.app',
      VITE_FIREBASE_MESSAGING_SENDER_ID: 'YOUR_MESSAGING_SENDER_ID',
      VITE_FIREBASE_APP_ID: 'YOUR_APP_ID',
    });
    expect(config).toBeNull();
  });
});
