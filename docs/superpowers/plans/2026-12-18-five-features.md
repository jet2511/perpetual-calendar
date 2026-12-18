# 5 New Features Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement 5 new client-side features for the Perpetual Calendar (12 Trực & 28 Stars + Day Advice, Auspicious Day Finder, Date Math & Spiritual Milestones, Week View & Quick Notes, and Reminders + Full JSON Backup v2).

**Architecture:** Extend pure domain modules in `src/lib/` with full Vitest unit tests first (TDD), then wire state hooks in `src/hooks/` and UI components in `src/components/` matching the existing paper-and-vermilion design tokens. All data persists locally in `localStorage` with zero backend dependencies.

**Tech Stack:** React 19, TypeScript, Tailwind CSS v4, Lucide React, Vite, Vitest.

---

## File Structure Overview

- **Feature 1 (12 Trực, 28 Sao, Nên/Kiêng):**
  - Modify: `src/lib/lunar/constants.ts`, `src/lib/lunar/astrology.ts`, `src/lib/lunar/index.ts`, `src/lib/lunar/astrology.test.ts`
  - Modify: `src/components/calendar/DayDetailPanel.tsx`
- **Feature 2 (Tìm Ngày Tốt Theo Việc & Hợp Tuổi):**
  - Create: `src/lib/lunar/auspiciousFinder.ts`, `src/lib/lunar/auspiciousFinder.test.ts`
  - Create: `src/components/auspicious/AuspiciousFinderView.tsx`
  - Modify: `src/components/Header.tsx`, `src/components/BottomNav.tsx`, `src/App.tsx`
- **Feature 3 (Tính Khoảng Cách, Cộng/Trừ Ngày & Mốc 49/100 Ngày):**
  - Create: `src/lib/lunar/dateMath.ts`, `src/lib/lunar/dateMath.test.ts`
  - Modify: `src/components/converter/DateConverterView.tsx`
- **Feature 4 (Chế Độ Xem Tuần & Ghi Chú Nhanh Theo Ngày):**
  - Create: `src/lib/notes/types.ts`, `src/lib/notes/storage.ts`, `src/lib/notes/notes.test.ts`, `src/hooks/useQuickNotes.ts`
  - Create: `src/components/calendar/WeekCalendar.tsx`
  - Modify: `src/components/calendar/MonthCalendar.tsx`, `src/components/calendar/CalendarView.tsx`, `src/components/calendar/DayDetailPanel.tsx`, `src/App.tsx`
- **Feature 5 (Nhắc Nhở Sự Kiện & Sao Lưu/Khôi Phục JSON v2):**
  - Create: `src/lib/backup/backup.ts`, `src/lib/backup/backup.test.ts`
  - Create: `src/lib/notifications/reminder.ts`, `src/lib/notifications/reminder.test.ts`, `src/hooks/useReminders.ts`
  - Modify: `src/components/events/EventsView.tsx`, `src/App.tsx`

---

### Task 1: Add 12 Trực, 28 Stars, and Day Advice Logic

**Files:**
- Modify: `src/lib/lunar/constants.ts`
- Modify: `src/lib/lunar/astrology.ts`
- Modify: `src/lib/lunar/index.ts`
- Test: `src/lib/lunar/astrology.test.ts`

- [ ] **Step 1: Write the failing tests in `src/lib/lunar/astrology.test.ts`**

Add tests for `getDayTruc`, `getTwentyEightStar`, and `getDayAdvice`:

```ts
import {
  getDayTruc,
  getTwentyEightStar,
  getDayAdvice,
} from './astrology';
import { getDayDetails } from './index';

describe('12 Truc, 28 Stars & Day Advice', () => {
  it('computes Kien on Dan day in lunar month 1', () => {
    const truc = getDayTruc(1, 2); // month 1 (Dan=2), day Chi=2 (Dan)
    expect(truc.name).toBe('Kiến');
    expect(truc.rating).toBe('neutral');
  });

  it('computes Thanh on Tuat day in lunar month 1', () => {
    const truc = getDayTruc(1, 10); // (10 - 2 + 12) % 12 = 8 -> Thành
    expect(truc.name).toBe('Thành');
    expect(truc.rating).toBe('good');
  });

  it('cycles 28 stars sequentially by Julian Day', () => {
    const starA = getTwentyEightStar(2460000);
    const starB = getTwentyEightStar(2460001);
    const starCycle = getTwentyEightStar(2460028);
    expect(starA.name).not.toBe(starB.name);
    expect(starA.name).toBe(starCycle.name);
  });

  it('returns non-empty advice lists in getDayDetails', () => {
    const details = getDayDetails(new Date(2026, 0, 15));
    expect(details.truc.name).toBeTruthy();
    expect(details.star28.name).toBeTruthy();
    expect(details.advice.shouldDo.length).toBeGreaterThan(0);
    expect(details.advice.avoid.length).toBeGreaterThan(0);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- src/lib/lunar/astrology.test.ts`
Expected: FAIL with missing export `getDayTruc` / `getTwentyEightStar`.

- [ ] **Step 3: Add `TWELVE_TRUC` and `TWENTY_EIGHT_STARS` to `src/lib/lunar/constants.ts`**

Append at the end of `src/lib/lunar/constants.ts`:

```ts
export interface TrucDefinition {
  name: string;
  rating: 'good' | 'neutral' | 'bad';
  goodFor: string[];
  avoidFor: string[];
}

export const TWELVE_TRUC: readonly TrucDefinition[] = [
  {
    name: 'Kiến',
    rating: 'neutral',
    goodFor: ['Xuất hành', 'Nhận chức', 'Ký kết nhỏ'],
    avoidFor: ['Động thổ', 'Đào giếng', 'An táng'],
  },
  {
    name: 'Trừ',
    rating: 'good',
    goodFor: ['Giải trừ xui xẻo', 'Chữa bệnh', 'Dọn dẹp'],
    avoidFor: ['Khai trương lớn', 'Cưới hỏi', 'Cho vay'],
  },
  {
    name: 'Mãn',
    rating: 'good',
    goodFor: ['Cưới hỏi', 'Khai trương', 'Cầu tài', 'Nhập kho'],
    avoidFor: ['Kiện tụng', 'Chữa bệnh nặng'],
  },
  {
    name: 'Bình',
    rating: 'good',
    goodFor: ['Sửa chữa', 'Giao dịch bình thường', 'Trồng cây'],
    avoidFor: ['Khởi công đại sự', 'Kiện tụng'],
  },
  {
    name: 'Định',
    rating: 'good',
    goodFor: ['Cưới hỏi', 'Ký hợp đồng', 'Nhập trạch', 'Nhận việc'],
    avoidFor: ['Kiện tụng', 'Xuất hành xa'],
  },
  {
    name: 'Chấp',
    rating: 'neutral',
    goodFor: ['Xây dựng nền móng', 'Tuyển dụng', 'Lập khế ước'],
    avoidFor: ['Mở kho xuất tiền', 'Di chuyển chỗ ở'],
  },
  {
    name: 'Phá',
    rating: 'bad',
    goodFor: ['Tháo dỡ công trình cũ', 'Chữa bệnh'],
    avoidFor: ['Cưới hỏi', 'Khai trương', 'Ký kết', 'Động thổ'],
  },
  {
    name: 'Nguy',
    rating: 'bad',
    goodFor: ['Cầu an', 'Tế tự'],
    avoidFor: ['Leo cao', 'Đi sông biển', 'Khởi công', 'Cưới hỏi'],
  },
  {
    name: 'Thành',
    rating: 'good',
    goodFor: ['Khai trương', 'Cưới hỏi', 'Nhập trạch', 'Ký hợp đồng'],
    avoidFor: ['Kiện tụng', 'Tranh chấp'],
  },
  {
    name: 'Thu',
    rating: 'neutral',
    goodFor: ['Thu hoạch', 'Đòi nợ', 'Nhập kho', 'Cầu tài'],
    avoidFor: ['An táng', 'Mở hàng lớn', 'Xuất tiền'],
  },
  {
    name: 'Khai',
    rating: 'good',
    goodFor: ['Khai trương', 'Động thổ', 'Nhập học', 'Xuất hành'],
    avoidFor: ['An táng', 'Phá dỡ'],
  },
  {
    name: 'Bế',
    rating: 'bad',
    goodFor: ['Đắp đê', 'Lấp hố', 'Tích trữ'],
    avoidFor: ['Khai trương', 'Cưới hỏi', 'Xuất hành', 'Chữa mắt'],
  },
] as const;

export interface Star28Definition {
  name: string;
  nature: 'good' | 'bad' | 'neutral';
  summary: string;
}

export const TWENTY_EIGHT_STARS: readonly Star28Definition[] = [
  { name: 'Giác', nature: 'good', summary: 'Tốt cho khởi tạo, cưới hỏi, thi cử' },
  { name: 'Cang', nature: 'bad', summary: 'Kỵ cưới hỏi, động thổ, cầu tài' },
  { name: 'Đê', nature: 'bad', summary: 'Không lợi khởi công, đi xa' },
  { name: 'Phòng', nature: 'good', summary: 'Tốt cho xây dựng, nhập trạch, cưới hỏi' },
  { name: 'Tâm', nature: 'bad', summary: 'Nên giữ việc thường, tránh đại sự' },
  { name: 'Vĩ', nature: 'good', summary: 'Lợi hôn nhân, khai trương, xuất hành' },
  { name: 'Cơ', nature: 'good', summary: 'Tốt cho giao dịch, tu sửa, cầu tài' },
  { name: 'Đẩu', nature: 'good', summary: 'Lợi trồng trọt, dựng nhà, cầu phúc' },
  { name: 'Ngưu', nature: 'bad', summary: 'Kỵ hôn nhân, xây cất lớn' },
  { name: 'Nữ', nature: 'bad', summary: 'Tránh kiện tụng, cưới gả' },
  { name: 'Hư', nature: 'bad', summary: 'Bất lợi khởi công, khai trương' },
  { name: 'Nguy', nature: 'bad', summary: 'Nên thận trọng khi đi lại, xây dựng' },
  { name: 'Thất', nature: 'good', summary: 'Tốt cho dựng nhà, khai trương, cầu tài' },
  { name: 'Bích', nature: 'good', summary: 'Đại cát cho cưới hỏi, nhập trạch, học hành' },
  { name: 'Khuê', nature: 'neutral', summary: 'Hợp học hành, tu sửa nhỏ' },
  { name: 'Lâu', nature: 'good', summary: 'Tốt cho cưới hỏi, cầu tài, giao dịch' },
  { name: 'Vị', nature: 'good', summary: 'Lợi khởi công, khai trương, yến tiệc' },
  { name: 'Mão', nature: 'bad', summary: 'Kỵ mở hàng, động thổ' },
  { name: 'Tất', nature: 'good', summary: 'Tốt cho xây dựng, hôn nhân, giao thương' },
  { name: 'Chủy', nature: 'bad', summary: 'Tránh ký kết, khởi sự lớn' },
  { name: 'Sâm', nature: 'good', summary: 'Lợi cầu danh, thi cử, khai trương' },
  { name: 'Tỉnh', nature: 'good', summary: 'Tốt cho thăng tiến, tu sửa, nhập học' },
  { name: 'Quỷ', nature: 'bad', summary: 'Kỵ cưới hỏi, xuất hành xa' },
  { name: 'Liễu', nature: 'bad', summary: 'Tránh động thổ, khai trương' },
  { name: 'Tinh', nature: 'neutral', summary: 'Hợp chỉnh trang, làm việc thường nhật' },
  { name: 'Trương', nature: 'good', summary: 'Đại cát cho hôn nhân, mở hàng, cầu tài' },
  { name: 'Dực', nature: 'bad', summary: 'Hạn chế cưới hỏi, khởi công mới' },
  { name: 'Chẩn', nature: 'good', summary: 'Tốt cho xuất hành, nhập trạch, cầu tài' },
] as const;

export const STAR28_JD_OFFSET = 11;
```

- [ ] **Step 4: Implement `getDayTruc`, `getTwentyEightStar`, `getDayAdvice` in `src/lib/lunar/astrology.ts` and expose in `src/lib/lunar/index.ts`**

In `src/lib/lunar/astrology.ts`, import `TWELVE_TRUC`, `TWENTY_EIGHT_STARS`, `STAR28_JD_OFFSET`, `TrucDefinition`, `Star28Definition` from `./constants`, and add:

```ts
export type TrucInfo = TrucDefinition;
export type Star28Info = Star28Definition;

export interface DayAdvice {
  shouldDo: string[];
  avoid: string[];
}

export function getDayTruc(lunarMonth: number, dayChiIndex: number): TrucInfo {
  const monthChi = (lunarMonth + 1) % 12;
  const trucIndex = (dayChiIndex - monthChi + 12) % 12;
  return TWELVE_TRUC[trucIndex];
}

export function getTwentyEightStar(jd: number): Star28Info {
  const idx = (((jd + STAR28_JD_OFFSET) % 28) + 28) % 28;
  return TWENTY_EIGHT_STARS[idx];
}

export function getDayAdvice(
  truc: TrucInfo,
  quality: DayQuality,
  star28: Star28Info
): DayAdvice {
  const shouldDo = new Set<string>(truc.goodFor);
  const avoid = new Set<string>(truc.avoidFor);

  if (quality.isHoangDao) {
    shouldDo.add('Giao dịch, gặp gỡ đối tác');
  } else {
    avoid.add('Khởi sự đại sự khi chưa chọn giờ đẹp');
  }

  if (star28.nature === 'good') {
    shouldDo.add(`Sao ${star28.name} chiếu: thuận việc thiện lành`);
  } else if (star28.nature === 'bad') {
    avoid.add(`Sao ${star28.name}: hạn chế việc trọng đại`);
  }

  return {
    shouldDo: Array.from(shouldDo),
    avoid: Array.from(avoid),
  };
}
```

In `src/lib/lunar/index.ts`, extend `DayDetails` and `getDayDetails` with `truc`, `star28`, and `advice`.

- [ ] **Step 5: Run tests to verify they pass**

Run: `npm test -- src/lib/lunar/astrology.test.ts`
Expected: PASS

- [ ] **Step 6: Update `src/components/calendar/DayDetailPanel.tsx` to display Trực, 28 Sao, and Nên/Kiêng**

Add a compact section below Travel Directions / Conflicting Ages showing `Trực ${truc.name}` and `Sao ${star28.name}` (`star28.summary`), plus a 2-column grid for `Nên làm` (`advice.shouldDo`) and `Cần kiêng` (`advice.avoid`).

- [ ] **Step 7: Commit**

```bash
git add src/lib/lunar/constants.ts src/lib/lunar/astrology.ts src/lib/lunar/index.ts src/lib/lunar/astrology.test.ts src/components/calendar/DayDetailPanel.tsx
git commit -m "feat: add 12 Truc, 28 Stars, and daily advice to day details"
```

---

### Task 2: Build Auspicious Day Finder Domain Logic & View

**Files:**
- Create: `src/lib/lunar/auspiciousFinder.ts`
- Test: `src/lib/lunar/auspiciousFinder.test.ts`
- Create: `src/components/auspicious/AuspiciousFinderView.tsx`
- Modify: `src/components/Header.tsx`, `src/components/BottomNav.tsx`, `src/App.tsx`

- [ ] **Step 1: Write the failing test in `src/lib/lunar/auspiciousFinder.test.ts`**

```ts
import { describe, expect, it } from 'vitest';
import { findAuspiciousDays } from './auspiciousFinder';

describe('findAuspiciousDays', () => {
  it('returns sorted auspicious days within range for khai-truong', () => {
    const start = new Date(2026, 2, 1);
    const end = new Date(2026, 2, 31);
    const results = findAuspiciousDays({
      startDate: start,
      endDate: end,
      purpose: 'khai-truong',
    });

    expect(results.length).toBeGreaterThan(0);
    for (let i = 1; i < results.length; i++) {
      expect(results[i - 1].score).toBeGreaterThanOrEqual(results[i].score);
    }
    expect(results[0].bestHours.length).toBeGreaterThan(0);
  });

  it('penalizes or filters out days conflicting with birthYear Chi', () => {
    const start = new Date(2026, 2, 1);
    const end = new Date(2026, 2, 20);
    const results = findAuspiciousDays({
      startDate: start,
      endDate: end,
      purpose: 'cuoi-hoi',
      birthYear: 1990, // Canh Ngọ -> Chi Ngọ (6), xung Tý (0)
    });

    const hasTyDay = results.some((r) => r.details.canChi.dayChiIndex === 0);
    expect(hasTyDay).toBe(false);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- src/lib/lunar/auspiciousFinder.test.ts`
Expected: FAIL with module not found.

- [ ] **Step 3: Create `src/lib/lunar/auspiciousFinder.ts`**

```ts
import { DayDetails, getDayDetails } from './index';
import { HourInfo } from './astrology';

export type AuspiciousPurpose =
  | 'cuoi-hoi'
  | 'khai-truong'
  | 'dong-tho'
  | 'nhap-trach'
  | 'xuat-hanh'
  | 'ky-hop-dong';

export const PURPOSE_OPTIONS: { id: AuspiciousPurpose; label: string; preferredTruc: string[] }[] = [
  { id: 'khai-truong', label: 'Khai trương / Mở hàng', preferredTruc: ['Thành', 'Khai', 'Mãn'] },
  { id: 'cuoi-hoi', label: 'Cưới hỏi / Ăn hỏi', preferredTruc: ['Thành', 'Định', 'Mãn'] },
  { id: 'dong-tho', label: 'Động thổ / Xây dựng', preferredTruc: ['Khai', 'Thành', 'Chấp'] },
  { id: 'nhap-trach', label: 'Nhập trạch / Chuyển nhà', preferredTruc: ['Thành', 'Định', 'Khai'] },
  { id: 'xuat-hanh', label: 'Xuất hành / Đi xa', preferredTruc: ['Khai', 'Kiến', 'Thành'] },
  { id: 'ky-hop-dong', label: 'Ký hợp đồng / Giao dịch', preferredTruc: ['Định', 'Thành', 'Mãn'] },
];

const TAM_NUONG_DAYS = new Set([3, 7, 13, 18, 22, 27]);
const NGUYET_KY_DAYS = new Set([5, 14, 23]);

export interface FindAuspiciousOptions {
  startDate: Date;
  endDate: Date;
  purpose: AuspiciousPurpose;
  birthYear?: number;
}

export interface AuspiciousDayMatch {
  date: Date;
  details: DayDetails;
  score: number;
  reasons: string[];
  warnings: string[];
  bestHours: HourInfo[];
}

export function findAuspiciousDays(options: FindAuspiciousOptions): AuspiciousDayMatch[] {
  const { startDate, endDate, purpose, birthYear } = options;
  const purposeMeta = PURPOSE_OPTIONS.find((p) => p.id === purpose) ?? PURPOSE_OPTIONS[0];
  const userChiIndex =
    typeof birthYear === 'number' && Number.isInteger(birthYear)
      ? (((birthYear + 8) % 12) + 12) % 12
      : null;

  const start = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate());
  const end = new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate());
  const maxDays = 180;
  const matches: AuspiciousDayMatch[] = [];

  for (let i = 0; i < maxDays; i++) {
    const current = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    if (current > end) break;

    const details = getDayDetails(current);

    if (userChiIndex !== null && (details.canChi.dayChiIndex + 6) % 12 === userChiIndex) {
      continue;
    }

    let score = 40;
    const reasons: string[] = [];
    const warnings: string[] = [];

    if (details.quality.isHoangDao) {
      score += 30;
      reasons.push(`Ngày Hoàng Đạo (${details.quality.starName})`);
    } else {
      score -= 20;
      warnings.push(`Ngày Hắc Đạo (${details.quality.starName})`);
    }

    if (purposeMeta.preferredTruc.includes(details.truc.name)) {
      score += 20;
      reasons.push(`Trực ${details.truc.name} hợp ${purposeMeta.label.toLowerCase()}`);
    } else if (details.truc.rating === 'bad') {
      score -= 20;
      warnings.push(`Trực ${details.truc.name} kém thuận`);
    }

    if (details.star28.nature === 'good') {
      score += 10;
      reasons.push(`Sao ${details.star28.name} tốt`);
    } else if (details.star28.nature === 'bad') {
      score -= 10;
      warnings.push(`Sao ${details.star28.name} xấu`);
    }

    if (TAM_NUONG_DAYS.has(details.lunar.day)) {
      score -= 25;
      warnings.push('Phạm ngày Tam Nương');
    }
    if (NGUYET_KY_DAYS.has(details.lunar.day)) {
      score -= 25;
      warnings.push('Phạm ngày Nguyệt Kỵ');
    }

    if (score >= 60) {
      matches.push({
        date: current,
        details,
        score: Math.min(100, Math.max(0, score)),
        reasons,
        warnings,
        bestHours: details.hours.filter((h) => h.isHoangDao),
      });
    }
  }

  return matches.sort((a, b) => b.score - a.score || a.date.getTime() - b.date.getTime());
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- src/lib/lunar/auspiciousFinder.test.ts`
Expected: PASS

- [ ] **Step 5: Create `src/components/auspicious/AuspiciousFinderView.tsx` and wire `auspicious` tab in `Header.tsx`, `BottomNav.tsx`, and `App.tsx`**

Update `AppTab` in `src/components/Header.tsx` to `'calendar' | 'auspicious' | 'converter' | 'events'` (`md:grid-cols-4`), add the tab button to `BottomNav.tsx`, and render `<AuspiciousFinderView onJumpToDate={handleJumpToDate} />` in `src/App.tsx`.

- [ ] **Step 6: Run full test suite & commit**

Run: `npm test`
```bash
git add src/lib/lunar/auspiciousFinder.ts src/lib/lunar/auspiciousFinder.test.ts src/components/auspicious/AuspiciousFinderView.tsx src/components/Header.tsx src/components/BottomNav.tsx src/App.tsx
git commit -m "feat: add auspicious day finder by purpose and birth year"
```

---

### Task 3: Extend Date Converter with Add/Subtract Days & Spiritual Milestones

**Files:**
- Create: `src/lib/lunar/dateMath.ts`
- Test: `src/lib/lunar/dateMath.test.ts`
- Modify: `src/components/converter/DateConverterView.tsx`

- [ ] **Step 1: Write failing tests in `src/lib/lunar/dateMath.test.ts`**

```ts
import { describe, expect, it } from 'vitest';
import { addDaysToDate, diffDaysBetween, getSpiritualMilestones } from './dateMath';

describe('dateMath', () => {
  it('adds and subtracts days accurately across month/year boundaries', () => {
    const base = new Date(2026, 0, 1);
    const plus49 = addDaysToDate(base, 49);
    expect(diffDaysBetween(base, plus49)).toBe(49);

    const minus10 = addDaysToDate(base, -10);
    expect(diffDaysBetween(base, minus10)).toBe(-10);
  });

  it('computes 49 days, 100 days, 1st lunar year, and 2nd lunar year milestones', () => {
    const base = new Date(2026, 2, 10);
    const milestones = getSpiritualMilestones(base);
    expect(milestones).toHaveLength(4);
    expect(milestones[0].label).toContain('49');
    expect(milestones[1].label).toContain('100');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- src/lib/lunar/dateMath.test.ts`
Expected: FAIL with module not found.

- [ ] **Step 3: Create `src/lib/lunar/dateMath.ts`**

```ts
import { convertLunar2Solar, convertSolar2Lunar } from './converter';
import { jdFromDate } from './converter';

export interface MilestoneDate {
  id: string;
  label: string;
  solarDate: Date;
  lunarLabel: string;
}

export function addDaysToDate(baseDate: Date, offsetDays: number): Date {
  return new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate() + offsetDays);
}

export function diffDaysBetween(from: Date, to: Date): number {
  const jdFrom = jdFromDate(from.getDate(), from.getMonth() + 1, from.getFullYear());
  const jdTo = jdFromDate(to.getDate(), to.getMonth() + 1, to.getFullYear());
  return jdTo - jdFrom;
}

export function getSpiritualMilestones(baseDate: Date): MilestoneDate[] {
  const baseLunar = convertSolar2Lunar(
    baseDate.getDate(),
    baseDate.getMonth() + 1,
    baseDate.getFullYear()
  );
  const d49 = addDaysToDate(baseDate, 49);
  const l49 = convertSolar2Lunar(d49.getDate(), d49.getMonth() + 1, d49.getFullYear());

  const d100 = addDaysToDate(baseDate, 100);
  const l100 = convertSolar2Lunar(d100.getDate(), d100.getMonth() + 1, d100.getFullYear());

  const y1Solar = convertLunar2Solar(baseLunar.day, baseLunar.month, baseLunar.year + 1, false);
  const d1y = new Date(y1Solar.year, y1Solar.month - 1, y1Solar.day);

  const y2Solar = convertLunar2Solar(baseLunar.day, baseLunar.month, baseLunar.year + 2, false);
  const d2y = new Date(y2Solar.year, y2Solar.month - 1, y2Solar.day);

  return [
    {
      id: '49-days',
      label: '49 ngày (Chung thất)',
      solarDate: d49,
      lunarLabel: `${l49.day}/${l49.month}/${l49.year} Âm`,
    },
    {
      id: '100-days',
      label: '100 ngày (Tốt khốc)',
      solarDate: d100,
      lunarLabel: `${l100.day}/${l100.month}/${l100.year} Âm`,
    },
    {
      id: '1-year-lunar',
      label: 'Giỗ đầu (1 năm Âm)',
      solarDate: d1y,
      lunarLabel: `${baseLunar.day}/${baseLunar.month}/${baseLunar.year + 1} Âm`,
    },
    {
      id: '2-year-lunar',
      label: 'Giỗ hết (2 năm Âm)',
      solarDate: d2y,
      lunarLabel: `${baseLunar.day}/${baseLunar.month}/${baseLunar.year + 2} Âm`,
    },
  ];
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- src/lib/lunar/dateMath.test.ts`
Expected: PASS

- [ ] **Step 5: Enhance `src/components/converter/DateConverterView.tsx`**

In the right-hand card, keep "Tính khoảng cách giữa 2 ngày" and add "Cộng / Trừ ngày & Mốc phổ biến" with base date input, numeric `offsetDays` input (negative or positive), quick chips (`+49`, `+100`, `-7`, `+30`), result card showing Solar + Lunar + Can Chi + "Xem trên Lịch" button, and an expandable/inline list of the 4 milestones from `getSpiritualMilestones`.

- [ ] **Step 6: Run tests & commit**

Run: `npm test`
```bash
git add src/lib/lunar/dateMath.ts src/lib/lunar/dateMath.test.ts src/components/converter/DateConverterView.tsx
git commit -m "feat: add date offset calculator and lunar milestone dates"
```

---

### Task 4: Add Week View & Quick Notes Per Day

**Files:**
- Create: `src/lib/notes/types.ts`, `src/lib/notes/storage.ts`, `src/lib/notes/notes.test.ts`, `src/hooks/useQuickNotes.ts`
- Create: `src/components/calendar/WeekCalendar.tsx`
- Modify: `src/components/calendar/MonthCalendar.tsx`, `src/components/calendar/CalendarView.tsx`, `src/components/calendar/DayDetailPanel.tsx`, `src/App.tsx`

- [ ] **Step 1: Write failing tests in `src/lib/notes/notes.test.ts`**

```ts
import { beforeEach, describe, expect, it } from 'vitest';
import { loadQuickNotes, saveQuickNotes, upsertQuickNote } from './storage';

describe('quick notes storage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('saves and deletes a note by isoDate', () => {
    const initial = loadQuickNotes();
    const updated = upsertQuickNote(initial, '2026-12-18', 'Mua hoa quả thắp hương');
    saveQuickNotes(updated);

    const reloaded = loadQuickNotes();
    expect(reloaded['2026-12-18']?.content).toBe('Mua hoa quả thắp hương');

    const cleared = upsertQuickNote(reloaded, '2026-12-18', '   ');
    expect(cleared['2026-12-18']).toBeUndefined();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- src/lib/notes/notes.test.ts`
Expected: FAIL with module not found.

- [ ] **Step 3: Create `src/lib/notes/types.ts`, `src/lib/notes/storage.ts`, and `src/hooks/useQuickNotes.ts`**

`src/lib/notes/types.ts`:
```ts
export interface QuickNote {
  isoDate: string;
  content: string;
  updatedAt: string;
}

export type QuickNotesMap = Record<string, QuickNote>;
```

`src/lib/notes/storage.ts`:
```ts
import { QuickNotesMap } from './types';

const NOTES_STORAGE_KEY = 'lich_van_nien_notes_v1';

export function loadQuickNotes(): QuickNotesMap {
  try {
    const raw = localStorage.getItem(NOTES_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

export function saveQuickNotes(notes: QuickNotesMap): void {
  localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
}

export function upsertQuickNote(
  notes: QuickNotesMap,
  isoDate: string,
  content: string
): QuickNotesMap {
  const trimmed = content.trim();
  const next = { ...notes };
  if (!trimmed) {
    delete next[isoDate];
    return next;
  }
  next[isoDate] = {
    isoDate,
    content: trimmed,
    updatedAt: new Date().toISOString(),
  };
  return next;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- src/lib/notes/notes.test.ts`
Expected: PASS

- [ ] **Step 5: Create `src/components/calendar/WeekCalendar.tsx` and update `CalendarView.tsx`, `MonthCalendar.tsx`, `DayDetailPanel.tsx`, `App.tsx`**

- `WeekCalendar.tsx`: Computes Monday-to-Sunday week around `selectedDate`, displays each day with Solar day, Lunar day, Hoàng/Hắc Đạo badge, event count, and note indicator.
- `CalendarView.tsx`: Adds `viewMode: 'month' | 'week'` toggle above the calendar, passes `notesMap` to `MonthCalendar`/`WeekCalendar` and `note`, `onSaveNote` to `DayDetailPanel`.
- `DayDetailPanel.tsx`: Adds a "Ghi chú nhanh" textarea + Save/Clear buttons synced with `details.solar.iso`.

- [ ] **Step 6: Run tests & commit**

Run: `npm test`
```bash
git add src/lib/notes/ src/hooks/useQuickNotes.ts src/components/calendar/WeekCalendar.tsx src/components/calendar/MonthCalendar.tsx src/components/calendar/CalendarView.tsx src/components/calendar/DayDetailPanel.tsx src/App.tsx
git commit -m "feat: add week calendar view and per-day quick notes"
```

---

### Task 5: Event Reminders (Banner + Web Notifications) & Full JSON Backup v2

**Files:**
- Create: `src/lib/backup/backup.ts`, `src/lib/backup/backup.test.ts`
- Create: `src/lib/notifications/reminder.ts`, `src/lib/notifications/reminder.test.ts`, `src/hooks/useReminders.ts`
- Modify: `src/components/events/EventsView.tsx`, `src/App.tsx`

- [ ] **Step 1: Write failing tests in `src/lib/backup/backup.test.ts` and `src/lib/notifications/reminder.test.ts`**

`src/lib/backup/backup.test.ts`:
```ts
import { describe, expect, it } from 'vitest';
import { createBackupPayload, parseBackupJson } from './backup';

describe('backup v2', () => {
  it('parses both legacy v1 array and v2 object payloads', () => {
    const v1Json = JSON.stringify([
      { id: '1', title: 'Giỗ', category: 'gio', calendarType: 'lunar', day: 15, month: 7, isLeapMonth: false, reminderDaysBefore: 1, createdAt: '2026-01-01' },
    ]);
    const parsedV1 = parseBackupJson(v1Json);
    expect(parsedV1.events).toHaveLength(1);
    expect(parsedV1.notes).toEqual({});

    const v2Json = JSON.stringify(
      createBackupPayload(parsedV1.events, {
        '2026-12-18': { isoDate: '2026-12-18', content: 'Test', updatedAt: '2026-12-18' },
      })
    );
    const parsedV2 = parseBackupJson(v2Json);
    expect(parsedV2.events).toHaveLength(1);
    expect(parsedV2.notes['2026-12-18']?.content).toBe('Test');
  });
});
```

`src/lib/notifications/reminder.test.ts`:
```ts
import { describe, expect, it } from 'vitest';
import { getDueReminders } from './reminder';
import { EventOccurrence } from '../events/types';

describe('getDueReminders', () => {
  it('filters occurrences within reminderDaysBefore window', () => {
    const baseEvent = {
      id: '1',
      title: 'Giỗ ông',
      category: 'gio' as const,
      calendarType: 'lunar' as const,
      day: 10,
      month: 5,
      isLeapMonth: false,
      reminderDaysBefore: 3,
      createdAt: '2026-01-01',
    };
    const occs: EventOccurrence[] = [
      { event: baseEvent, lunarYear: 2026, solarDate: { day: 1, month: 6, year: 2026 }, adjustedFromDay30: false, isoDate: '2026-06-01', daysUntil: 2 },
      { event: { ...baseEvent, id: '2' }, lunarYear: 2026, solarDate: { day: 10, month: 6, year: 2026 }, adjustedFromDay30: false, isoDate: '2026-06-10', daysUntil: 11 },
    ];
    const due = getDueReminders(occs);
    expect(due).toHaveLength(1);
    expect(due[0].event.id).toBe('1');
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test -- src/lib/backup/backup.test.ts src/lib/notifications/reminder.test.ts`
Expected: FAIL with module not found.

- [ ] **Step 3: Implement `src/lib/backup/backup.ts`, `src/lib/notifications/reminder.ts`, and `src/hooks/useReminders.ts`**

Implement `createBackupPayload` and `parseBackupJson` (handling v1 array and v2 object), `getDueReminders`, and `useReminders` hook (manages `Notification.permission`, daily deduplication via `localStorage` `lich_van_nien_notify_v1`, and `toggleNotifications`).

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test -- src/lib/backup/backup.test.ts src/lib/notifications/reminder.test.ts`
Expected: PASS

- [ ] **Step 5: Wire into `src/components/events/EventsView.tsx` and `src/App.tsx`**

- `App.tsx`: Render a dismissible reminder banner when `dueReminders.length > 0` with a quick jump button. Pass `notesMap`, `importNotes`, and notification controls to `EventsView`.
- `EventsView.tsx`: Add "Nhắc nhở trình duyệt" toggle button + update JSON export/import handlers to use `createBackupPayload` and `parseBackupJson` so both events and quick notes are backed up/restored.

- [ ] **Step 6: Final Verification & Commit**

Run: `npm test`
Run: `npm run build`
Expected: All unit tests PASS and `tsc -b && vite build` succeeds with 0 errors.

```bash
git add src/lib/backup/ src/lib/notifications/ src/hooks/useReminders.ts src/components/events/EventsView.tsx src/App.tsx
git commit -m "feat: add event reminders, browser notifications, and full JSON backup v2"
```
