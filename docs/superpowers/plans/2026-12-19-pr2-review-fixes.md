# PR #2 Review Fixes Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Resolve all Important, Optional, and Nit issues found during PR #2 code review on branch `dev` (notification permission desync, empty/invalid date offset handling in `DateConverterView`, redundant JSON parse/stringify in backup v2, prototype-key guard in notes import, and minor UI/test polish).

**Architecture:** Fix pure domain/normalization helpers in `src/lib/` first using TDD (`vitest`), then apply targeted updates in `src/hooks/useReminders.ts` and the UI components (`DateConverterView.tsx`, `DayDetailPanel.tsx`, `AuspiciousFinderView.tsx`). Every task keeps changes minimal, backwards-compatible, and independently verifiable.

**Tech Stack:** React 19, TypeScript, Tailwind CSS v4, Vite, Vitest.

---

## File Structure Overview

- **Task 1 (Important — Notification toggle permission sync):**
  - Modify: `src/hooks/useReminders.ts`
- **Task 2 (Important — Empty/invalid `offsetDays` & independent milestones display):**
  - Modify: `src/components/converter/DateConverterView.tsx`
- **Task 3 (Optional — Remove double `JSON.parse`/`JSON.stringify` & strict `notes` validation in Backup v2):**
  - Modify: `src/lib/events/storage.ts`, `src/lib/notes/storage.ts`, `src/lib/backup/backup.ts`
  - Test: `src/lib/notes/notes.test.ts`, `src/lib/backup/backup.test.ts`
- **Task 4 (Nit — UI consistency & UX polish):**
  - Modify: `src/components/calendar/DayDetailPanel.tsx`
  - Modify: `src/components/auspicious/AuspiciousFinderView.tsx`
- **Task 5 (Nit — Pin `getTwentyEightStar` to a known calendar date test & mark docs):**
  - Modify: `src/lib/lunar/astrology.test.ts`
  - Modify: `docs/superpowers/plans/2026-12-18-five-features.md` (optional checklist update)

---

### Task 1: Fix Notification Toggle When Browser Permission Is Revoked

**Files:**
- Modify: `src/hooks/useReminders.ts:69-90`

**Root Cause:** When `settings.enabled` is `true` and the user revokes browser permission (`Notification.permission !== 'granted'`), `notificationsEnabled` returns `false` (button shows `"Bật nhắc nhở"`). Clicking the button hits `if (settings.enabled)` and incorrectly disables notifications with `"Đã tắt thông báo trình duyệt."` instead of checking `currentPerm === 'granted'`.

- [ ] **Step 1: Update `toggleNotifications` in `src/hooks/useReminders.ts`**

Replace `toggleNotifications` in `src/hooks/useReminders.ts` with:

```ts
  const toggleNotifications = useCallback(async (): Promise<{ ok: boolean; message: string }> => {
    if (!isSupported) {
      return { ok: false, message: 'Trình duyệt không hỗ trợ thông báo đẩy.' };
    }
    let currentPerm = Notification.permission;
    if (settings.enabled && currentPerm === 'granted') {
      setSettings((prev) => ({ ...prev, enabled: false }));
      return { ok: true, message: 'Đã tắt thông báo trình duyệt.' };
    }
    if (currentPerm === 'default') {
      currentPerm = await Notification.requestPermission();
    }
    if (currentPerm !== 'granted') {
      setSettings((prev) => (prev.enabled ? { ...prev, enabled: false } : prev));
      return {
        ok: false,
        message: 'Trình duyệt chưa cấp quyền thông báo. Bạn vẫn sẽ thấy nhắc nhở trong ứng dụng.',
      };
    }
    setSettings((prev) => ({ ...prev, enabled: true }));
    return { ok: true, message: 'Đã bật thông báo nhắc sự kiện.' };
  }, [isSupported, settings.enabled]);
```

- [ ] **Step 2: Run type-check and build**

Run: `npm run build`
Expected: `tsc -b && vite build` succeeds with 0 errors.

- [ ] **Step 3: Commit**

```bash
git add src/hooks/useReminders.ts
git commit -m "fix(reminders): sync toggle behavior when browser permission is revoked"
```

---

### Task 2: Fix Empty/Invalid `offsetDays` and Keep Milestones Visible

**Files:**
- Modify: `src/components/converter/DateConverterView.tsx:135-143`
- Modify: `src/components/converter/DateConverterView.tsx:386-429`

**Root Cause:**
1. `Number('')` evaluates to `0`, so clearing the `Số ngày (+ / -)` input renders a result for `+0` days instead of clearing the result card.
2. The 4 spiritual milestones (`49 ngày`, `100 ngày`, `Giỗ đầu`, `Giỗ hết`) are nested inside `{offsetResult && (...)}`, so an invalid/out-of-range `offsetDays` hides milestones even though `offsetBaseDate` is still valid.

- [ ] **Step 1: Update `offsetResult` memo in `src/components/converter/DateConverterView.tsx`**

Replace lines 135–143 with:

```tsx
  const offsetResult = useMemo(() => {
    const trimmed = offsetDays.trim();
    if (!offsetBaseDate || trimmed === '') return null;
    const n = Number(trimmed);
    if (!Number.isInteger(n) || Math.abs(n) > 36500) return null;
    const target = addDaysToDate(offsetBaseDate, n);
    return {
      target,
      details: getDayDetails(target),
    };
  }, [offsetBaseDate, offsetDays]);
```

- [ ] **Step 2: Decouple `milestones` rendering from `offsetResult`**

Replace lines 386–430 with:

```tsx
          {(offsetResult || offsetBaseDate) && (
            <div className="mt-4 space-y-3">
              {offsetResult && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--accent-bronze)]/40 bg-[var(--bg-paper)] p-3.5 text-sm">
                  <div>
                    <p className="text-xs text-[var(--text-secondary)]">Ngày kết quả</p>
                    <p className="font-display font-bold text-[var(--accent-vermilion)]">
                      {offsetResult.details.solar.weekday}, {offsetResult.details.solar.day}/
                      {offsetResult.details.solar.month}/{offsetResult.details.solar.year}
                    </p>
                    <p className="text-xs text-[var(--text-secondary)]">
                      Âm: {offsetResult.details.lunar.day}/{offsetResult.details.lunar.month}/
                      {offsetResult.details.lunar.year} ({offsetResult.details.canChi.day})
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onJumpToDate(offsetResult.target)}
                    className="rounded-lg bg-[var(--accent-vermilion)] px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90 cursor-pointer"
                  >
                    Xem lịch
                  </button>
                </div>
              )}

              {offsetBaseDate && (
                <div className="rounded-xl bg-[var(--bg-paper)] p-3 text-xs">
                  <p className="mb-2 font-semibold text-[var(--text-secondary)]">
                    Các mốc từ ngày gốc:
                  </p>
                  <div className="space-y-1.5">
                    {milestones.map((ms) => (
                      <div key={ms.id} className="flex items-center justify-between gap-2">
                        <span className="text-[var(--text-secondary)]">{ms.label}</span>
                        <button
                          type="button"
                          onClick={() => onJumpToDate(ms.solarDate)}
                          className="tabular-nums font-semibold text-[var(--text-primary)] hover:text-[var(--accent-vermilion)] cursor-pointer"
                        >
                          {ms.solarDate.getDate()}/{ms.solarDate.getMonth() + 1}/
                          {ms.solarDate.getFullYear()} ({ms.lunarLabel})
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
```

- [ ] **Step 3: Run type-check and build**

Run: `npm run build`
Expected: PASS with 0 errors.

- [ ] **Step 4: Commit**

```bash
git add src/components/converter/DateConverterView.tsx
git commit -m "fix(converter): handle empty offsetDays and keep milestones visible"
```

---

### Task 3: Normalize Backup v2 Parsing & Guard Prototype Keys in Notes Import

**Files:**
- Modify: `src/lib/events/storage.ts:20-35`
- Modify: `src/lib/notes/storage.ts:5-30`
- Modify: `src/lib/backup/backup.ts:22-40`
- Test: `src/lib/notes/notes.test.ts`
- Test: `src/lib/backup/backup.test.ts`

- [ ] **Step 1: Write failing tests in `src/lib/notes/notes.test.ts` and `src/lib/backup/backup.test.ts`**

Add to `src/lib/notes/notes.test.ts`:

```ts
  it('ignores dangerous prototype keys when parsing notes JSON', () => {
    const raw = '{"__proto__":{"content":"bad"},"constructor":{"content":"bad"},"2026-12-18":{"content":"ok"}}';
    const parsed = parseQuickNotesMap(raw);
    expect(Object.prototype.hasOwnProperty.call(parsed, '__proto__')).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(parsed, 'constructor')).toBe(false);
    expect(parsed['2026-12-18']?.content).toBe('ok');
  });
```

Add to `src/lib/backup/backup.test.ts`:

```ts
  it('throws when v2 backup contains malformed notes field', () => {
    expect(() => parseBackupJson('{"version":2,"events":[],"notes":"invalid"}')).toThrow(
      'Định dạng ghi chú trong file sao lưu JSON không hợp lệ.'
    );
  });
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test -- src/lib/notes/notes.test.ts src/lib/backup/backup.test.ts`
Expected: FAIL on the two new test cases.

- [ ] **Step 3: Export `normalizeEventsArray` from `src/lib/events/storage.ts`**

```ts
export function normalizeEventsArray(data: unknown): LunarEvent[] {
  if (!Array.isArray(data)) {
    throw new Error('Dữ liệu JSON không hợp lệ (cần mảng sự kiện).');
  }
  return data.filter(
    (item): item is LunarEvent =>
      typeof item === 'object' &&
      item !== null &&
      typeof item.id === 'string' &&
      typeof item.title === 'string' &&
      typeof item.day === 'number' &&
      typeof item.month === 'number' &&
      (item.calendarType === 'lunar' || item.calendarType === 'solar')
  );
}

export function parseImportedEventsJson(rawJson: string): LunarEvent[] {
  return normalizeEventsArray(JSON.parse(rawJson));
}
```

- [ ] **Step 4: Export `normalizeQuickNotesMap` with prototype-key guard from `src/lib/notes/storage.ts`**

```ts
const UNSAFE_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export function normalizeQuickNotesMap(parsed: unknown): QuickNotesMap {
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    return {};
  }
  const result: QuickNotesMap = {};
  for (const [key, val] of Object.entries(parsed)) {
    if (UNSAFE_KEYS.has(key)) continue;
    if (
      typeof val === 'object' &&
      val !== null &&
      typeof (val as { content?: unknown }).content === 'string'
    ) {
      const note = val as { isoDate?: string; content: string; updatedAt?: string };
      result[key] = {
        isoDate: note.isoDate ?? key,
        content: note.content,
        updatedAt: note.updatedAt ?? new Date().toISOString(),
      };
    }
  }
  return result;
}

export function parseQuickNotesMap(raw: string): QuickNotesMap {
  try {
    return normalizeQuickNotesMap(JSON.parse(raw));
  } catch {
    return {};
  }
}
```

- [ ] **Step 5: Update `parseBackupJson` in `src/lib/backup/backup.ts` to avoid double JSON round-trip**

```ts
import { normalizeEventsArray } from '../events/storage';
import { LunarEvent } from '../events/types';
import { normalizeQuickNotesMap } from '../notes/storage';
import { QuickNotesMap } from '../notes/types';

export interface BackupPayloadV2 {
  version: 2;
  exportedAt: string;
  events: LunarEvent[];
  notes: QuickNotesMap;
}

export function createBackupPayload(events: LunarEvent[], notes: QuickNotesMap): BackupPayloadV2 {
  return {
    version: 2,
    exportedAt: new Date().toISOString(),
    events,
    notes,
  };
}

export function parseBackupJson(rawJson: string): {
  events: LunarEvent[];
  notes: QuickNotesMap;
} {
  const parsed = JSON.parse(rawJson);
  if (Array.isArray(parsed)) {
    return {
      events: normalizeEventsArray(parsed),
      notes: {},
    };
  }
  if (typeof parsed === 'object' && parsed !== null && Array.isArray(parsed.events)) {
    if (
      parsed.notes !== undefined &&
      (typeof parsed.notes !== 'object' || parsed.notes === null || Array.isArray(parsed.notes))
    ) {
      throw new Error('Định dạng ghi chú trong file sao lưu JSON không hợp lệ.');
    }
    return {
      events: normalizeEventsArray(parsed.events),
      notes: parsed.notes ? normalizeQuickNotesMap(parsed.notes) : {},
    };
  }
  throw new Error('Định dạng file sao lưu JSON không hợp lệ.');
}
```

- [ ] **Step 6: Run tests to verify they pass**

Run: `npm test -- src/lib/notes/notes.test.ts src/lib/backup/backup.test.ts`
Expected: PASS

- [ ] **Step 7: Commit**

```bash
git add src/lib/events/storage.ts src/lib/notes/storage.ts src/lib/backup/backup.ts src/lib/notes/notes.test.ts src/lib/backup/backup.test.ts
git commit -m "refactor(backup): avoid double JSON parsing and guard note keys"
```

---

### Task 4: Minor UI Polish (`DayDetailPanel` & `AuspiciousFinderView`)

**Files:**
- Modify: `src/components/calendar/DayDetailPanel.tsx:21-27` and `:200-245`
- Modify: `src/components/auspicious/AuspiciousFinderView.tsx:83`

- [ ] **Step 1: Update `noteSaved` feedback & disable no-op save in `src/components/calendar/DayDetailPanel.tsx`**

Change state from boolean to status message:

```tsx
  const [noteDraft, setNoteDraft] = useState(note);
  const [noteStatus, setNoteStatus] = useState<'saved' | 'deleted' | null>(null);
  const isNoteDirty = noteDraft.trim() !== note.trim();

  useEffect(() => {
    setNoteDraft(note);
    setNoteStatus(null);
  }, [note, details.solar.iso]);
```

Update the quick-note status badge and buttons:

```tsx
            {noteStatus && (
              <span className="font-semibold text-[var(--good-day)]">
                {noteStatus === 'deleted' ? 'Đã xóa' : 'Đã lưu'}
              </span>
            )}
```

And inside `textarea` `onChange`:

```tsx
            onChange={(e) => {
              setNoteDraft(e.target.value);
              setNoteStatus(null);
            }}
```

And inside action buttons:

```tsx
          <div className="mt-2 flex items-center justify-end gap-2">
            {note && (
              <button
                type="button"
                onClick={() => {
                  setNoteDraft('');
                  onSaveNote('');
                  setNoteStatus('deleted');
                }}
                className="rounded-lg border border-[var(--border-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--bad-day)] cursor-pointer"
              >
                Xóa ghi chú
              </button>
            )}
            <button
              type="button"
              disabled={!isNoteDirty}
              onClick={() => {
                onSaveNote(noteDraft);
                setNoteStatus(noteDraft.trim() ? 'saved' : 'deleted');
              }}
              className="rounded-lg bg-[var(--accent-vermilion)] px-3 py-1 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
            >
              Lưu ghi chú
            </button>
          </div>
```

- [ ] **Step 2: Align `rangeDays` touch target height in `src/components/auspicious/AuspiciousFinderView.tsx`**

Change `min-h-[40px]` on line 83 to `min-h-[44px]`.

- [ ] **Step 3: Run build**

Run: `npm run build`
Expected: PASS with 0 errors.

- [ ] **Step 4: Commit**

```bash
git add src/components/calendar/DayDetailPanel.tsx src/components/auspicious/AuspiciousFinderView.tsx
git commit -m "style(ui): refine quick note feedback and align 44px touch targets"
```

---

### Task 5: Pin `getTwentyEightStar` Reference Date Test & Final Verification

**Files:**
- Modify: `src/lib/lunar/astrology.test.ts:39-45`

- [ ] **Step 1: Add explicit reference date assertion for `getTwentyEightStar`**

Add this test to `src/lib/lunar/astrology.test.ts`:

```ts
  it('maps 2026-12-18 (JD 2461393) to star Nguu consistently with offset 11', () => {
    const info = getDayDetails(new Date(2026, 11, 18));
    expect(info.lunar.jd).toBe(2461393);
    expect(info.star28.name).toBe('Ngưu');
  });
```

- [ ] **Step 2: Run full test suite and production build**

Run: `npm test && npm run build` (on PowerShell: `npm test; if ($LASTEXITCODE -eq 0) { npm run build }`)
Expected: All 8 test files (31 tests) PASS, and `tsc -b && vite build` succeeds with 0 errors.

- [ ] **Step 3: Commit**

```bash
git add src/lib/lunar/astrology.test.ts
git commit -m "test(lunar): pin 28-star calculation to reference date"
```
