import { useCallback, useEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import type { LunarEvent } from '../lib/events/types';
import type { QuickNotesMap } from '../lib/notes/types';
import {
  buildEventsSignature,
  buildNotesSignature,
  buildSyncSignature,
  mergeEventsByUpdatedAt,
  mergeNotesByUpdatedAt,
  mergeThemeByUpdatedAt,
  pruneExpiredEventTombstones,
  pruneExpiredNoteTombstones,
} from '../lib/sync/merge';
import { pushUserDataToCloud, subscribeUserData } from '../lib/sync/firestoreSync';
import type { CloudUserDocument, SyncStatus } from '../lib/sync/types';

interface UseCloudSyncOptions {
  user: User | null;
  allEvents: LunarEvent[];
  rawNotesMap: QuickNotesMap;
  theme: 'light' | 'dark';
  onApplyEvents: (events: LunarEvent[]) => void;
  onApplyNotes: (notes: QuickNotesMap) => void;
  onApplyTheme: (theme: 'light' | 'dark') => void;
}

const PUSH_DEBOUNCE_MS = 800;
const EPOCH_ISO = '1970-01-01T00:00:00.000Z';

export function useCloudSync({
  user,
  allEvents,
  rawNotesMap,
  theme,
  onApplyEvents,
  onApplyNotes,
  onApplyTheme,
}: UseCloudSyncOptions) {
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('none');
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);

  const syncingUidRef = useRef<string | null>(null);
  const isMountedRef = useRef(true);
  const activeUidRef = useRef<string | null>(null);
  const hasPendingLocalRef = useRef(false);
  const hasBootstrappedUserRef = useRef<string | null>(null);
  const lastSyncedSignatureRef = useRef<string | null>(null);
  const pendingRemoteSnapshotRef = useRef<{ uid: string; data: CloudUserDocument } | null>(null);
  const lastSeenThemeRef = useRef<'light' | 'dark'>(theme);
  const themeUpdatedAtRef = useRef<string>(EPOCH_ISO);
  const pushTimerRef = useRef<number | null>(null);

  const latestRef = useRef({ allEvents, rawNotesMap, theme });
  latestRef.current = { allEvents, rawNotesMap, theme };

  const callbacksRef = useRef({ onApplyEvents, onApplyNotes, onApplyTheme });
  callbacksRef.current = { onApplyEvents, onApplyNotes, onApplyTheme };

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (lastSeenThemeRef.current !== theme) {
      lastSeenThemeRef.current = theme;
      themeUpdatedAtRef.current = new Date().toISOString();
    }
  }, [theme]);

  const clearPushTimer = useCallback(() => {
    if (pushTimerRef.current !== null) {
      window.clearTimeout(pushTimerRef.current);
      pushTimerRef.current = null;
    }
  }, []);

  const applyRemoteSnapshotRef = useRef<(targetUser: User, data: CloudUserDocument) => void>(
    () => {}
  );

  const pushNow = useCallback(
    async (targetUser: User, force = false) => {
      if (syncingUidRef.current === targetUser.uid) {
        hasPendingLocalRef.current = true;
        return;
      }

      const { allEvents: evs, rawNotesMap: notes, theme: currentTheme } = latestRef.current;
      const prunedEvents = pruneExpiredEventTombstones(evs);
      const prunedNotes = pruneExpiredNoteTombstones(notes);
      const signatureToPush = buildSyncSignature(prunedEvents, prunedNotes, currentTheme);

      if (!force && signatureToPush === lastSyncedSignatureRef.current) {
        hasPendingLocalRef.current = false;
        setSyncStatus('synced');
        return;
      }

      const pushUid = targetUser.uid;
      syncingUidRef.current = pushUid;
      setSyncStatus('syncing');

      try {
        const ok = await pushUserDataToCloud(targetUser, {
          events: prunedEvents,
          notes: prunedNotes,
          preferences: {
            theme: currentTheme,
            updatedAt: themeUpdatedAtRef.current,
          },
        });
        if (!isMountedRef.current || activeUidRef.current !== pushUid) return;

        if (ok) {
          lastSyncedSignatureRef.current = signatureToPush;
          const latest = latestRef.current;
          const latestSig = buildSyncSignature(
            pruneExpiredEventTombstones(latest.allEvents),
            pruneExpiredNoteTombstones(latest.rawNotesMap),
            latest.theme
          );

          if (latestSig !== signatureToPush) {
            hasPendingLocalRef.current = true;
            clearPushTimer();
            pushTimerRef.current = window.setTimeout(() => {
              pushTimerRef.current = null;
              void pushNow(targetUser);
            }, PUSH_DEBOUNCE_MS);
          } else {
            hasPendingLocalRef.current = false;
            setSyncStatus('synced');
            setLastSyncedAt(new Date());
          }
        } else {
          setSyncStatus('error');
        }
      } catch (error) {
        console.error('Error syncing to cloud:', error);
        if (isMountedRef.current && activeUidRef.current === pushUid) {
          setSyncStatus('error');
        }
      } finally {
        if (syncingUidRef.current === pushUid) {
          syncingUidRef.current = null;
        }
        const queued = pendingRemoteSnapshotRef.current;
        if (queued && queued.uid === pushUid) {
          pendingRemoteSnapshotRef.current = null;
          if (isMountedRef.current && activeUidRef.current === pushUid) {
            applyRemoteSnapshotRef.current(targetUser, queued.data);
          }
        }
      }
    },
    [clearPushTimer]
  );

  const schedulePush = useCallback(
    (targetUser: User) => {
      clearPushTimer();
      pushTimerRef.current = window.setTimeout(() => {
        pushTimerRef.current = null;
        void pushNow(targetUser);
      }, PUSH_DEBOUNCE_MS);
    },
    [clearPushTimer, pushNow]
  );

  const applyRemoteSnapshot = useCallback(
    (targetUser: User, data: CloudUserDocument) => {
      if (activeUidRef.current !== targetUser.uid) return;

      const current = latestRef.current;
      const preferLocal = hasPendingLocalRef.current;
      const cloudEvents = Array.isArray(data.events) ? data.events : [];
      const cloudNotes = data.notes && typeof data.notes === 'object' ? data.notes : {};
      const cloudTheme =
        data.preferences?.theme === 'light' || data.preferences?.theme === 'dark'
          ? data.preferences.theme
          : current.theme;

      const mergedEvents = Array.isArray(data.events)
        ? pruneExpiredEventTombstones(
            mergeEventsByUpdatedAt(current.allEvents, cloudEvents, preferLocal)
          )
        : pruneExpiredEventTombstones(current.allEvents);
      const mergedNotes =
        data.notes && typeof data.notes === 'object'
          ? pruneExpiredNoteTombstones(
              mergeNotesByUpdatedAt(current.rawNotesMap, cloudNotes, preferLocal)
            )
          : pruneExpiredNoteTombstones(current.rawNotesMap);
      const mergedPrefs = mergeThemeByUpdatedAt(
        current.theme,
        themeUpdatedAtRef.current,
        data.preferences,
        preferLocal
      );

      // Update cloud baseline signature before applying any state changes
      const cloudSig = buildSyncSignature(cloudEvents, cloudNotes, cloudTheme);
      const mergedSig = buildSyncSignature(mergedEvents, mergedNotes, mergedPrefs.theme);
      lastSyncedSignatureRef.current = cloudSig;
      themeUpdatedAtRef.current = mergedPrefs.updatedAt;
      lastSeenThemeRef.current = mergedPrefs.theme;

      if (buildEventsSignature(mergedEvents) !== buildEventsSignature(current.allEvents)) {
        callbacksRef.current.onApplyEvents(mergedEvents);
      }
      if (buildNotesSignature(mergedNotes) !== buildNotesSignature(current.rawNotesMap)) {
        callbacksRef.current.onApplyNotes(mergedNotes);
      }
      if (mergedPrefs.theme !== current.theme) {
        callbacksRef.current.onApplyTheme(mergedPrefs.theme);
      }

      hasBootstrappedUserRef.current = targetUser.uid;

      if (mergedSig !== cloudSig) {
        hasPendingLocalRef.current = true;
        schedulePush(targetUser);
      } else {
        hasPendingLocalRef.current = false;
        clearPushTimer();
        setSyncStatus('synced');
        setLastSyncedAt(new Date());
      }
    },
    [clearPushTimer, schedulePush]
  );

  applyRemoteSnapshotRef.current = applyRemoteSnapshot;

  useEffect(() => {
    // Reset all user-scoped refs whenever user changes (including A -> B direct switch)
    clearPushTimer();
    hasPendingLocalRef.current = false;
    hasBootstrappedUserRef.current = null;
    lastSyncedSignatureRef.current = null;
    pendingRemoteSnapshotRef.current = null;
    lastSeenThemeRef.current = latestRef.current.theme;
    themeUpdatedAtRef.current = EPOCH_ISO;

    if (!user) {
      activeUidRef.current = null;
      setSyncStatus('none');
      return;
    }

    activeUidRef.current = user.uid;
    let unsubscribe: (() => void) | null = null;
    let active = true;

    (async () => {
      try {
        const unsub = await subscribeUserData(
          user,
          (data) => {
            if (!active || activeUidRef.current !== user.uid) return;
            if (syncingUidRef.current === user.uid) {
              if (data) pendingRemoteSnapshotRef.current = { uid: user.uid, data };
              return;
            }

            if (!data) {
              hasBootstrappedUserRef.current = user.uid;
              void pushNow(user, true);
              return;
            }

            applyRemoteSnapshot(user, data);
          },
          (error) => {
            console.error('Realtime sync error:', error);
            if (active && activeUidRef.current === user.uid) {
              setSyncStatus('error');
            }
          }
        );

        if (!active) {
          unsub?.();
          return;
        }
        unsubscribe = unsub;
      } catch (error) {
        console.error('Realtime sync subscription failed:', error);
        if (active && activeUidRef.current === user.uid) {
          setSyncStatus('error');
        }
      }
    })();

    return () => {
      active = false;
      unsubscribe?.();
      if (pendingRemoteSnapshotRef.current?.uid === user.uid) {
        pendingRemoteSnapshotRef.current = null;
      }
      clearPushTimer();
    };
  }, [user, applyRemoteSnapshot, pushNow, clearPushTimer]);

  useEffect(() => {
    if (!user) return;
    if (hasBootstrappedUserRef.current !== user.uid) return;

    const currentSig = buildSyncSignature(
      pruneExpiredEventTombstones(allEvents),
      pruneExpiredNoteTombstones(rawNotesMap),
      theme
    );
    if (currentSig === lastSyncedSignatureRef.current) return;

    hasPendingLocalRef.current = true;
    schedulePush(user);
  }, [user, allEvents, rawNotesMap, theme, schedulePush]);

  const syncNow = useCallback(() => {
    if (!user) return;
    void pushNow(user, true);
  }, [user, pushNow]);

  return {
    syncStatus,
    lastSyncedAt,
    syncNow,
  };
}
