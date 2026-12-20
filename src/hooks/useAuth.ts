import { useCallback, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { isFirebaseConfigured } from '../lib/firebase/config';
import { getAuthRef, getGoogleProviderRef, initFirebaseAuth } from '../lib/firebase/client';

function mapAuthError(error: unknown): string {
  const code = (error as { code?: string })?.code ?? '';
  if (code === 'auth/popup-blocked') {
    return 'Trình duyệt đã chặn cửa sổ đăng nhập. Vui lòng cho phép popup cho trang này.';
  }
  if (code === 'auth/network-request-failed') {
    return 'Lỗi kết nối mạng. Vui lòng thử lại.';
  }
  if (code === 'auth/unauthorized-domain') {
    return 'Tên miền hiện tại chưa được cấp phép trong Firebase Authentication.';
  }
  return (
    (error as { message?: string })?.message || 'Đăng nhập Google thất bại. Vui lòng thử lại.'
  );
}

export function useAuth() {
  const configured = isFirebaseConfigured();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(configured);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!configured) {
      setLoading(false);
      return;
    }

    let unsubscribe: (() => void) | undefined;
    let active = true;

    (async () => {
      try {
        const refs = await initFirebaseAuth();
        if (!refs || !active) {
          if (active) setLoading(false);
          return;
        }

        const { onAuthStateChanged } = await import('firebase/auth');
        if (!active) return;

        unsubscribe = onAuthStateChanged(refs.auth, (nextUser) => {
          if (!active) return;
          setUser(nextUser);
          setLoading(false);
        });
      } catch (err) {
        console.error('Firebase Auth listener setup failed:', err);
        if (active) {
          setError(mapAuthError(err));
          setLoading(false);
        }
      }
    })();

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, [configured]);

  const signInWithGoogle = useCallback(async (): Promise<boolean> => {
    setError(null);
    const refs = await initFirebaseAuth();
    const auth = refs?.auth ?? getAuthRef();
    const provider = refs?.googleProvider ?? getGoogleProviderRef();

    if (!auth || !provider) {
      setError('Chưa cấu hình biến môi trường Firebase (VITE_FIREBASE_*).');
      return false;
    }

    try {
      const { signInWithPopup } = await import('firebase/auth');
      await signInWithPopup(auth, provider);
      return true;
    } catch (err) {
      const code = (err as { code?: string })?.code;
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        return false;
      }
      setError(mapAuthError(err));
      return false;
    }
  }, []);

  const signOut = useCallback(async (): Promise<void> => {
    setError(null);
    const auth = getAuthRef();
    if (!auth) return;
    try {
      const { signOut: firebaseSignOut } = await import('firebase/auth');
      await firebaseSignOut(auth);
    } catch (err) {
      setError(mapAuthError(err));
    }
  }, []);

  const clearError = useCallback(() => setError(null), []);

  return {
    user,
    loading,
    error,
    configured,
    signInWithGoogle,
    signOut,
    clearError,
  };
}
