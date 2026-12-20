# Firebase Google Auth & Cloud Sync Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Tích hợp đăng nhập Google qua Firebase Auth và đồng bộ dữ liệu thời gian thực (Events, Quick Notes, Theme) lên Cloud Firestore cho `perpetual-calendar`, theo đúng kiến trúc lazy-load & LWW merge của app `Pomodoro`.

**Architecture:** Dùng `firebase` v12 với dynamic `import()` (`firebase/app`, `firebase/auth`, `firebase/firestore`) để không làm nặng bundle ban đầu. Tách rõ 3 tầng: (1) Pure sync/merge helpers & data types có unit test đầy đủ trong `src/lib/sync/` và `src/lib/events/`, (2) Firebase client + Auth + Firestore service trong `src/lib/firebase/`, (3) React hooks & UI (`useAuth`, `useCloudSync`, `AuthModal`, nút đăng nhập + trạng thái sync trên `Header`). Lưu trữ cục bộ (`localStorage`) vẫn là nguồn chính khi offline hoặc chưa đăng nhập (local-first); khi đăng nhập sẽ merge LWW theo `updatedAt` + soft-delete `deletedAt` và lắng nghe `onSnapshot`.

**Tech Stack:** React 19, TypeScript 7, Vite 8, Tailwind CSS v4, `firebase` ^12.10.0, `lucide-react`, Vitest 5, GitHub Pages Actions.

---

## Quyết định kiến trúc (tham chiếu từ `Pomodoro`)

| Hạng mục | `Pomodoro` | `perpetual-calendar` (Plan này) |
|---|---|---|
| SDK & Bundle | `firebase` ^12.10.0 + dynamic `import()` | Giữ nguyên: lazy-load `app`, `auth`, `firestore` chỉ khi cần |
| Config & Security | Fallback hardcoded trong code | **Không hardcode key**: chỉ đọc `import.meta.env.VITE_FIREBASE_*` + `.env.example` + GitHub Actions Secrets; báo lỗi cấu hình rõ ràng nếu thiếu |
| Phương thức đăng nhập | Google Popup + Email/Password | **Ưu tiên Google Sign-In (`signInWithPopup`)** gọn nhẹ, đúng trọng tâm yêu cầu (có thể mở rộng Email/Password sau nếu cần) |
| Firestore Schema | `users/{uid}` (tasks, categories, settings, focusHistory, lastSynced) | `users/{uid}` (`events`, `notes`, `preferences`, `lastSynced`) |
| Chiến lược Merge | LWW `mergeByUpdatedAt` + `hasPendingLocalChanges` | LWW `mergeEventsByUpdatedAt` + `mergeNotesByUpdatedAt` hỗ trợ **soft-delete (`deletedAt`)** để xóa trên thiết bị A không bị hồi sinh bởi thiết bị B |
| Logout Behavior | Reset local state về rỗng | **Tùy chọn an toàn**: mặc định giữ dữ liệu local khi đăng xuất hoặc reset (xem mục Quyết định cần xác nhận bên dưới) — plan này triển khai callback rõ ràng `clearOnSignOut` mặc định `false` để tránh mất dữ liệu người dùng nếu bấm nhầm |

## File Structure

### Tạo mới
- `.env.example` — Mẫu biến môi trường `VITE_FIREBASE_*`
- `firestore.rules` — Security rules chỉ cho phép chủ sở hữu `request.auth.uid == userId` đọc/ghi đúng schema
- `src/lib/firebase/config.ts` — Đọc & validate `VITE_FIREBASE_*`, cung cấp `getFirebaseConfig()`, `isFirebaseConfigured()`
- `src/lib/firebase/client.ts` — Lazy singleton `initFirebaseAuth()`, `initFirestore()`, getters (`getAuthRef()`, `getDbRef()`, `getGoogleProviderRef()`)
- `src/lib/firebase/config.test.ts` — Unit test validate config Firebase
- `src/lib/sync/types.ts` — `SyncStatus`, `CloudPreferences`, `CloudUserDocument`
- `src/lib/sync/merge.ts` — Pure functions: `mergeEventsByUpdatedAt`, `mergeNotesByUpdatedAt`, `filterActiveEvents`, `filterActiveNotes`
- `src/lib/sync/merge.test.ts` — Unit test đầy đủ các case conflict, LWW, soft-delete, pending local changes
- `src/lib/sync/firestoreSync.ts` — `pushUserDataToCloud()`, `subscribeUserData()`, debounced sync helper
- `src/hooks/useAuth.ts` — Quản lý `user`, `authLoading`, `authError`, `isConfigured`, `signInWithGoogle()`, `signOut()`, `clearAuthError()`
- `src/hooks/useCloudSync.ts` — Kết nối `useAuth` với `events`, `notesMap`, `theme`; lắng nghe `onSnapshot` và debounce push khi có thay đổi cục bộ
- `src/components/auth/AuthModal.tsx` — Modal đăng nhập Google / thông tin tài khoản + trạng thái đồng bộ + đăng xuất (phong cách giấy kem / vermilion / bronze đồng bộ với app)
- `src/components/auth/AuthButton.tsx` — Nút mở modal trên `Header` (hiển thị icon user / avatar hoặc chấm trạng thái sync)

### Chỉnh sửa
- `.gitignore` — Thêm `.env` để tránh lộ biến môi trường local
- `package.json` — Thêm dependency `firebase`
- `src/lib/events/types.ts` — Thêm optional `updatedAt?: string` và `deletedAt?: string` vào `LunarEvent`
- `src/lib/notes/types.ts` — Thêm optional `deletedAt?: string` vào `QuickNote`
- `src/lib/notes/storage.ts` — Giữ tombstone `deletedAt` khi xóa (hoặc helper `markNoteDeleted`) để sync không làm sống lại ghi chú đã xóa
- `src/hooks/useEvents.ts` — Set `updatedAt` khi thêm/sửa/import, hỗ trợ soft-delete nội bộ (chỉ trả active `events` cho UI, expose `allEvents` cho sync và `replaceAllEvents` cho cloud merge)
- `src/hooks/useQuickNotes.ts` — Hỗ trợ `replaceAllNotes` cho cloud merge và soft-delete timestamp
- `src/hooks/useTheme.ts` — Expose `setTheme` để cloud merge cập nhật theme mà không bị vòng lặp
- `src/components/Header.tsx` — Gắn `<AuthButton />` cạnh nút đổi giao diện sáng/tối
- `src/App.tsx` — Kết nối `useAuth`, `useCloudSync`, và render `<AuthModal />`
- `.github/workflows/deploy.yml` — Truyền GitHub Secrets `VITE_FIREBASE_*` vào bước `Build`

---

### Task 1: Chuẩn bị dependency, `.gitignore`, `.env.example` và `firestore.rules`

**Files:**
- Modify: `.gitignore`
- Create: `.env.example`
- Create: `firestore.rules`
- Modify: `package.json` (via `npm install firebase`)

- [ ] **Step 1: Cài đặt `firebase` SDK**

Run: `npm install firebase`
Expected: `package.json` có `"firebase": "^12.x.x"` trong `dependencies` và `npm test` vẫn PASS.

- [ ] **Step 2: Cập nhật `.gitignore` để bỏ qua `.env`**

```gitignore
node_modules
dist
.DS_Store
.env
*.local
.playwright-mcp
```

- [ ] **Step 3: Tạo `.env.example`**

```env
# Firebase Configuration for local development
# Copy this file to .env and fill in your Firebase project values.
# Never commit .env to git.

VITE_FIREBASE_API_KEY=YOUR_ACTUAL_API_KEY
VITE_FIREBASE_AUTH_DOMAIN=YOUR_PROJECT_ID.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=YOUR_PROJECT_ID
VITE_FIREBASE_STORAGE_BUCKET=YOUR_PROJECT_ID.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=YOUR_MESSAGING_SENDER_ID
VITE_FIREBASE_APP_ID=YOUR_APP_ID
```

- [ ] **Step 4: Tạo `firestore.rules`**

```javascript
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {
    // Only allow authenticated users to read and write their own calendar data
    match /users/{userId} {
      allow read: if request.auth != null && request.auth.uid == userId;
      allow write: if request.auth != null
        && request.auth.uid == userId
        && request.resource.data.keys().hasOnly(['events', 'notes', 'preferences', 'lastSynced'])
        && (!('events' in request.resource.data) || (request.resource.data.events is list && request.resource.data.events.size() <= 1000))
        && (!('notes' in request.resource.data) || request.resource.data.notes is map)
        && (!('preferences' in request.resource.data) || request.resource.data.preferences is map);
    }
  }
}
```

- [ ] **Step 5: Kiểm tra test hiện có và commit**

Run: `npm test`
Expected: PASS tất cả test hiện tại.

```bash
git add .gitignore .env.example firestore.rules package.json package-lock.json
git commit -m "chore: add firebase dependency, env template, and firestore rules"
```

---

### Task 2: Firebase config & lazy singleton client

**Files:**
- Create: `src/lib/firebase/config.ts`
- Create: `src/lib/firebase/config.test.ts`
- Create: `src/lib/firebase/client.ts`

- [ ] **Step 1: Write the failing test cho `config.ts`**

Tạo `src/lib/firebase/config.test.ts`:

```typescript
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
```

- [ ] **Step 2: Run test để xác nhận FAIL**

Run: `npx vitest run src/lib/firebase/config.test.ts`
Expected: FAIL vì chưa tồn tại `./config`.

- [ ] **Step 3: Viết `src/lib/firebase/config.ts`**

```typescript
export interface FirebaseWebConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

type FirebaseEnvRecord = Partial<Record<
  | 'VITE_FIREBASE_API_KEY'
  | 'VITE_FIREBASE_AUTH_DOMAIN'
  | 'VITE_FIREBASE_PROJECT_ID'
  | 'VITE_FIREBASE_STORAGE_BUCKET'
  | 'VITE_FIREBASE_MESSAGING_SENDER_ID'
  | 'VITE_FIREBASE_APP_ID',
  string
>>;

function isValidEnvValue(val: string | undefined): val is string {
  if (!val) return false;
  const trimmed = val.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('YOUR_')) return false;
  return true;
}

export function parseFirebaseConfig(env: FirebaseEnvRecord): FirebaseWebConfig | null {
  const apiKey = env.VITE_FIREBASE_API_KEY;
  const authDomain = env.VITE_FIREBASE_AUTH_DOMAIN;
  const projectId = env.VITE_FIREBASE_PROJECT_ID;
  const storageBucket = env.VITE_FIREBASE_STORAGE_BUCKET;
  const messagingSenderId = env.VITE_FIREBASE_MESSAGING_SENDER_ID;
  const appId = env.VITE_FIREBASE_APP_ID;

  if (
    !isValidEnvValue(apiKey) ||
    !isValidEnvValue(authDomain) ||
    !isValidEnvValue(projectId) ||
    !isValidEnvValue(storageBucket) ||
    !isValidEnvValue(messagingSenderId) ||
    !isValidEnvValue(appId)
  ) {
    return null;
  }

  return {
    apiKey: apiKey.trim(),
    authDomain: authDomain.trim(),
    projectId: projectId.trim(),
    storageBucket: storageBucket.trim(),
    messagingSenderId: messagingSenderId.trim(),
    appId: appId.trim(),
  };
}

export function isFirebaseConfigComplete(config: FirebaseWebConfig | null): config is FirebaseWebConfig {
  return config !== null;
}

export function getFirebaseConfig(): FirebaseWebConfig | null {
  const env: FirebaseEnvRecord = {
    VITE_FIREBASE_API_KEY: import.meta.env.VITE_FIREBASE_API_KEY,
    VITE_FIREBASE_AUTH_DOMAIN: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    VITE_FIREBASE_PROJECT_ID: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    VITE_FIREBASE_STORAGE_BUCKET: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    VITE_FIREBASE_MESSAGING_SENDER_ID: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    VITE_FIREBASE_APP_ID: import.meta.env.VITE_FIREBASE_APP_ID,
  };
  return parseFirebaseConfig(env);
}

export function isFirebaseConfigured(): boolean {
  return isFirebaseConfigComplete(getFirebaseConfig());
}
```

- [ ] **Step 4: Run test để xác nhận PASS**

Run: `npx vitest run src/lib/firebase/config.test.ts`
Expected: PASS (3 tests).

- [ ] **Step 5: Viết `src/lib/firebase/client.ts` (lazy-load Firebase SDK)**

```typescript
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
```

- [ ] **Step 6: Commit**

```bash
git add src/lib/firebase/config.ts src/lib/firebase/config.test.ts src/lib/firebase/client.ts
git commit -m "feat: add firebase env config validator and lazy client"
```

---

### Task 3: Bổ sung `updatedAt` & soft-delete `deletedAt` và viết pure LWW merge helpers

**Files:**
- Modify: `src/lib/events/types.ts`
- Modify: `src/lib/notes/types.ts`
- Create: `src/lib/sync/types.ts`
- Create: `src/lib/sync/merge.ts`
- Create: `src/lib/sync/merge.test.ts`

- [ ] **Step 1: Cập nhật `LunarEvent` và `QuickNote` types**

`src/lib/events/types.ts`:
```typescript
export type EventCategory = 'gio' | 'sinh-nhat' | 'cong-viec' | 'khac';

export interface LunarEvent {
  id: string;
  title: string;
  category: EventCategory;
  calendarType: 'lunar' | 'solar';
  day: number;
  month: number;
  isLeapMonth: boolean;
  reminderDaysBefore: number;
  note?: string;
  createdAt: string;
  updatedAt?: string;
  deletedAt?: string;
}

export interface EventOccurrence {
  event: LunarEvent;
  lunarYear: number;
  solarDate: { day: number; month: number; year: number };
  adjustedFromDay30: boolean;
  isoDate: string;
  daysUntil: number;
}
```

`src/lib/notes/types.ts`:
```typescript
export interface QuickNote {
  isoDate: string;
  content: string;
  updatedAt: string;
  deletedAt?: string;
}

export type QuickNotesMap = Record<string, QuickNote>;
```

- [ ] **Step 2: Tạo `src/lib/sync/types.ts`**

```typescript
import type { LunarEvent } from '../events/types';
import type { QuickNotesMap } from '../notes/types';

export type SyncStatus = 'none' | 'syncing' | 'synced' | 'error';

export interface CloudPreferences {
  theme: 'light' | 'dark';
  updatedAt: string;
}

export interface CloudUserDocument {
  events?: LunarEvent[];
  notes?: QuickNotesMap;
  preferences?: CloudPreferences;
  lastSynced?: unknown;
}
```

- [ ] **Step 3: Write the failing test `src/lib/sync/merge.test.ts`**

```typescript
import { describe, expect, it } from 'vitest';
import {
  filterActiveEvents,
  filterActiveNotes,
  mergeEventsByUpdatedAt,
  mergeNotesByUpdatedAt,
} from './merge';
import type { LunarEvent } from '../events/types';
import type { QuickNotesMap } from '../notes/types';

function makeEvent(overrides: Partial<LunarEvent> & { id: string }): LunarEvent {
  return {
    title: 'Giỗ ông',
    category: 'gio',
    calendarType: 'lunar',
    day: 15,
    month: 7,
    isLeapMonth: false,
    reminderDaysBefore: 1,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

describe('sync merge helpers', () => {
  it('merges events by latest updatedAt (LWW)', () => {
    const local = [
      makeEvent({ id: '1', title: 'Local newer', updatedAt: '2026-02-02T00:00:00.000Z' }),
      makeEvent({ id: '2', title: 'Local older', updatedAt: '2026-01-01T00:00:00.000Z' }),
      makeEvent({ id: '3', title: 'Local only' }),
    ];
    const cloud = [
      makeEvent({ id: '1', title: 'Cloud older', updatedAt: '2026-01-10T00:00:00.000Z' }),
      makeEvent({ id: '2', title: 'Cloud newer', updatedAt: '2026-03-01T00:00:00.000Z' }),
      makeEvent({ id: '4', title: 'Cloud only' }),
    ];

    const merged = mergeEventsByUpdatedAt(local, cloud);
    const byId = new Map(merged.map((e) => [e.id, e]));

    expect(byId.size).toBe(4);
    expect(byId.get('1')?.title).toBe('Local newer');
    expect(byId.get('2')?.title).toBe('Cloud newer');
    expect(byId.get('3')?.title).toBe('Local only');
    expect(byId.get('4')?.title).toBe('Cloud only');
  });

  it('prefers local when timestamps tie and preferLocalOnEqual is true', () => {
    const ts = '2026-02-01T00:00:00.000Z';
    const merged = mergeEventsByUpdatedAt(
      [makeEvent({ id: '1', title: 'Local', updatedAt: ts })],
      [makeEvent({ id: '1', title: 'Cloud', updatedAt: ts })],
      true
    );
    expect(merged[0].title).toBe('Local');
  });

  it('keeps tombstones during merge and filters deleted events for UI', () => {
    const deleted = makeEvent({
      id: '1',
      updatedAt: '2026-04-01T00:00:00.000Z',
      deletedAt: '2026-04-01T00:00:00.000Z',
    });
    const staleCloud = makeEvent({
      id: '1',
      updatedAt: '2026-01-01T00:00:00.000Z',
    });

    const merged = mergeEventsByUpdatedAt([deleted], [staleCloud]);
    expect(merged).toHaveLength(1);
    expect(merged[0].deletedAt).toBe('2026-04-01T00:00:00.000Z');
    expect(filterActiveEvents(merged)).toHaveLength(0);
  });

  it('merges notes by latest updatedAt and filters tombstones', () => {
    const local: QuickNotesMap = {
      '2026-12-19': {
        isoDate: '2026-12-19',
        content: 'Updated note',
        updatedAt: '2026-12-19T12:00:00.000Z',
      },
      '2026-12-20': {
        isoDate: '2026-12-20',
        content: '',
        updatedAt: '2026-12-20T12:00:00.000Z',
        deletedAt: '2026-12-20T12:00:00.000Z',
      },
    };
    const cloud: QuickNotesMap = {
      '2026-12-19': {
        isoDate: '2026-12-19',
        content: 'Old note',
        updatedAt: '2026-12-19T08:00:00.000Z',
      },
      '2026-12-20': {
        isoDate: '2026-12-20',
        content: 'Resurrected note',
        updatedAt: '2026-12-20T09:00:00.000Z',
      },
      '2026-12-21': {
        isoDate: '2026-12-21',
        content: 'Cloud only',
        updatedAt: '2026-12-21T08:00:00.000Z',
      },
    };

    const merged = mergeNotesByUpdatedAt(local, cloud);
    expect(merged['2026-12-19'].content).toBe('Updated note');
    expect(merged['2026-12-20'].deletedAt).toBe('2026-12-20T12:00:00.000Z');
    expect(merged['2026-12-21'].content).toBe('Cloud only');

    const active = filterActiveNotes(merged);
    expect(Object.keys(active).sort()).toEqual(['2026-12-19', '2026-12-21']);
  });
});
```

- [ ] **Step 4: Run test để xác nhận FAIL**

Run: `npx vitest run src/lib/sync/merge.test.ts`
Expected: FAIL vì chưa tồn tại `./merge`.

- [ ] **Step 5: Viết `src/lib/sync/merge.ts`**

```typescript
import type { LunarEvent } from '../events/types';
import type { QuickNotesMap } from '../notes/types';

function toTimestamp(iso?: string): number {
  if (!iso) return 0;
  const parsed = Date.parse(iso);
  return Number.isNaN(parsed) ? 0 : parsed;
}

export function mergeEventsByUpdatedAt(
  localEvents: LunarEvent[],
  cloudEvents: LunarEvent[],
  preferLocalOnEqual = false
): LunarEvent[] {
  const merged = new Map<string, LunarEvent>();

  for (const item of cloudEvents) {
    merged.set(item.id, item);
  }

  for (const localItem of localEvents) {
    const cloudItem = merged.get(localItem.id);
    if (!cloudItem) {
      merged.set(localItem.id, localItem);
      continue;
    }

    const localTs = toTimestamp(localItem.updatedAt ?? localItem.deletedAt ?? localItem.createdAt);
    const cloudTs = toTimestamp(cloudItem.updatedAt ?? cloudItem.deletedAt ?? cloudItem.createdAt);

    if (localTs > cloudTs || (preferLocalOnEqual && localTs === cloudTs)) {
      merged.set(localItem.id, localItem);
    }
  }

  return Array.from(merged.values());
}

export function filterActiveEvents(events: LunarEvent[]): LunarEvent[] {
  return events.filter((ev) => !ev.deletedAt);
}

export function mergeNotesByUpdatedAt(
  localNotes: QuickNotesMap,
  cloudNotes: QuickNotesMap,
  preferLocalOnEqual = false
): QuickNotesMap {
  const merged: QuickNotesMap = { ...cloudNotes };

  for (const [isoDate, localNote] of Object.entries(localNotes)) {
    const cloudNote = merged[isoDate];
    if (!cloudNote) {
      merged[isoDate] = localNote;
      continue;
    }

    const localTs = toTimestamp(localNote.updatedAt ?? localNote.deletedAt);
    const cloudTs = toTimestamp(cloudNote.updatedAt ?? cloudNote.deletedAt);

    if (localTs > cloudTs || (preferLocalOnEqual && localTs === cloudTs)) {
      merged[isoDate] = localNote;
    }
  }

  return merged;
}

export function filterActiveNotes(notes: QuickNotesMap): QuickNotesMap {
  const active: QuickNotesMap = {};
  for (const [isoDate, note] of Object.entries(notes)) {
    if (!note.deletedAt && note.content.trim()) {
      active[isoDate] = note;
    }
  }
  return active;
}
```

- [ ] **Step 6: Run test để xác nhận PASS và commit**

Run: `npx vitest run src/lib/sync/merge.test.ts`
Expected: PASS (4 tests).

```bash
git add src/lib/events/types.ts src/lib/notes/types.ts src/lib/sync/types.ts src/lib/sync/merge.ts src/lib/sync/merge.test.ts
git commit -m "feat: add soft-delete timestamps and LWW merge helpers"
```

---

### Task 4: Firestore sync service (`firestoreSync.ts`)

**Files:**
- Create: `src/lib/sync/firestoreSync.ts`

- [ ] **Step 1: Viết `src/lib/sync/firestoreSync.ts`**

```typescript
import type { User } from 'firebase/auth';
import { getDbRef, initFirestore } from '../firebase/client';
import type { CloudUserDocument } from './types';

export async function pushUserDataToCloud(
  user: User,
  payload: Omit<CloudUserDocument, 'lastSynced'>
): Promise<boolean> {
  const db = getDbRef() || (await initFirestore());
  if (!db) return false;

  const { doc, setDoc, serverTimestamp } = await import('firebase/firestore');
  const userRef = doc(db, 'users', user.uid);

  await setDoc(
    userRef,
    {
      ...payload,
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
```

- [ ] **Step 2: Kiểm tra typecheck**

Run: `npx tsc --noEmit`
Expected: Không có lỗi TypeScript.

- [ ] **Step 3: Commit**

```bash
git add src/lib/sync/firestoreSync.ts
git commit -m "feat: add lazy firestore sync service"
```

---

### Task 5: Cập nhật hooks local state (`useEvents`, `useQuickNotes`, `useTheme`) để hỗ trợ sync

**Files:**
- Modify: `src/lib/notes/storage.ts`
- Modify: `src/lib/notes/notes.test.ts` (nếu cần cập nhật kỳ vọng `upsertQuickNote` với soft-delete)
- Modify: `src/hooks/useEvents.ts`
- Modify: `src/hooks/useQuickNotes.ts`
- Modify: `src/hooks/useTheme.ts`

- [ ] **Step 1: Cập nhật `upsertQuickNote` trong `src/lib/notes/storage.ts`**

Giữ nguyên `normalizeQuickNotesMap` (nhớ copy thêm `deletedAt` nếu có), và trong `upsertQuickNote`, khi `trimmed` rỗng thì gán tombstone `deletedAt` thay vì `delete next[isoDate]` để đồng bộ xuyên thiết bị:

```typescript
// Trong normalizeQuickNotesMap:
const note = val as { isoDate?: string; content: string; updatedAt?: string; deletedAt?: string };
result[key] = {
  isoDate: note.isoDate ?? key,
  content: note.content,
  updatedAt: note.updatedAt ?? new Date().toISOString(),
  ...(note.deletedAt ? { deletedAt: note.deletedAt } : {}),
};

// Trong upsertQuickNote:
export function upsertQuickNote(
  notes: QuickNotesMap,
  isoDate: string,
  content: string
): QuickNotesMap {
  const trimmed = content.trim();
  const now = new Date().toISOString();
  const next = { ...notes };
  if (!trimmed) {
    if (!next[isoDate]) return next;
    next[isoDate] = {
      isoDate,
      content: '',
      updatedAt: now,
      deletedAt: now,
    };
    return next;
  }
  next[isoDate] = {
    isoDate,
    content: trimmed,
    updatedAt: now,
  };
  return next;
}
```

- [ ] **Step 2: Cập nhật `src/hooks/useEvents.ts`**

- Lưu `allEvents` (bao gồm cả tombstone `deletedAt`) vào `localStorage`.
- Export `events` (đã lọc qua `filterActiveEvents(allEvents)`) cho toàn bộ UI.
- `addEvent` / `updateEvent` / `importEvents` luôn gán `updatedAt: new Date().toISOString()`.
- `deleteEvent` gán `deletedAt` + `updatedAt` (soft-delete).
- Expose `allEvents` và `replaceAllEvents` cho `useCloudSync`.

- [ ] **Step 3: Cập nhật `src/hooks/useQuickNotes.ts`**

- Lưu `rawNotesMap` (bao gồm cả tombstone `deletedAt`) vào `localStorage`.
- Export `notesMap` (đã lọc qua `filterActiveNotes(rawNotesMap)`) cho UI.
- Expose `rawNotesMap` và `replaceAllNotes` cho `useCloudSync`.

- [ ] **Step 4: Cập nhật `src/hooks/useTheme.ts`**

- Export thêm `setTheme` (giữ nguyên `theme`, `toggleTheme`).

- [ ] **Step 5: Kiểm tra test và cập nhật `notes.test.ts` nếu fail**

Run: `npm test`
Expected: PASS tất cả unit test (kể cả test notes).

- [ ] **Step 6: Commit**

```bash
git add src/lib/notes/storage.ts src/lib/notes/notes.test.ts src/hooks/useEvents.ts src/hooks/useQuickNotes.ts src/hooks/useTheme.ts
git commit -m "feat: support updatedAt and soft-delete tombstones in local hooks"
```

---

### Task 6: Tạo `useAuth` và `useCloudSync`

**Files:**
- Create: `src/hooks/useAuth.ts`
- Create: `src/hooks/useCloudSync.ts`

- [ ] **Step 1: Viết `src/hooks/useAuth.ts`**

```typescript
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
  return (error as { message?: string })?.message || 'Đăng nhập Google thất bại. Vui lòng thử lại.';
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
      const refs = await initFirebaseAuth();
      if (!refs || !active) {
        setLoading(false);
        return;
      }

      const { onAuthStateChanged } = await import('firebase/auth');
      unsubscribe = onAuthStateChanged(refs.auth, (nextUser) => {
        if (!active) return;
        setUser(nextUser);
        setLoading(false);
      });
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
```

- [ ] **Step 2: Viết `src/hooks/useCloudSync.ts`**

Xử lý:
- Subscribe `onSnapshot` khi `user` đăng nhập.
- Dùng `isApplyingRemoteRef` để tránh vòng lặp ghi ngược lên cloud ngay sau khi nhận snapshot.
- Dùng `hasPendingLocalRef` để ưu tiên dữ liệu local khi timestamp bằng nhau.
- Debounce `800ms` khi người dùng sửa `allEvents`, `rawNotesMap`, hoặc `theme` rồi đẩy lên Firestore.
- Cung cấp `syncStatus`, `lastSyncedAt`, và `syncNow()`.

```typescript
import { useCallback, useEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import type { LunarEvent } from '../lib/events/types';
import type { QuickNotesMap } from '../lib/notes/types';
import { mergeEventsByUpdatedAt, mergeNotesByUpdatedAt } from '../lib/sync/merge';
import { pushUserDataToCloud, subscribeUserData } from '../lib/sync/firestoreSync';
import type { SyncStatus } from '../lib/sync/types';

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

  const isSyncingRef = useRef(false);
  const isApplyingRemoteRef = useRef(false);
  const hasPendingLocalRef = useRef(false);
  const hasBootstrappedUserRef = useRef<string | null>(null);
  const pushTimerRef = useRef<number | null>(null);

  const latestRef = useRef({ allEvents, rawNotesMap, theme });
  latestRef.current = { allEvents, rawNotesMap, theme };

  const pushNow = useCallback(async (targetUser: User) => {
    if (isSyncingRef.current || isApplyingRemoteRef.current) return;
    isSyncingRef.current = true;
    setSyncStatus('syncing');

    try {
      const { allEvents: evs, rawNotesMap: notes, theme: currentTheme } = latestRef.current;
      const ok = await pushUserDataToCloud(targetUser, {
        events: evs,
        notes,
        preferences: {
          theme: currentTheme,
          updatedAt: new Date().toISOString(),
        },
      });
      if (ok) {
        hasPendingLocalRef.current = false;
        setSyncStatus('synced');
        setLastSyncedAt(new Date());
      } else {
        setSyncStatus('error');
      }
    } catch (error) {
      console.error('Error syncing to cloud:', error);
      setSyncStatus('error');
    } finally {
      isSyncingRef.current = false;
    }
  }, []);

  useEffect(() => {
    if (!user) {
      hasPendingLocalRef.current = false;
      hasBootstrappedUserRef.current = null;
      setSyncStatus('none');
      return;
    }

    let unsubscribe: (() => void) | null = null;
    let active = true;

    (async () => {
      unsubscribe = await subscribeUserData(
        user,
        (data) => {
          if (!active || isSyncingRef.current) return;

          if (!data) {
            hasBootstrappedUserRef.current = user.uid;
            void pushNow(user);
            return;
          }

          isApplyingRemoteRef.current = true;
          try {
            const preferLocal = hasPendingLocalRef.current;
            const mergedEvents = Array.isArray(data.events)
              ? mergeEventsByUpdatedAt(latestRef.current.allEvents, data.events, preferLocal)
              : latestRef.current.allEvents;
            const mergedNotes =
              data.notes && typeof data.notes === 'object'
                ? mergeNotesByUpdatedAt(latestRef.current.rawNotesMap, data.notes, preferLocal)
                : latestRef.current.rawNotesMap;

            if (Array.isArray(data.events)) {
              onApplyEvents(mergedEvents);
            }
            if (data.notes && typeof data.notes === 'object') {
              onApplyNotes(mergedNotes);
            }
            if (
              !hasPendingLocalRef.current &&
              data.preferences &&
              (data.preferences.theme === 'light' || data.preferences.theme === 'dark')
            ) {
              onApplyTheme(data.preferences.theme);
            }

            hasBootstrappedUserRef.current = user.uid;
            setSyncStatus('synced');
            setLastSyncedAt(new Date());
          } finally {
            // Delay clearing the guard to the next microtask so React effects settle
            queueMicrotask(() => {
              isApplyingRemoteRef.current = false;
            });
          }
        },
        (error) => {
          console.error('Realtime sync error:', error);
          setSyncStatus('error');
        }
      );
    })();

    return () => {
      active = false;
      unsubscribe?.();
      if (pushTimerRef.current !== null) {
        window.clearTimeout(pushTimerRef.current);
        pushTimerRef.current = null;
      }
    };
  }, [user, onApplyEvents, onApplyNotes, onApplyTheme, pushNow]);

  useEffect(() => {
    if (!user) return;
    if (hasBootstrappedUserRef.current !== user.uid) return;
    if (isApplyingRemoteRef.current) return;

    hasPendingLocalRef.current = true;
    if (pushTimerRef.current !== null) {
      window.clearTimeout(pushTimerRef.current);
    }

    pushTimerRef.current = window.setTimeout(() => {
      pushTimerRef.current = null;
      void pushNow(user);
    }, PUSH_DEBOUNCE_MS);

    return () => {
      if (pushTimerRef.current !== null) {
        window.clearTimeout(pushTimerRef.current);
        pushTimerRef.current = null;
      }
    };
  }, [user, allEvents, rawNotesMap, theme, pushNow]);

  const syncNow = useCallback(() => {
    if (!user) return;
    void pushNow(user);
  }, [user, pushNow]);

  return {
    syncStatus,
    lastSyncedAt,
    syncNow,
  };
}
```

- [ ] **Step 3: Kiểm tra typecheck & commit**

Run: `npx tsc --noEmit`
Expected: PASS.

```bash
git add src/hooks/useAuth.ts src/hooks/useCloudSync.ts
git commit -m "feat: add useAuth and useCloudSync hooks"
```

---

### Task 7: UI đăng nhập (`AuthButton`, `AuthModal`) và tích hợp vào `Header` / `App`

**Files:**
- Create: `src/components/auth/AuthButton.tsx`
- Create: `src/components/auth/AuthModal.tsx`
- Modify: `src/components/Header.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1: Tạo `src/components/auth/AuthButton.tsx`**

- Khi chưa đăng nhập: icon `Cloud` / `LogIn` gọn nhẹ (cùng kích thước `h-11` với nút theme toggle trên `Header`).
- Khi đã đăng nhập: avatar Google (`referrerPolicy="no-referrer"`) hoặc chữ cái đầu + chấm trạng thái sync (`synced` xanh ngọc, `syncing` vàng nhấp nháy, `error` đỏ vermilion).

- [ ] **Step 2: Tạo `src/components/auth/AuthModal.tsx`**

- Dùng token CSS có sẵn của app: `--bg-card`, `--bg-paper`, `--border-subtle`, `--accent-vermilion`, `--accent-bronze`, `--text-primary`, `--text-secondary`.
- Chưa đăng nhập: giới thiệu ngắn "Đồng bộ Sự Kiện & Ghi Chú giữa các thiết bị" + nút **Đăng nhập với Google** (hoặc thông báo rõ nếu `!configured`).
- Đã đăng nhập: hiển thị avatar, tên, email, badge trạng thái sync (`Đang đồng bộ...` / `Đã đồng bộ` / `Lỗi đồng bộ`), nút **Đồng bộ ngay**, và nút **Đăng xuất** (lưu ý rõ dữ liệu trên máy vẫn được giữ lại).
- Hỗ trợ phím `Escape` và click backdrop để đóng.

- [ ] **Step 3: Gắn `<AuthButton />` vào `src/components/Header.tsx`**

- Đặt `<AuthButton />` ngay bên trái nút đổi giao diện sáng/tối trong nhóm action bên phải của header.

- [ ] **Step 4: Kết nối `useAuth`, `useCloudSync` và `<AuthModal />` trong `src/App.tsx`**

- Truyền props vào `Header`.
- Render `<AuthModal />` khi `authModalOpen` là `true`.

- [ ] **Step 5: Chạy build + test kiểm chứng**

Run: `npm test; npm run build`
Expected: Tất cả test PASS, `tsc -b && vite build` thành công, bundle Firebase được tách thành chunk riêng (lazy-loaded).

- [ ] **Step 6: Commit**

```bash
git add src/components/auth/AuthButton.tsx src/components/auth/AuthModal.tsx src/components/Header.tsx src/App.tsx
git commit -m "feat: add google sign-in modal and header sync indicator"
```

---

### Task 8: Cập nhật CI/CD GitHub Pages (`.github/workflows/deploy.yml`)

**Files:**
- Modify: `.github/workflows/deploy.yml`

- [ ] **Step 1: Truyền `VITE_FIREBASE_*` từ GitHub Repository Secrets vào bước `Build`**

```yaml
      - name: Build
        run: npm run build
        env:
          VITE_FIREBASE_API_KEY: ${{ secrets.VITE_FIREBASE_API_KEY }}
          VITE_FIREBASE_AUTH_DOMAIN: ${{ secrets.VITE_FIREBASE_AUTH_DOMAIN }}
          VITE_FIREBASE_PROJECT_ID: ${{ secrets.VITE_FIREBASE_PROJECT_ID }}
          VITE_FIREBASE_STORAGE_BUCKET: ${{ secrets.VITE_FIREBASE_STORAGE_BUCKET }}
          VITE_FIREBASE_MESSAGING_SENDER_ID: ${{ secrets.VITE_FIREBASE_MESSAGING_SENDER_ID }}
          VITE_FIREBASE_APP_ID: ${{ secrets.VITE_FIREBASE_APP_ID }}
```

- [ ] **Step 2: Commit**

```bash
git add .github/workflows/deploy.yml
git commit -m "ci: pass firebase env secrets to github pages build"
```

---

## Checklist cấu hình thủ công trên Firebase Console (sau khi code xong)

1. Tạo (hoặc chọn) project trên [Firebase Console](https://console.firebase.google.com/).
2. Bật **Authentication → Sign-in method → Google**.
3. Thêm domain vào **Authentication → Settings → Authorized domains**:
   - `localhost`
   - `<username>.github.io` (domain GitHub Pages của repo)
4. Tạo **Cloud Firestore** (chế độ production) và deploy nội dung file `firestore.rules`.
5. Copy web app config vào file `.env` (local) và vào **GitHub Repo → Settings → Secrets and variables → Actions** (`VITE_FIREBASE_*`).
