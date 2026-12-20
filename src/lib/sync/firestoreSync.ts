import type { User } from 'firebase/auth';
import { getDbRef, initFirestore } from '../firebase/client';
import type { CloudUserDocument } from './types';

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

export function stripUndefinedDeep<T>(value: T): T {
  if (Array.isArray(value)) {
    return value
      .filter((item) => item !== undefined)
      .map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (!isPlainObject(value)) {
    return value;
  }

  const cleaned: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(value)) {
    if (val === undefined) continue;
    cleaned[key] = stripUndefinedDeep(val);
  }
  return cleaned as T;
}

export async function pushUserDataToCloud(
  user: User,
  payload: Omit<CloudUserDocument, 'lastSynced'>
): Promise<boolean> {
  const db = getDbRef() || (await initFirestore());
  if (!db) return false;

  const { doc, setDoc, serverTimestamp } = await import('firebase/firestore');
  const userRef = doc(db, 'users', user.uid);
  const sanitizedPayload = stripUndefinedDeep(payload);

  await setDoc(
    userRef,
    {
      ...sanitizedPayload,
      lastSynced: serverTimestamp(),
    },
    { merge: true }
  );

  return true;
}

export async function subscribeUserData(
  user: User,
  onData: (data: CloudUserDocument | null) => void,
  onError: (error: unknown) => void
): Promise<(() => void) | null> {
  const db = getDbRef() || (await initFirestore());
  if (!db) return null;

  const { doc, onSnapshot } = await import('firebase/firestore');
  const userRef = doc(db, 'users', user.uid);

  return onSnapshot(
    userRef,
    (snapshot) => {
      if (!snapshot.exists()) {
        onData(null);
        return;
      }
      onData(snapshot.data() as CloudUserDocument);
    },
    onError
  );
}
