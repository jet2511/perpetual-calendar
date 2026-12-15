# Lịch Vạn Niên Web (PWA) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build an offline-first Vietnamese Perpetual Calendar (Lịch Vạn Niên) web app with standard daily astrological details (UTC+7), two-way Solar/Lunar date conversion, and Lunar event management with `.ics` / JSON export.

**Architecture:** 100% client-side React + TypeScript SPA/PWA. Core Vietnamese Lunar calendar calculations (Hồ Ngọc Đức algorithm for UTC+7), Can Chi, Hoàng Đạo/Hắc Đạo, 24 Tiết Khí, and `.ics` generation live in pure, side-effect-free TypeScript modules under `src/lib/` backed by Vitest unit tests. UI follows a "Modern Heritage" (Tân Cổ Điển Việt Nam) design system with Light/Dark modes and three main spaces: Lịch, Đổi ngày, and Sự kiện.

**Tech Stack:** Vite, React 19, TypeScript, Tailwind CSS v4, `vite-plugin-pwa`, `lucide-react`, Vitest.

---

## File Structure

- `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `src/index.css`: Project setup, fonts (`Newsreader` + `Be Vietnam Pro`), Modern Heritage CSS theme tokens, PWA configuration.
- `src/lib/lunar/constants.ts`: Vietnamese Can, Chi, Tiết Khí, Hoàng Đạo/Hắc Đạo tables, Hướng xuất hành, Tuổi xung mappings.
- `src/lib/lunar/converter.ts`: Julian Day math, Sun Longitude, New Moon, `convertSolar2Lunar`, `convertLunar2Solar`, `getLunarMonthDays` (UTC+7).
- `src/lib/lunar/astrology.ts`: Can Chi (Year/Month/Day/Hour), Day quality (Hoàng Đạo/Hắc Đạo), 12 Giờ Hoàng Đạo, 24 Tiết Khí, Hướng xuất hành, Tuổi xung.
- `src/lib/lunar/holidays.ts`: Vietnamese & International Solar/Lunar holidays lookup.
- `src/lib/lunar/index.ts`: Unified `getDayDetails(solarDate)` aggregator & barrel exports.
- `src/lib/events/types.ts`: `LunarEvent`, `EventCategory`, `EventOccurrence` interfaces.
- `src/lib/events/resolver.ts`: Resolves Lunar/Solar events to Solar occurrences (handling day 30 in 29-day months & leap months) + countdown calculation.
- `src/lib/events/ics.ts`: RFC 5545 `.ics` generator with `VALARM` for multi-year Lunar event export.
- `src/lib/events/storage.ts`: `localStorage` persistence + JSON backup/restore validation.
- `src/hooks/useTheme.ts`: Light/Dark mode state & `document.documentElement` class sync.
- `src/hooks/useEvents.ts`: React state hook wrapping `storage.ts` & `resolver.ts`.
- `src/components/Header.tsx` & `src/components/BottomNav.tsx`: Responsive navigation across 3 spaces (`Lịch`, `Đổi ngày`, `Sự kiện`) + theme toggle.
- `src/components/calendar/MonthCalendar.tsx`: Interactive monthly grid with Solar/Lunar dates, Hoàng Đạo dots, and holiday/event indicators.
- `src/components/calendar/DayDetailPanel.tsx`: Full standard daily view (Can Chi, Hoàng Đạo hours, Tiết Khí, Xuất hành, Tuổi xung, Events).
- `src/components/calendar/CalendarView.tsx`: Responsive 2-column desktop / stacked mobile container for Month + Day Detail.
- `src/components/converter/DateConverterView.tsx`: Two-way Solar ↔ Lunar converter + date difference calculator.
- `src/components/events/EventFormModal.tsx`: Modal for creating/editing Lunar or Solar events.
- `src/components/events/EventsView.tsx`: Upcoming events list with countdowns, filters, `.ics` export, and JSON backup/restore.
- `src/App.tsx`: Root state orchestration (active tab, selected date, event modal trigger).

---

### Task 1: Project Scaffolding & Tooling Setup

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `vite.config.ts`
- Create: `index.html`
- Create: `src/index.css`
- Create: `src/main.tsx`
- Create: `src/App.tsx`
- Create: `public/icon.svg`

- [ ] **Step 1: Initialize git and npm project**

Run in `d:\Apps\_Project\_Personal\perpetual-calendar`:
```powershell
git init
npm init -y
```

- [ ] **Step 2: Install dependencies**

Run:
```powershell
npm install react react-dom lucide-react
npm install -D typescript @types/react @types/react-dom vite @vitejs/plugin-react tailwindcss @tailwindcss/vite vite-plugin-pwa vitest
```

- [ ] **Step 3: Create `tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "useDefineForClassFields": true,
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src"]
}
```

- [ ] **Step 4: Create `vite.config.ts` with Tailwind CSS v4, PWA, and Vitest config**

```ts
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg'],
      manifest: {
        name: 'Lịch Vạn Niên Việt Nam',
        short_name: 'Lịch Vạn Niên',
        description: 'Tra cứu Lịch Âm Dương chuẩn Việt Nam, Giờ Hoàng Đạo và Nhắc sự kiện Âm lịch',
        theme_color: '#9e2a2b',
        background_color: '#faf6ef',
        display: 'standalone',
        icons: [
          {
            src: 'icon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any maskable',
          },
        ],
      },
    }),
  ],
  test: {
    environment: 'node',
    globals: true,
  },
});
```

- [ ] **Step 5: Update `package.json` scripts**

Ensure `"scripts"` in `package.json` contains:
```json
{
  "dev": "vite",
  "build": "tsc -b && vite build",
  "preview": "vite preview",
  "test": "vitest run",
  "test:watch": "vitest"
}
```

- [ ] **Step 6: Create `public/icon.svg`, `index.html`, `src/index.css`, `src/main.tsx`, and placeholder `src/App.tsx`**

`public/icon.svg`:
```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
  <rect width="128" height="128" rx="28" fill="#9e2a2b"/>
  <rect x="10" y="10" width="108" height="108" rx="22" fill="none" stroke="#d4a373" stroke-width="3"/>
  <text x="64" y="82" text-anchor="middle" font-family="Georgia, serif" font-size="60" font-weight="bold" fill="#faf6ef">陰</text>
</svg>
```

`index.html`:
```html
<!doctype html>
<html lang="vi">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Lịch Vạn Niên Việt Nam</title>
    <link rel="icon" type="image/svg+xml" href="/icon.svg" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&family=Newsreader:ital,opsz,wght@0,6..72,500;0,6..72,600;0,6..72,700;1,6..72,500&display=swap"
      rel="stylesheet"
    />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

`src/index.css`:
```css
@import "tailwindcss";

@custom-variant dark (&:where(.dark, .dark *));

@layer base {
  :root {
    --bg-paper: #faf6ef;
    --bg-card: #fffdf9;
    --bg-muted: #f2ebe0;
    --text-primary: #261e1a;
    --text-secondary: #6b5b52;
    --border-subtle: #e5dacb;
    --accent-vermilion: #9e2a2b;
    --accent-bronze: #b68342;
    --good-day: #2d6a4f;
    --bad-day: #7f4f24;
  }

  .dark {
    --bg-paper: #171311;
    --bg-card: #211b18;
    --bg-muted: #2c2420;
    --text-primary: #f4ece1;
    --text-secondary: #b5a699;
    --border-subtle: #382e29;
    --accent-vermilion: #d64545;
    --accent-bronze: #d4a373;
    --good-day: #52b788;
    --bad-day: #c88a55;
  }

  body {
    background-color: var(--bg-paper);
    color: var(--text-primary);
    font-family: 'Be Vietnam Pro', system-ui, -apple-system, sans-serif;
    -webkit-font-smoothing: antialiased;
  }

  .font-serif-display {
    font-family: 'Newsreader', Georgia, serif;
  }
}
```

`src/main.tsx`:
```tsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
```

`src/App.tsx`:
```tsx
export default function App() {
  return <div className="p-6 text-center">Lịch Vạn Niên</div>;
}
```

- [ ] **Step 7: Verify build works**

Run: `npm run build`
Expected: `dist/` built cleanly with zero TypeScript errors.

- [ ] **Step 8: Commit**

```powershell
git add .
git commit -m "chore: scaffold vite react typescript tailwind pwa project"
```

---

### Task 2: Vietnamese Lunar Calendar Core Algorithm (`UTC+7`)

**Files:**
- Create: `src/lib/lunar/constants.ts`
- Create: `src/lib/lunar/converter.ts`
- Create: `src/lib/lunar/converter.test.ts`

- [ ] **Step 1: Write failing tests in `src/lib/lunar/converter.test.ts`**

```ts
import { describe, it, expect } from 'vitest';
import {
  convertSolar2Lunar,
  convertLunar2Solar,
  getLunarMonthDays,
} from './converter';

describe('Vietnamese Lunar Calendar Converter (UTC+7)', () => {
  it('converts Tet Nguyen Dan 2024 (10/02/2024 -> 01/01/2024 Lunar)', () => {
    const lunar = convertSolar2Lunar(10, 2, 2024);
    expect(lunar).toEqual({
      day: 1,
      month: 1,
      year: 2024,
      isLeap: false,
      jd: 2460351,
    });
  });

  it('converts Tet Nguyen Dan 2025 (29/01/2025 -> 01/01/2025 Lunar)', () => {
    const lunar = convertSolar2Lunar(29, 1, 2025);
    expect(lunar.day).toBe(1);
    expect(lunar.month).toBe(1);
    expect(lunar.year).toBe(2025);
    expect(lunar.isLeap).toBe(false);
  });

  it('converts Tet Nguyen Dan 2026 (17/02/2026 -> 01/01/2026 Lunar)', () => {
    const lunar = convertSolar2Lunar(17, 2, 2026);
    expect(lunar.day).toBe(1);
    expect(lunar.month).toBe(1);
    expect(lunar.year).toBe(2026);
    expect(lunar.isLeap).toBe(false);
  });

  it('handles leap month 6 in 2025 (25/07/2025 -> 01/06N/2025)', () => {
    const lunar = convertSolar2Lunar(25, 7, 2025);
    expect(lunar.day).toBe(1);
    expect(lunar.month).toBe(6);
    expect(lunar.year).toBe(2025);
    expect(lunar.isLeap).toBe(true);

    const solar = convertLunar2Solar(1, 6, 2025, true);
    expect(solar).toEqual({ day: 25, month: 7, year: 2025 });
  });

  it('round-trips solar -> lunar -> solar across a full year (2025)', () => {
    const start = new Date(2025, 0, 1);
    for (let i = 0; i < 365; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      const dd = d.getDate();
      const mm = d.getMonth() + 1;
      const yy = d.getFullYear();
      const lunar = convertSolar2Lunar(dd, mm, yy);
      const back = convertLunar2Solar(lunar.day, lunar.month, lunar.year, lunar.isLeap);
      expect(back).toEqual({ day: dd, month: mm, year: yy });
    }
  });

  it('returns 29 or 30 for getLunarMonthDays', () => {
    const daysMonth1_2025 = getLunarMonthDays(1, 2025, false);
    expect([29, 30]).toContain(daysMonth1_2025);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test`
Expected: FAIL (`Cannot find module './converter'`)

- [ ] **Step 3: Create `src/lib/lunar/constants.ts`**

```ts
export const CAN = [
  'Giáp',
  'Ất',
  'Bính',
  'Đinh',
  'Mậu',
  'Kỷ',
  'Canh',
  'Tân',
  'Nhâm',
  'Quý',
] as const;

export const CHI = [
  'Tý',
  'Sửu',
  'Dần',
  'Mão',
  'Thìn',
  'Tỵ',
  'Ngọ',
  'Mùi',
  'Thân',
  'Dậu',
  'Tuất',
  'Hợi',
] as const;

export const CHI_HOURS = [
  { chi: 'Tý', range: '23:00 - 01:00' },
  { chi: 'Sửu', range: '01:00 - 03:00' },
  { chi: 'Dần', range: '03:00 - 05:00' },
  { chi: 'Mão', range: '05:00 - 07:00' },
  { chi: 'Thìn', range: '07:00 - 09:00' },
  { chi: 'Tỵ', range: '09:00 - 11:00' },
  { chi: 'Ngọ', range: '11:00 - 13:00' },
  { chi: 'Mùi', range: '13:00 - 15:00' },
  { chi: 'Thân', range: '15:00 - 17:00' },
  { chi: 'Dậu', range: '17:00 - 19:00' },
  { chi: 'Tuất', range: '19:00 - 21:00' },
  { chi: 'Hợi', range: '21:00 - 23:00' },
] as const;

export const WEEKDAYS_VI = [
  'Chủ Nhật',
  'Thứ Hai',
  'Thứ Ba',
  'Thứ Tư',
  'Thứ Năm',
  'Thứ Sáu',
  'Thứ Bảy',
] as const;

// 24 Tiết Khí ordered by Sun Longitude (0° = Xuân Phân, 15° steps)
export const TIET_KHI = [
  'Xuân Phân',
  'Thanh Minh',
  'Cốc Vũ',
  'Lập Hạ',
  'Tiểu Mãn',
  'Mang Chủng',
  'Hạ Chí',
  'Tiểu Thử',
  'Đại Thử',
  'Lập Thu',
  'Xử Thử',
  'Bạch Lộ',
  'Thu Phân',
  'Hàn Lộ',
  'Sương Giáng',
  'Lập Đông',
  'Tiểu Tuyết',
  'Đại Tuyết',
  'Đông Chí',
  'Tiểu Hàn',
  'Đại Hàn',
  'Lập Xuân',
  'Vũ Thủy',
  'Kinh Trập',
] as const;

// Hoang Dao hours lookup by Day Chi index (0 = Ty, 1 = Suu, ..., 11 = Hoi)
// Values are indices in CHI_HOURS that are Hoang Dao
export const HOANG_DAO_HOURS_BY_CHI: Record<number, number[]> = {
  0: [0, 1, 3, 6, 8, 9], // Tý, Ngọ
  6: [0, 1, 3, 6, 8, 9],
  1: [2, 3, 5, 8, 10, 11], // Sửu, Mùi
  7: [2, 3, 5, 8, 10, 11],
  2: [0, 1, 4, 5, 7, 10], // Dần, Thân
  8: [0, 1, 4, 5, 7, 10],
  3: [0, 2, 3, 6, 7, 9], // Mão, Dậu
  9: [0, 2, 3, 6, 7, 9],
  4: [2, 4, 5, 8, 9, 11], // Thìn, Tuất
  10: [2, 4, 5, 8, 9, 11],
  5: [1, 4, 6, 7, 10, 11], // Tỵ, Hợi
  11: [1, 4, 6, 7, 10, 11],
};

// 12 Kien Tru / Thanh Long..Cau Tran cycle starting position by Lunar Month (1..12)
// Hoang Dao star offsets in the 12-day cycle: 0 (Thanh Long), 1 (Minh Duong), 4 (Kim Quy), 5 (Kim Duong), 7 (Ngoc Duong), 10 (Tu Menh)
export const HOANG_DAO_OFFSETS = new Set([0, 1, 4, 5, 7, 10]);
export const DAY_STAR_NAMES = [
  'Thanh Long',
  'Minh Đường',
  'Thiên Hình',
  'Chu Tước',
  'Kim Quỹ',
  'Bảo Quang (Kim Đường)',
  'Bạch Hổ',
  'Ngọc Đường',
  'Thiên Lao',
  'Nguyên Vũ',
  'Tư Mệnh',
  'Câu Trận',
] as const;

// Starting Chi index for Thanh Long in each Lunar Month (1..12)
export const THANH_LONG_START_CHI: Record<number, number> = {
  1: 0, // Tý
  7: 0,
  2: 2, // Dần
  8: 2,
  3: 4, // Thìn
  9: 4,
  4: 6, // Ngọ
  10: 6,
  5: 8, // Thân
  11: 8,
  6: 10, // Tuất
  12: 10,
};

// Hy Than & Tai Than directions by Day Can index (0 = Giap .. 9 = Quy)
export const HY_THAN_BY_CAN = [
  'Đông Bắc', // Giáp
  'Tây Bắc',  // Ất
  'Tây Nam',  // Bính
  'Chính Nam',// Đinh
  'Đông Nam', // Mậu
  'Đông Bắc', // Kỷ
  'Tây Bắc',  // Canh
  'Tây Nam',  // Tân
  'Chính Nam',// Nhâm
  'Đông Nam', // Quý
] as const;

export const TAI_THAN_BY_CAN = [
  'Đông Nam', // Giáp
  'Đông Nam', // Ất
  'Chính Đông',// Bính
  'Chính Đông',// Đinh
  'Chính Bắc',// Mậu
  'Chính Nam',// Kỷ
  'Tây Nam',  // Canh
  'Tây Nam',  // Tân
  'Chính Tây',// Nhâm
  'Tây Bắc',  // Quý
] as const;
```

- [ ] **Step 4: Implement `src/lib/lunar/converter.ts` (Hồ Ngọc Đức algorithm, `UTC+7`)**

```ts
export interface LunarDate {
  day: number;
  month: number;
  year: number;
  isLeap: boolean;
  jd: number;
}

export interface SolarDate {
  day: number;
  month: number;
  year: number;
}

const PI = Math.PI;
const VN_TIMEZONE = 7.0;

function INT(d: number): number {
  return Math.floor(d);
}

/** Compute Julian day number from Gregorian/Julian calendar date */
export function jdFromDate(dd: number, mm: number, yy: number): number {
  const a = INT((14 - mm) / 12);
  const y = yy + 4800 - a;
  const m = mm + 12 * a - 3;
  let jd =
    dd +
    INT((153 * m + 2) / 5) +
    365 * y +
    INT(y / 4) -
    INT(y / 100) +
    INT(y / 400) -
    32045;
  if (jd < 2299161) {
    jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - 32083;
  }
  return jd;
}

/** Convert Julian day number back to Solar date */
export function jdToDate(jd: number): SolarDate {
  let a: number;
  let b: number;
  let c: number;
  if (jd > 2299160) {
    a = jd + 32044;
    b = INT((4 * a + 3) / 146097);
    c = a - INT((b * 146097) / 4);
  } else {
    b = 0;
    c = jd + 32082;
  }
  const d = INT((4 * c + 3) / 1461);
  const e = c - INT((1461 * d) / 4);
  const m = INT((5 * e + 2) / 153);
  const day = e - INT((153 * m + 2) / 5) + 1;
  const month = m + 3 - 12 * INT(m / 10);
  const year = b * 100 + d - 4800 + INT(m / 10);
  return { day, month, year };
}

/** Compute the time of the k-th new moon after 1900-01-01 13:51 UTC */
function newMoon(k: number): number {
  const T = k / 1236.85;
  const T2 = T * T;
  const T3 = T2 * T;
  const dr = PI / 180;
  let Jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
  Jd1 += 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
  const M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
  const Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
  const F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
  let C1 = (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M);
  C1 -= 0.4068 * Math.sin(Mpr * dr) + 0.0161 * Math.sin(dr * 2 * Mpr);
  C1 -= 0.0004 * Math.sin(dr * 3 * Mpr);
  C1 += 0.0104 * Math.sin(dr * 2 * F) - 0.0051 * Math.sin(dr * (M + Mpr));
  C1 -= 0.0074 * Math.sin(dr * (M - Mpr)) + 0.0004 * Math.sin(dr * (2 * F + M));
  C1 -= 0.0004 * Math.sin(dr * (2 * F - M)) - 0.0006 * Math.sin(dr * (2 * F + Mpr));
  C1 += 0.0010 * Math.sin(dr * (2 * F - Mpr)) + 0.0005 * Math.sin(dr * (2 * Mpr + M));
  const deltat =
    T < -11
      ? 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3
      : -0.000278 + 0.000265 * T + 0.000262 * T2;
  return Jd1 + C1 - deltat;
}

export function getNewMoonDay(k: number, timeZone = VN_TIMEZONE): number {
  return INT(newMoon(k) + 0.5 + timeZone / 24);
}

/** Sun longitude in degrees at Julian day jdn */
export function sunLongitudeDegrees(jdn: number): number {
  const T = (jdn - 2451545.0) / 36525;
  const T2 = T * T;
  const dr = PI / 180;
  const M = 357.5291 + 35999.0503 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
  const L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
  let DL = (1.9146 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M);
  DL += (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) + 0.00029 * Math.sin(dr * 3 * M);
  let L = (L0 + DL) * dr;
  L -= PI * 2 * INT(L / (PI * 2));
  return (L * 180) / PI;
}

function getSunLongitudeSector(dayNumber: number, timeZone = VN_TIMEZONE): number {
  return INT((sunLongitudeDegrees(dayNumber - 0.5 - timeZone / 24) / 360) * 12);
}

export function getLunarMonth11(yy: number, timeZone = VN_TIMEZONE): number {
  const off = jdFromDate(31, 12, yy) - 2415021;
  const k = INT(off / 29.530588853);
  let nm = getNewMoonDay(k, timeZone);
  const sunLong = getSunLongitudeSector(nm, timeZone);
  if (sunLong >= 9) {
    nm = getNewMoonDay(k - 1, timeZone);
  }
  return nm;
}

export function getLeapMonthOffset(a11: number, timeZone = VN_TIMEZONE): number {
  const k = INT((a11 - 2415021.076998695) / 29.530588853 + 0.5);
  let last = 0;
  let i = 1;
  let arc = getSunLongitudeSector(getNewMoonDay(k + i, timeZone), timeZone);
  do {
    last = arc;
    i++;
    arc = getSunLongitudeSector(getNewMoonDay(k + i, timeZone), timeZone);
  } while (arc !== last && i < 14);
  return i - 1;
}

export function convertSolar2Lunar(
  dd: number,
  mm: number,
  yy: number,
  timeZone = VN_TIMEZONE
): LunarDate {
  const dayNumber = jdFromDate(dd, mm, yy);
  const k = INT((dayNumber - 2415021.076998695) / 29.530588853);
  let monthStart = getNewMoonDay(k + 1, timeZone);
  if (monthStart > dayNumber) {
    monthStart = getNewMoonDay(k, timeZone);
  }
  let a11 = getLunarMonth11(yy, timeZone);
  let b11 = a11;
  let lunarYear: number;
  if (a11 >= monthStart) {
    lunarYear = yy;
    a11 = getLunarMonth11(yy - 1, timeZone);
  } else {
    lunarYear = yy + 1;
    b11 = getLunarMonth11(yy + 1, timeZone);
  }
  const lunarDay = dayNumber - monthStart + 1;
  const diff = INT((monthStart - a11) / 29);
  let isLeap = false;
  let lunarMonth = diff + 11;
  if (b11 - a11 > 365) {
    const leapMonthDiff = getLeapMonthOffset(a11, timeZone);
    if (diff >= leapMonthDiff) {
      lunarMonth = diff + 10;
      if (diff === leapMonthDiff) {
        isLeap = true;
      }
    }
  }
  if (lunarMonth > 12) {
    lunarMonth -= 12;
  }
  if (lunarMonth >= 11 && diff < 4) {
    lunarYear -= 1;
  }
  return { day: lunarDay, month: lunarMonth, year: lunarYear, isLeap, jd: dayNumber };
}

export function convertLunar2Solar(
  lunarDay: number,
  lunarMonth: number,
  lunarYear: number,
  lunarLeap: boolean,
  timeZone = VN_TIMEZONE
): SolarDate {
  let a11: number;
  let b11: number;
  if (lunarMonth < 11) {
    a11 = getLunarMonth11(lunarYear - 1, timeZone);
    b11 = getLunarMonth11(lunarYear, timeZone);
  } else {
    a11 = getLunarMonth11(lunarYear, timeZone);
    b11 = getLunarMonth11(lunarYear + 1, timeZone);
  }
  let off = lunarMonth - 11;
  if (off < 0) {
    off += 12;
  }
  if (b11 - a11 > 365) {
    const leapOff = getLeapMonthOffset(a11, timeZone);
    let leapMonth = leapOff - 2;
    if (leapMonth < 0) {
      leapMonth += 12;
    }
    if (lunarLeap && lunarMonth !== leapMonth) {
      return { day: 0, month: 0, year: 0 };
    } else if (lunarLeap || off >= leapOff) {
      off += 1;
    }
  }
  const k = INT(0.5 + (a11 - 2415021.076998695) / 29.530588853);
  const monthStart = getNewMoonDay(k + off, timeZone);
  return jdToDate(monthStart + lunarDay - 1);
}

/** Return number of days (29 or 30) in a given Lunar month */
export function getLunarMonthDays(
  lunarMonth: number,
  lunarYear: number,
  isLeap: boolean,
  timeZone = VN_TIMEZONE
): number {
  const startSolar = convertLunar2Solar(1, lunarMonth, lunarYear, isLeap, timeZone);
  if (startSolar.year === 0) return 0;
  const startJd = jdFromDate(startSolar.day, startSolar.month, startSolar.year);
  const day30Solar = jdToDate(startJd + 29);
  const day30Lunar = convertSolar2Lunar(day30Solar.day, day30Solar.month, day30Solar.year, timeZone);
  return day30Lunar.month === lunarMonth && day30Lunar.isLeap === isLeap ? 30 : 29;
}

/** Return the leap month number (1..12) in a lunar year, or null if none */
export function getLeapMonthOfYear(lunarYear: number, timeZone = VN_TIMEZONE): number | null {
  const a11 = getLunarMonth11(lunarYear - 1, timeZone);
  const b11 = getLunarMonth11(lunarYear, timeZone);
  if (b11 - a11 <= 365) return null;
  const leapOff = getLeapMonthOffset(a11, timeZone);
  let leapMonth = leapOff - 2;
  if (leapMonth <= 0) leapMonth += 12;
  return leapMonth;
}
```

- [ ] **Step 5: Run tests to verify they pass**

Run: `npm test`
Expected: PASS (6 tests passing).

- [ ] **Step 6: Commit**

```powershell
git add src/lib/lunar/
git commit -m "feat(lunar): implement Ho Ngoc Duc lunar-solar converter for UTC+7"
```

---

### Task 3: Can Chi, Hoàng Đạo / Hắc Đạo, Tiết Khí, Hướng Xuất Hành, Tuổi Xung & Ngày Lễ

**Files:**
- Create: `src/lib/lunar/astrology.ts`
- Create: `src/lib/lunar/holidays.ts`
- Create: `src/lib/lunar/index.ts`
- Create: `src/lib/lunar/astrology.test.ts`

- [ ] **Step 1: Write failing tests in `src/lib/lunar/astrology.test.ts`**

```ts
import { describe, it, expect } from 'vitest';
import { getDayDetails } from './index';

describe('Vietnamese Astrology & Day Details', () => {
  it('computes Can Chi for Tet 2024 (10/02/2024 - Giap Thin)', () => {
    const info = getDayDetails(new Date(2024, 1, 10));
    expect(info.canChi.year).toBe('Giáp Thìn');
    expect(info.canChi.month).toBe('Bính Dần');
    expect(info.canChi.day).toBe('Giáp Thìn');
    expect(info.holidays.some((h) => h.name.includes('Tết Nguyên Đán'))).toBe(true);
  });

  it('always returns 12 hours with exactly 6 Hoang Dao hours', () => {
    const info = getDayDetails(new Date(2026, 11, 15));
    expect(info.hours).toHaveLength(12);
    const goodHours = info.hours.filter((h) => h.isHoangDao);
    expect(goodHours).toHaveLength(6);
  });

  it('returns travel directions and conflicting ages', () => {
    const info = getDayDetails(new Date(2026, 11, 15));
    expect(info.directions.hyThan).toBeTruthy();
    expect(info.directions.taiThan).toBeTruthy();
    expect(info.conflictingAges.length).toBeGreaterThan(0);
    expect(info.solarTerm).toBeTruthy();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test`
Expected: FAIL (`Cannot find module './index'`)

- [ ] **Step 3: Create `src/lib/lunar/astrology.ts`**

```ts
import {
  CAN,
  CHI,
  CHI_HOURS,
  DAY_STAR_NAMES,
  HOANG_DAO_HOURS_BY_CHI,
  HOANG_DAO_OFFSETS,
  HY_THAN_BY_CAN,
  TAI_THAN_BY_CAN,
  THANH_LONG_START_CHI,
  TIET_KHI,
} from './constants';
import { sunLongitudeDegrees } from './converter';

export interface CanChiInfo {
  day: string;
  month: string;
  year: string;
  dayCanIndex: number;
  dayChiIndex: number;
}

export interface HourInfo {
  chi: string;
  range: string;
  isHoangDao: boolean;
}

export interface DayQuality {
  isHoangDao: boolean;
  starName: string;
}

export interface TravelDirections {
  hyThan: string;
  taiThan: string;
}

export function getCanChiYear(lunarYear: number): string {
  return `${CAN[(lunarYear + 6) % 10]} ${CHI[(lunarYear + 8) % 12]}`;
}

export function getCanChiMonth(lunarMonth: number, lunarYear: number): string {
  const canIndex = (lunarYear * 12 + lunarMonth + 3) % 10;
  const chiIndex = (lunarMonth + 1) % 12;
  return `${CAN[canIndex]} ${CHI[chiIndex]}`;
}

export function getCanChiDay(jd: number): {
  label: string;
  canIndex: number;
  chiIndex: number;
} {
  const canIndex = (jd + 9) % 10;
  const chiIndex = (jd + 1) % 12;
  return {
    label: `${CAN[canIndex]} ${CHI[chiIndex]}`,
    canIndex,
    chiIndex,
  };
}

export function getDayQuality(lunarMonth: number, dayChiIndex: number): DayQuality {
  const startChi = THANH_LONG_START_CHI[lunarMonth] ?? 0;
  const offset = (dayChiIndex - startChi + 12) % 12;
  return {
    isHoangDao: HOANG_DAO_OFFSETS.has(offset),
    starName: DAY_STAR_NAMES[offset],
  };
}

export function getAuspiciousHours(dayChiIndex: number): HourInfo[] {
  const goodIndices = new Set(HOANG_DAO_HOURS_BY_CHI[dayChiIndex] ?? []);
  return CHI_HOURS.map((h, idx) => ({
    chi: h.chi,
    range: h.range,
    isHoangDao: goodIndices.has(idx),
  }));
}

export function getSolarTerm(jd: number): string {
  // Sun longitude at 00:00 UTC+7 = jd - 0.5 - 7/24
  const lon = sunLongitudeDegrees(jd - 0.5 - 7 / 24);
  const index = Math.floor(lon / 15) % 24;
  return TIET_KHI[index];
}

export function getTravelDirections(dayCanIndex: number): TravelDirections {
  return {
    hyThan: HY_THAN_BY_CAN[dayCanIndex],
    taiThan: TAI_THAN_BY_CAN[dayCanIndex],
  };
}

export function getConflictingAges(dayCanIndex: number, dayChiIndex: number): string[] {
  const oppChi = (dayChiIndex + 6) % 12;
  const canA = (dayCanIndex + 4) % 10;
  const canB = (dayCanIndex + 6) % 10;
  return [`${CAN[canA]} ${CHI[oppChi]}`, `${CAN[canB]} ${CHI[oppChi]}`];
}
```

- [ ] **Step 4: Create `src/lib/lunar/holidays.ts`**

```ts
export interface HolidayItem {
  name: string;
  type: 'solar' | 'lunar';
}

const SOLAR_HOLIDAYS: Record<string, string> = {
  '1-1': 'Tết Dương Lịch',
  '14-2': 'Lễ Tình Nhân (Valentine)',
  '8-3': 'Quốc tế Phụ nữ',
  '30-4': 'Giải phóng miền Nam',
  '1-5': 'Quốc tế Lao động',
  '1-6': 'Quốc tế Thiếu nhi',
  '2-9': 'Quốc khánh Việt Nam',
  '20-10': 'Ngày Phụ nữ Việt Nam',
  '20-11': 'Ngày Nhà giáo Việt Nam',
  '24-12': 'Đêm Giáng Sinh',
  '25-12': 'Lễ Giáng Sinh',
};

const LUNAR_HOLIDAYS: Record<string, string> = {
  '1-1': 'Mùng 1 Tết Nguyên Đán',
  '2-1': 'Mùng 2 Tết Nguyên Đán',
  '3-1': 'Mùng 3 Tết Nguyên Đán',
  '15-1': 'Tết Nguyên Tiêu (Rằm tháng Giêng)',
  '10-3': 'Giỗ Tổ Hùng Vương',
  '15-4': 'Lễ Phật Đản',
  '5-5': 'Tết Đoan Ngọ',
  '15-7': 'Lễ Vu Lan',
  '15-8': 'Tết Trung Thu',
  '23-12': 'Ông Công Ông Táo',
};

export function getHolidays(
  solarDay: number,
  solarMonth: number,
  lunarDay: number,
  lunarMonth: number,
  isLeapMonth: boolean
): HolidayItem[] {
  const result: HolidayItem[] = [];
  const solarKey = `${solarDay}-${solarMonth}`;
  if (SOLAR_HOLIDAYS[solarKey]) {
    result.push({ name: SOLAR_HOLIDAYS[solarKey], type: 'solar' });
  }
  if (!isLeapMonth) {
    const lunarKey = `${lunarDay}-${lunarMonth}`;
    if (LUNAR_HOLIDAYS[lunarKey]) {
      result.push({ name: LUNAR_HOLIDAYS[lunarKey], type: 'lunar' });
    }
  }
  return result;
}
```

- [ ] **Step 5: Create `src/lib/lunar/index.ts`**

```ts
import { convertSolar2Lunar, LunarDate } from './converter';
import {
  CanChiInfo,
  DayQuality,
  getAuspiciousHours,
  getCanChiDay,
  getCanChiMonth,
  getCanChiYear,
  getConflictingAges,
  getDayQuality,
  getSolarTerm,
  getTravelDirections,
  HourInfo,
  TravelDirections,
} from './astrology';
import { WEEKDAYS_VI } from './constants';
import { getHolidays, HolidayItem } from './holidays';

export interface DayDetails {
  solar: {
    day: number;
    month: number;
    year: number;
    weekday: string;
    iso: string;
  };
  lunar: LunarDate;
  canChi: CanChiInfo;
  quality: DayQuality;
  hours: HourInfo[];
  solarTerm: string;
  directions: TravelDirections;
  conflictingAges: string[];
  holidays: HolidayItem[];
}

export function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getDayDetails(date: Date): DayDetails {
  const day = date.getDate();
  const month = date.getMonth() + 1;
  const year = date.getFullYear();
  const lunar = convertSolar2Lunar(day, month, year);
  const dayCanChi = getCanChiDay(lunar.jd);

  return {
    solar: {
      day,
      month,
      year,
      weekday: WEEKDAYS_VI[date.getDay()],
      iso: toIsoDate(date),
    },
    lunar,
    canChi: {
      day: dayCanChi.label,
      month: getCanChiMonth(lunar.month, lunar.year),
      year: getCanChiYear(lunar.year),
      dayCanIndex: dayCanChi.canIndex,
      dayChiIndex: dayCanChi.chiIndex,
    },
    quality: getDayQuality(lunar.month, dayCanChi.chiIndex),
    hours: getAuspiciousHours(dayCanChi.chiIndex),
    solarTerm: getSolarTerm(lunar.jd),
    directions: getTravelDirections(dayCanChi.canIndex),
    conflictingAges: getConflictingAges(dayCanChi.canIndex, dayCanChi.chiIndex),
    holidays: getHolidays(day, month, lunar.day, lunar.month, lunar.isLeap),
  };
}

export * from './converter';
export * from './astrology';
export * from './holidays';
export * from './constants';
```

- [ ] **Step 6: Run tests to verify all pass**

Run: `npm test`
Expected: PASS (9 tests passing).

- [ ] **Step 7: Commit**

```powershell
git add src/lib/lunar/
git commit -m "feat(lunar): add Can Chi, Hoang Dao, Tiet Khi, travel directions and holidays"
```

---

### Task 4: Event Domain, Occurrence Resolver, `.ics` & JSON Storage

**Files:**
- Create: `src/lib/events/types.ts`
- Create: `src/lib/events/resolver.ts`
- Create: `src/lib/events/ics.ts`
- Create: `src/lib/events/storage.ts`
- Create: `src/lib/events/events.test.ts`

- [ ] **Step 1: Write failing tests in `src/lib/events/events.test.ts`**

```ts
import { describe, it, expect } from 'vitest';
import { resolveEventOccurrences, getDaysUntilNextOccurrence } from './resolver';
import { generateICS } from './ics';
import { LunarEvent } from './types';

const sampleEvent: LunarEvent = {
  id: 'ev-1',
  title: 'Giỗ Ông Nội',
  category: 'gio',
  calendarType: 'lunar',
  day: 30,
  month: 12,
  isLeapMonth: false,
  reminderDaysBefore: 1,
  note: 'Chuẩn bị mâm cơm',
  createdAt: '2026-01-01T00:00:00.000Z',
};

describe('Lunar Event Resolver & ICS Export', () => {
  it('resolves lunar day 30 in a 29-day month by falling back to 29 with flag', () => {
    // Lunar month 12 of 2024 has 29 days (28/01/2025 is 29/12/2024 Lunar)
    const occurrences = resolveEventOccurrences(sampleEvent, 2024, 1);
    expect(occurrences).toHaveLength(1);
    expect(occurrences[0].adjustedFromDay30).toBe(true);
    expect(occurrences[0].solarDate).toEqual({ day: 28, month: 1, year: 2025 });
  });

  it('computes countdown days accurately', () => {
    const fixedSolarEvent: LunarEvent = {
      ...sampleEvent,
      id: 'ev-2',
      title: 'Sinh nhật',
      calendarType: 'solar',
      day: 20,
      month: 12,
    };
    const next = getDaysUntilNextOccurrence(fixedSolarEvent, new Date(2026, 11, 15));
    expect(next?.daysUntil).toBe(5);
  });

  it('generates valid RFC 5545 ICS content with VALARM', () => {
    const ics = generateICS([sampleEvent], 2025, 3);
    expect(ics).toContain('BEGIN:VCALENDAR');
    expect(ics).toContain('BEGIN:VEVENT');
    expect(ics).toContain('SUMMARY:Giỗ Ông Nội');
    expect(ics).toContain('BEGIN:VALARM');
    expect(ics).toContain('END:VCALENDAR');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test`
Expected: FAIL (`Cannot find module './resolver'`)

- [ ] **Step 3: Create `src/lib/events/types.ts`**

```ts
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

- [ ] **Step 4: Create `src/lib/events/resolver.ts`**

```ts
import { convertLunar2Solar, getLunarMonthDays, jdFromDate } from '../lunar/converter';
import { EventOccurrence, LunarEvent } from './types';

function formatIso(day: number, month: number, year: number): string {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function resolveEventForYear(
  event: LunarEvent,
  targetYear: number,
  referenceDate: Date = new Date()
): EventOccurrence | null {
  const refJd = jdFromDate(
    referenceDate.getDate(),
    referenceDate.getMonth() + 1,
    referenceDate.getFullYear()
  );

  if (event.calendarType === 'solar') {
    const maxDay = new Date(targetYear, event.month, 0).getDate();
    const day = Math.min(event.day, maxDay);
    const targetJd = jdFromDate(day, event.month, targetYear);
    return {
      event,
      lunarYear: targetYear,
      solarDate: { day, month: event.month, year: targetYear },
      adjustedFromDay30: false,
      isoDate: formatIso(day, event.month, targetYear),
      daysUntil: targetJd - refJd,
    };
  }

  const monthDays = getLunarMonthDays(event.month, targetYear, event.isLeapMonth);
  const useLeap = monthDays > 0 ? event.isLeapMonth : false;
  const effectiveMonthDays =
    monthDays > 0 ? monthDays : getLunarMonthDays(event.month, targetYear, false);

  if (effectiveMonthDays === 0) return null;

  const adjustedFromDay30 = event.day === 30 && effectiveMonthDays === 29;
  const effectiveDay = adjustedFromDay30 ? 29 : Math.min(event.day, effectiveMonthDays);
  const solar = convertLunar2Solar(effectiveDay, event.month, targetYear, useLeap);
  if (solar.year === 0) return null;

  const targetJd = jdFromDate(solar.day, solar.month, solar.year);
  return {
    event,
    lunarYear: targetYear,
    solarDate: solar,
    adjustedFromDay30,
    isoDate: formatIso(solar.day, solar.month, solar.year),
    daysUntil: targetJd - refJd,
  };
}

export function resolveEventOccurrences(
  event: LunarEvent,
  startYear: number,
  yearCount: number,
  referenceDate: Date = new Date()
): EventOccurrence[] {
  const list: EventOccurrence[] = [];
  for (let i = 0; i < yearCount; i++) {
    const occ = resolveEventForYear(event, startYear + i, referenceDate);
    if (occ) list.push(occ);
  }
  return list;
}

export function getDaysUntilNextOccurrence(
  event: LunarEvent,
  referenceDate: Date = new Date()
): EventOccurrence | null {
  const baseYear = referenceDate.getFullYear();
  const candidates = resolveEventOccurrences(event, baseYear - 1, 3, referenceDate)
    .filter((o) => o.daysUntil >= 0)
    .sort((a, b) => a.daysUntil - b.daysUntil);
  return candidates[0] ?? null;
}
```

- [ ] **Step 5: Create `src/lib/events/ics.ts`**

```ts
import { resolveEventOccurrences } from './resolver';
import { LunarEvent } from './types';

function escapeIcsText(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
}

function toIcsDate(day: number, month: number, year: number): string {
  return `${year}${String(month).padStart(2, '0')}${String(day).padStart(2, '0')}`;
}

export function generateICS(
  events: LunarEvent[],
  startYear: number = new Date().getFullYear(),
  yearsAhead = 5
): string {
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Lich Van Nien VN//Lunar Events//VI',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
  ];

  for (const event of events) {
    const occurrences = resolveEventOccurrences(event, startYear, yearsAhead);
    for (const occ of occurrences) {
      const dtStart = toIcsDate(occ.solarDate.day, occ.solarDate.month, occ.solarDate.year);
      const nextDate = new Date(occ.solarDate.year, occ.solarDate.month - 1, occ.solarDate.day + 1);
      const dtEnd = toIcsDate(
        nextDate.getDate(),
        nextDate.getMonth() + 1,
        nextDate.getFullYear()
      );
      const lunarLabel =
        event.calendarType === 'lunar'
          ? `Âm lịch: ${event.day}/${event.month}${event.isLeapMonth ? ' (Nhuận)' : ''}${
              occ.adjustedFromDay30 ? ' (Tháng thiếu, nhắc ngày 29)' : ''
            }`
          : `Dương lịch: ${event.day}/${event.month}`;

      const description = event.note
        ? `${escapeIcsText(lunarLabel)}\\n${escapeIcsText(event.note)}`
        : escapeIcsText(lunarLabel);

      lines.push('BEGIN:VEVENT');
      lines.push(`UID:${event.id}-${occ.lunarYear}@lichvannien.local`);
      lines.push(`DTSTART;VALUE=DATE:${dtStart}`);
      lines.push(`DTEND;VALUE=DATE:${dtEnd}`);
      lines.push(`SUMMARY:${escapeIcsText(event.title)}`);
      lines.push(`DESCRIPTION:${description}`);

      if (event.reminderDaysBefore >= 0) {
        const triggerHours = event.reminderDaysBefore * 24;
        lines.push('BEGIN:VALARM');
        lines.push('ACTION:DISPLAY');
        lines.push(`DESCRIPTION:Nhắc nhở: ${escapeIcsText(event.title)}`);
        lines.push(`TRIGGER:-PT${triggerHours === 0 ? 1 : triggerHours}H`);
        lines.push('END:VALARM');
      }
      lines.push('END:VEVENT');
    }
  }

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}
```

- [ ] **Step 6: Create `src/lib/events/storage.ts`**

```ts
import { LunarEvent } from './types';

const STORAGE_KEY = 'lich_van_nien_events_v1';

export function loadEvents(): LunarEvent[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveEvents(events: LunarEvent[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
}

export function parseImportedEventsJson(rawJson: string): LunarEvent[] {
  const data = JSON.parse(rawJson);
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
```

- [ ] **Step 7: Run tests to verify all pass**

Run: `npm test`
Expected: PASS (12 tests passing).

- [ ] **Step 8: Commit**

```powershell
git add src/lib/events/
git commit -m "feat(events): add lunar event resolver, ICS exporter, and storage"
```

---

### Task 5: Theme Hook & App Navigation Shell

**Files:**
- Create: `src/hooks/useTheme.ts`
- Create: `src/hooks/useEvents.ts`
- Create: `src/components/Header.tsx`
- Create: `src/components/BottomNav.tsx`

- [ ] **Step 1: Create `src/hooks/useTheme.ts`**

```ts
import { useEffect, useState } from 'react';

const THEME_KEY = 'lich_van_nien_theme';

export function useTheme() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  const toggleTheme = () => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));

  return { theme, toggleTheme };
}
```

- [ ] **Step 2: Create `src/hooks/useEvents.ts`**

```ts
import { useEffect, useMemo, useState } from 'react';
import { getDaysUntilNextOccurrence, resolveEventOccurrences } from '../lib/events/resolver';
import { loadEvents, saveEvents } from '../lib/events/storage';
import { EventOccurrence, LunarEvent } from '../lib/events/types';

export function useEvents() {
  const [events, setEvents] = useState<LunarEvent[]>(() => loadEvents());

  useEffect(() => {
    saveEvents(events);
  }, [events]);

  const addEvent = (input: Omit<LunarEvent, 'id' | 'createdAt'>) => {
    const newEvent: LunarEvent = {
      ...input,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    setEvents((prev) => [newEvent, ...prev]);
  };

  const updateEvent = (id: string, patch: Partial<Omit<LunarEvent, 'id' | 'createdAt'>>) => {
    setEvents((prev) => prev.map((ev) => (ev.id === id ? { ...ev, ...patch } : ev)));
  };

  const deleteEvent = (id: string) => {
    setEvents((prev) => prev.filter((ev) => ev.id !== id));
  };

  const importEvents = (incoming: LunarEvent[]) => {
    setEvents((prev) => {
      const existingIds = new Set(prev.map((e) => e.id));
      const merged = [...prev];
      for (const item of incoming) {
        if (!existingIds.has(item.id)) merged.push(item);
      }
      return merged;
    });
  };

  const upcomingOccurrences = useMemo(() => {
    const now = new Date();
    return events
      .map((ev) => getDaysUntilNextOccurrence(ev, now))
      .filter((x): x is EventOccurrence => x !== null)
      .sort((a, b) => a.daysUntil - b.daysUntil);
  }, [events]);

  const getOccurrencesBySolarMonth = (year: number, month: number) => {
    const map = new Map<string, EventOccurrence[]>();
    for (const ev of events) {
      const occs = resolveEventOccurrences(ev, year - 1, 3);
      for (const occ of occs) {
        if (occ.solarDate.year === year && occ.solarDate.month === month) {
          const list = map.get(occ.isoDate) ?? [];
          list.push(occ);
          map.set(occ.isoDate, list);
        }
      }
    }
    return map;
  };

  return {
    events,
    upcomingOccurrences,
    addEvent,
    updateEvent,
    deleteEvent,
    importEvents,
    getOccurrencesBySolarMonth,
  };
}
```

- [ ] **Step 3: Create `src/components/Header.tsx` & `src/components/BottomNav.tsx`**

`src/components/Header.tsx`:
```tsx
import { Calendar, ArrowLeftRight, Bell, Moon, Sun } from 'lucide-react';

export type AppTab = 'calendar' | 'converter' | 'events';

interface HeaderProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  eventCount: number;
}

const TABS: { id: AppTab; label: string; icon: typeof Calendar }[] = [
  { id: 'calendar', label: 'Lịch Vạn Niên', icon: Calendar },
  { id: 'converter', label: 'Đổi Ngày', icon: ArrowLeftRight },
  { id: 'events', label: 'Sự Kiện', icon: Bell },
];

export function Header({
  activeTab,
  onTabChange,
  theme,
  onToggleTheme,
  eventCount,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-card)]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--accent-bronze)]/50 bg-[var(--accent-vermilion)] text-[#faf6ef] font-serif-display text-lg font-bold shadow-sm">
            陰
          </div>
          <div>
            <h1 className="font-serif-display text-lg font-bold tracking-tight sm:text-xl">
              Lịch Vạn Niên
            </h1>
            <p className="hidden text-xs text-[var(--text-secondary)] sm:block">
              Chuẩn Âm lịch Việt Nam (UTC+7)
            </p>
          </div>
        </div>

        <nav className="hidden items-center gap-1 rounded-xl bg-[var(--bg-muted)] p-1 md:flex">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--bg-card)] text-[var(--accent-vermilion)] shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
                {tab.id === 'events' && eventCount > 0 && (
                  <span className="rounded-full bg-[var(--accent-vermilion)]/15 px-1.5 py-0.5 text-xs font-semibold text-[var(--accent-vermilion)]">
                    {eventCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <button
          onClick={onToggleTheme}
          aria-label="Đổi giao diện sáng/tối"
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-paper)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
        >
          {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
        </button>
      </div>
    </header>
  );
}
```

`src/components/BottomNav.tsx`:
```tsx
import { Calendar, ArrowLeftRight, Bell } from 'lucide-react';
import { AppTab } from './Header';

interface BottomNavProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  eventCount: number;
}

export function BottomNav({ activeTab, onTabChange, eventCount }: BottomNavProps) {
  const items: { id: AppTab; label: string; icon: typeof Calendar }[] = [
    { id: 'calendar', label: 'Lịch', icon: Calendar },
    { id: 'converter', label: 'Đổi ngày', icon: ArrowLeftRight },
    { id: 'events', label: 'Sự kiện', icon: Bell },
  ];

  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 flex border-t border-[var(--border-subtle)] bg-[var(--bg-card)]/95 backdrop-blur-md md:hidden">
      {items.map((item) => {
        const Icon = item.icon;
        const active = activeTab === item.id;
        return (
          <button
            key={item.id}
            onClick={() => onTabChange(item.id)}
            className={`relative flex flex-1 flex-col items-center gap-1 py-2.5 text-xs font-medium transition-colors ${
              active ? 'text-[var(--accent-vermilion)]' : 'text-[var(--text-secondary)]'
            }`}
          >
            <Icon className="h-5 w-5" />
            <span>{item.label}</span>
            {item.id === 'events' && eventCount > 0 && (
              <span className="absolute top-1.5 right-[28%] rounded-full bg-[var(--accent-vermilion)] px-1.5 text-[10px] font-bold text-white">
                {eventCount}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
}
```

- [ ] **Step 4: Commit**

```powershell
git add src/hooks/ src/components/Header.tsx src/components/BottomNav.tsx
git commit -m "feat(ui): add theme hook, events hook, and responsive navigation shell"
```

---

### Task 6: Calendar View — Month Grid & Day Detail Panel

**Files:**
- Create: `src/components/calendar/MonthCalendar.tsx`
- Create: `src/components/calendar/DayDetailPanel.tsx`
- Create: `src/components/calendar/CalendarView.tsx`

- [ ] **Step 1: Create `src/components/calendar/MonthCalendar.tsx`**

```tsx
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getDayDetails, toIsoDate } from '../../lib/lunar';
import { EventOccurrence } from '../../lib/events/types';

interface MonthCalendarProps {
  viewYear: number;
  viewMonth: number; // 1..12
  selectedDate: Date;
  onSelectDate: (d: Date) => void;
  onChangeMonth: (year: number, month: number) => void;
  onGoToday: () => void;
  eventsByIso: Map<string, EventOccurrence[]>;
}

const WEEKDAY_HEADERS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

export function MonthCalendar({
  viewYear,
  viewMonth,
  selectedDate,
  onSelectDate,
  onChangeMonth,
  onGoToday,
  eventsByIso,
}: MonthCalendarProps) {
  const firstOfMonth = new Date(viewYear, viewMonth - 1, 1);
  const daysInMonth = new Date(viewYear, viewMonth, 0).getDate();
  // Monday = 0 ... Sunday = 6
  const startOffset = (firstOfMonth.getDay() + 6) % 7;

  const cells: (Date | null)[] = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push(new Date(viewYear, viewMonth - 1, d));
  }
  while (cells.length % 7 !== 0) cells.push(null);

  const todayIso = toIsoDate(new Date());
  const selectedIso = toIsoDate(selectedDate);

  const handlePrev = () => {
    if (viewMonth === 1) onChangeMonth(viewYear - 1, 12);
    else onChangeMonth(viewYear, viewMonth - 1);
  };

  const handleNext = () => {
    if (viewMonth === 12) onChangeMonth(viewYear + 1, 1);
    else onChangeMonth(viewYear, viewMonth + 1);
  };

  return (
    <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 shadow-sm sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <select
            aria-label="Chọn tháng"
            value={viewMonth}
            onChange={(e) => onChangeMonth(viewYear, Number(e.target.value))}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-paper)] px-2.5 py-1.5 font-serif-display text-lg font-bold cursor-pointer"
          >
            {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
              <option key={m} value={m}>
                Tháng {m}
              </option>
            ))}
          </select>
          <input
            type="number"
            aria-label="Chọn năm"
            min={1900}
            max={2100}
            value={viewYear}
            onChange={(e) => {
              const y = Number(e.target.value);
              if (y >= 1900 && y <= 2100) onChangeMonth(y, viewMonth);
            }}
            className="w-24 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-paper)] px-2.5 py-1.5 font-serif-display text-lg font-bold"
          />
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={onGoToday}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-paper)] px-3 py-1.5 text-xs font-medium hover:border-[var(--accent-bronze)] transition-colors cursor-pointer"
          >
            Hôm nay
          </button>
          <button
            onClick={handlePrev}
            aria-label="Tháng trước"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] hover:bg-[var(--bg-muted)] cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            onClick={handleNext}
            aria-label="Tháng sau"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] hover:bg-[var(--bg-muted)] cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mb-2 grid grid-cols-7 text-center text-xs font-semibold text-[var(--text-secondary)]">
        {WEEKDAY_HEADERS.map((w, idx) => (
          <div key={w} className={`py-1.5 ${idx === 6 ? 'text-[var(--accent-vermilion)]' : ''}`}>
            {w}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
        {cells.map((cell, idx) => {
          if (!cell) {
            return <div key={`empty-${idx}`} className="h-14 sm:h-16" />;
          }
          const info = getDayDetails(cell);
          const iso = info.solar.iso;
          const isToday = iso === todayIso;
          const isSelected = iso === selectedIso;
          const isSunday = cell.getDay() === 0;
          const isSpecialLunar = info.lunar.day === 1 || info.lunar.day === 15;
          const dayEvents = eventsByIso.get(iso) ?? [];
          const hasHoliday = info.holidays.length > 0;

          return (
            <button
              key={iso}
              onClick={() => onSelectDate(cell)}
              className={`relative flex h-14 flex-col items-center justify-between rounded-xl border p-1.5 transition-all cursor-pointer sm:h-16 ${
                isSelected
                  ? 'border-[var(--accent-vermilion)] bg-[var(--accent-vermilion)]/10 ring-1 ring-[var(--accent-vermilion)]'
                  : isToday
                  ? 'border-[var(--accent-bronze)] bg-[var(--bg-muted)]/70'
                  : 'border-transparent hover:border-[var(--border-subtle)] hover:bg-[var(--bg-paper)]'
              }`}
            >
              <div className="flex w-full items-start justify-between">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    info.quality.isHoangDao ? 'bg-[var(--good-day)]' : 'bg-transparent'
                  }`}
                  title={info.quality.isHoangDao ? 'Ngày Hoàng Đạo' : 'Ngày Hắc Đạo'}
                />
                {(dayEvents.length > 0 || hasHoliday) && (
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-vermilion)]" />
                )}
              </div>

              <span
                className={`text-sm font-semibold leading-none sm:text-base ${
                  isSunday || hasHoliday
                    ? 'text-[var(--accent-vermilion)]'
                    : 'text-[var(--text-primary)]'
                }`}
              >
                {info.solar.day}
              </span>

              <span
                className={`text-[10px] leading-none ${
                  isSpecialLunar
                    ? 'font-semibold text-[var(--accent-vermilion)]'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                {info.lunar.day === 1
                  ? `${info.lunar.day}/${info.lunar.month}${info.lunar.isLeap ? 'N' : ''}`
                  : info.lunar.day}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-[var(--border-subtle)] pt-3 text-xs text-[var(--text-secondary)]">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[var(--good-day)]" /> Ngày Hoàng Đạo
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[var(--accent-vermilion)]" /> Ngày Lễ / Sự kiện
        </span>
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Create `src/components/calendar/DayDetailPanel.tsx`**

```tsx
import { Clock, Compass, Plus, Sparkles, Users } from 'lucide-react';
import { DayDetails } from '../../lib/lunar';
import { EventOccurrence } from '../../lib/events/types';

interface DayDetailPanelProps {
  details: DayDetails;
  events: EventOccurrence[];
  onAddEventForDate: () => void;
}

export function DayDetailPanel({
  details,
  events,
  onAddEventForDate,
}: DayDetailPanelProps) {
  const { solar, lunar, canChi, quality, hours, solarTerm, directions, conflictingAges, holidays } =
    details;

  return (
    <aside className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 shadow-sm">
      {/* Header Solar + Lunar */}
      <div className="flex items-start justify-between border-b border-[var(--border-subtle)] pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-bronze)]">
            {solar.weekday} · Tháng {solar.month}/{solar.year}
          </p>
          <div className="mt-1 flex items-baseline gap-3">
            <span className="font-serif-display text-5xl font-bold text-[var(--accent-vermilion)]">
              {solar.day}
            </span>
            <div>
              <p className="text-base font-semibold">
                Âm lịch: {lunar.day}/{lunar.month}
                {lunar.isLeap ? ' (Nhuận)' : ''}
              </p>
              <p className="text-xs text-[var(--text-secondary)]">
                Năm {canChi.year} · Tháng {canChi.month} · Ngày {canChi.day}
              </p>
            </div>
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
            quality.isHoangDao
              ? 'bg-[var(--good-day)]/15 text-[var(--good-day)]'
              : 'bg-[var(--bad-day)]/15 text-[var(--bad-day)]'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" />
          {quality.isHoangDao ? 'Hoàng Đạo' : 'Hắc Đạo'}
        </span>
      </div>

      {/* Holidays & Events */}
      {(holidays.length > 0 || events.length > 0) && (
        <div className="space-y-2">
          {holidays.map((h) => (
            <div
              key={h.name}
              className="rounded-xl border border-[var(--accent-vermilion)]/30 bg-[var(--accent-vermilion)]/10 px-3 py-2 text-xs font-medium text-[var(--accent-vermilion)]"
            >
              🎉 {h.name}
            </div>
          ))}
          {events.map((occ) => (
            <div
              key={occ.event.id}
              className="rounded-xl border border-[var(--accent-bronze)]/40 bg-[var(--bg-muted)] px-3 py-2 text-xs"
            >
              <p className="font-semibold text-[var(--text-primary)]">📌 {occ.event.title}</p>
              {occ.adjustedFromDay30 && (
                <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                  Tháng thiếu 29 ngày — tự động nhắc vào ngày 29 Âm lịch.
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Quick Add Event */}
      <button
        onClick={onAddEventForDate}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--accent-bronze)] py-2 text-xs font-semibold text-[var(--accent-vermilion)] hover:bg-[var(--bg-muted)] transition-colors cursor-pointer"
      >
        <Plus className="h-4 w-4" />
        Thêm sự kiện Âm lịch cho ngày {lunar.day}/{lunar.month}
      </button>

      {/* Astrological Meta */}
      <div className="grid grid-cols-1 gap-3 rounded-xl bg-[var(--bg-paper)] p-3.5 text-xs sm:grid-cols-2">
        <div>
          <p className="text-[var(--text-secondary)]">Tiết khí</p>
          <p className="mt-0.5 font-semibold">{solarTerm}</p>
        </div>
        <div>
          <p className="text-[var(--text-secondary)]">Sao ngày</p>
          <p className="mt-0.5 font-semibold">{quality.starName}</p>
        </div>
        <div className="flex items-start gap-1.5">
          <Compass className="mt-0.5 h-3.5 w-3.5 text-[var(--accent-bronze)]" />
          <div>
            <p className="text-[var(--text-secondary)]">Hướng xuất hành</p>
            <p className="mt-0.5 font-medium">
              Hỷ Thần: <strong>{directions.hyThan}</strong> · Tài Thần:{' '}
              <strong>{directions.taiThan}</strong>
            </p>
          </div>
        </div>
        <div className="flex items-start gap-1.5">
          <Users className="mt-0.5 h-3.5 w-3.5 text-[var(--accent-bronze)]" />
          <div>
            <p className="text-[var(--text-secondary)]">Tuổi xung</p>
            <p className="mt-0.5 font-medium">{conflictingAges.join(', ')}</p>
          </div>
        </div>
      </div>

      {/* 12 Hours */}
      <div>
        <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)]">
          <Clock className="h-3.5 w-3.5 text-[var(--accent-bronze)]" />
          <span>Giờ Hoàng Đạo trong ngày</span>
        </div>
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
          {hours
            .filter((h) => h.isHoangDao)
            .map((h) => (
              <div
                key={h.chi}
                className="rounded-lg border border-[var(--good-day)]/25 bg-[var(--good-day)]/10 px-2.5 py-1.5 text-xs"
              >
                <span className="font-semibold text-[var(--good-day)]">Giờ {h.chi}</span>
                <p className="text-[11px] text-[var(--text-secondary)]">{h.range}</p>
              </div>
            ))}
        </div>
      </div>
    </aside>
  );
}
```

- [ ] **Step 3: Create `src/components/calendar/CalendarView.tsx`**

```tsx
import { useMemo } from 'react';
import { getDayDetails, toIsoDate } from '../../lib/lunar';
import { EventOccurrence } from '../../lib/events/types';
import { MonthCalendar } from './MonthCalendar';
import { DayDetailPanel } from './DayDetailPanel';

interface CalendarViewProps {
  selectedDate: Date;
  viewYear: number;
  viewMonth: number;
  onSelectDate: (d: Date) => void;
  onChangeMonth: (year: number, month: number) => void;
  onGoToday: () => void;
  eventsByIso: Map<string, EventOccurrence[]>;
  onAddEventForDate: (date: Date) => void;
}

export function CalendarView({
  selectedDate,
  viewYear,
  viewMonth,
  onSelectDate,
  onChangeMonth,
  onGoToday,
  eventsByIso,
  onAddEventForDate,
}: CalendarViewProps) {
  const details = useMemo(() => getDayDetails(selectedDate), [selectedDate]);
  const selectedEvents = eventsByIso.get(toIsoDate(selectedDate)) ?? [];

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <MonthCalendar
          viewYear={viewYear}
          viewMonth={viewMonth}
          selectedDate={selectedDate}
          onSelectDate={onSelectDate}
          onChangeMonth={onChangeMonth}
          onGoToday={onGoToday}
          eventsByIso={eventsByIso}
        />
      </div>
      <div className="lg:col-span-5">
        <DayDetailPanel
          details={details}
          events={selectedEvents}
          onAddEventForDate={() => onAddEventForDate(selectedDate)}
        />
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Commit**

```powershell
git add src/components/calendar/
git commit -m "feat(calendar): add month calendar grid and day detail panel"
```

---

### Task 7: Date Converter View (Đổi ngày Âm ↔ Dương)

**Files:**
- Create: `src/components/converter/DateConverterView.tsx`

- [ ] **Step 1: Create `src/components/converter/DateConverterView.tsx`**

```tsx
import { useMemo, useState } from 'react';
import { ArrowRightLeft, CalendarCheck } from 'lucide-react';
import {
  convertLunar2Solar,
  convertSolar2Lunar,
  getDayDetails,
  getLeapMonthOfYear,
  jdFromDate,
} from '../../lib/lunar';

interface DateConverterViewProps {
  onJumpToDate: (date: Date) => void;
}

export function DateConverterView({ onJumpToDate }: DateConverterViewProps) {
  const today = new Date();
  const [mode, setMode] = useState<'solar2lunar' | 'lunar2solar'>('solar2lunar');

  const [sDay, setSDay] = useState(today.getDate());
  const [sMonth, setSMonth] = useState(today.getMonth() + 1);
  const [sYear, setSYear] = useState(today.getFullYear());

  const initLunar = convertSolar2Lunar(today.getDate(), today.getMonth() + 1, today.getFullYear());
  const [lDay, setLDay] = useState(initLunar.day);
  const [lMonth, setLMonth] = useState(initLunar.month);
  const [lYear, setLYear] = useState(initLunar.year);
  const [lLeap, setLLeap] = useState(initLunar.isLeap);

  // Date diff tool
  const [diffA, setDiffA] = useState(
    `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(
      today.getDate()
    ).padStart(2, '0')}`
  );
  const [diffB, setDiffB] = useState(`${today.getFullYear() + 1}-01-01`);

  const leapMonthInYear = useMemo(() => getLeapMonthOfYear(lYear), [lYear]);

  const resultDate = useMemo(() => {
    if (mode === 'solar2lunar') {
      const d = new Date(sYear, sMonth - 1, sDay);
      return Number.isNaN(d.getTime()) ? null : d;
    }
    const solar = convertLunar2Solar(lDay, lMonth, lYear, lLeap && leapMonthInYear === lMonth);
    if (solar.year === 0) return null;
    return new Date(solar.year, solar.month - 1, solar.day);
  }, [mode, sDay, sMonth, sYear, lDay, lMonth, lYear, lLeap, leapMonthInYear]);

  const details = useMemo(() => (resultDate ? getDayDetails(resultDate) : null), [resultDate]);

  const diffDays = useMemo(() => {
    const [ay, am, ad] = diffA.split('-').map(Number);
    const [by, bm, bd] = diffB.split('-').map(Number);
    if (!ay || !am || !ad || !by || !bm || !bd) return null;
    return jdFromDate(bd, bm, by) - jdFromDate(ad, am, ay);
  }, [diffA, diffB]);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif-display text-2xl font-bold">Chuyển Đổi Âm ↔ Dương Lịch</h2>
          <div className="flex rounded-xl bg-[var(--bg-muted)] p-1 text-xs font-semibold">
            <button
              onClick={() => setMode('solar2lunar')}
              className={`rounded-lg px-3 py-1.5 cursor-pointer ${
                mode === 'solar2lunar'
                  ? 'bg-[var(--bg-card)] text-[var(--accent-vermilion)] shadow-sm'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              Dương → Âm
            </button>
            <button
              onClick={() => setMode('lunar2solar')}
              className={`rounded-lg px-3 py-1.5 cursor-pointer ${
                mode === 'lunar2solar'
                  ? 'bg-[var(--bg-card)] text-[var(--accent-vermilion)] shadow-sm'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              Âm → Dương
            </button>
          </div>
        </div>

        {mode === 'solar2lunar' ? (
          <div className="grid grid-cols-3 gap-3">
            <label className="text-xs font-medium text-[var(--text-secondary)]">
              Ngày Dương
              <input
                type="number"
                min={1}
                max={31}
                value={sDay}
                onChange={(e) => setSDay(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-paper)] px-3 py-2 text-sm text-[var(--text-primary)]"
              />
            </label>
            <label className="text-xs font-medium text-[var(--text-secondary)]">
              Tháng Dương
              <input
                type="number"
                min={1}
                max={12}
                value={sMonth}
                onChange={(e) => setSMonth(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-paper)] px-3 py-2 text-sm text-[var(--text-primary)]"
              />
            </label>
            <label className="text-xs font-medium text-[var(--text-secondary)]">
              Năm Dương
              <input
                type="number"
                min={1900}
                max={2100}
                value={sYear}
                onChange={(e) => setSYear(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-paper)] px-3 py-2 text-sm text-[var(--text-primary)]"
              />
            </label>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-3">
              <label className="text-xs font-medium text-[var(--text-secondary)]">
                Ngày Âm
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={lDay}
                  onChange={(e) => setLDay(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-paper)] px-3 py-2 text-sm text-[var(--text-primary)]"
                />
              </label>
              <label className="text-xs font-medium text-[var(--text-secondary)]">
                Tháng Âm
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={lMonth}
                  onChange={(e) => setLMonth(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-paper)] px-3 py-2 text-sm text-[var(--text-primary)]"
                />
              </label>
              <label className="text-xs font-medium text-[var(--text-secondary)]">
                Năm Âm
                <input
                  type="number"
                  min={1900}
                  max={2100}
                  value={lYear}
                  onChange={(e) => setLYear(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-paper)] px-3 py-2 text-sm text-[var(--text-primary)]"
                />
              </label>
            </div>
            {leapMonthInYear === lMonth && (
              <label className="flex items-center gap-2 text-xs font-medium text-[var(--accent-vermilion)]">
                <input
                  type="checkbox"
                  checked={lLeap}
                  onChange={(e) => setLLeap(e.target.checked)}
                />
                Tháng {lMonth} Nhuận (năm {lYear} có tháng {leapMonthInYear} nhuận)
              </label>
            )}
          </div>
        )}

        {details && resultDate && (
          <div className="mt-5 rounded-xl border border-[var(--accent-bronze)]/40 bg-[var(--bg-paper)] p-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs text-[var(--text-secondary)]">Kết quả quy đổi</p>
                <p className="mt-1 font-serif-display text-xl font-bold text-[var(--accent-vermilion)]">
                  Dương: {details.solar.weekday}, {details.solar.day}/{details.solar.month}/
                  {details.solar.year}
                </p>
                <p className="mt-0.5 text-sm font-medium">
                  Âm lịch: {details.lunar.day}/{details.lunar.month}
                  {details.lunar.isLeap ? ' (Nhuận)' : ''} năm {details.canChi.year}
                </p>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  Ngày {details.canChi.day} · Tháng {details.canChi.month} ·{' '}
                  {details.quality.isHoangDao ? 'Hoàng Đạo' : 'Hắc Đạo'}
                </p>
              </div>
              <button
                onClick={() => onJumpToDate(resultDate)}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-vermilion)] px-4 py-2 text-xs font-semibold text-white hover:opacity-90 cursor-pointer"
              >
                <CalendarCheck className="h-4 w-4" />
                Xem trên Lịch
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Date difference calculator */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 shadow-sm sm:p-6">
        <div className="mb-4 flex items-center gap-2">
          <ArrowRightLeft className="h-4 w-4 text-[var(--accent-bronze)]" />
          <h3 className="font-serif-display text-lg font-bold">Tính khoảng cách giữa 2 ngày</h3>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="text-xs font-medium text-[var(--text-secondary)]">
            Từ ngày
            <input
              type="date"
              value={diffA}
              onChange={(e) => setDiffA(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-paper)] px-3 py-2 text-sm text-[var(--text-primary)]"
            />
          </label>
          <label className="text-xs font-medium text-[var(--text-secondary)]">
            Đến ngày
            <input
              type="date"
              value={diffB}
              onChange={(e) => setDiffB(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-paper)] px-3 py-2 text-sm text-[var(--text-primary)]"
            />
          </label>
        </div>
        {diffDays !== null && (
          <p className="mt-3 text-sm font-semibold text-[var(--accent-vermilion)]">
            Khoảng cách: {Math.abs(diffDays)} ngày{' '}
            {diffDays > 0 ? '(tương lai)' : diffDays < 0 ? '(đã qua)' : '(cùng ngày)'}
          </p>
        )}
      </section>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```powershell
git add src/components/converter/
git commit -m "feat(converter): add two-way solar-lunar converter and date difference tool"
```

---

### Task 8: My Events View & Event Form Modal

**Files:**
- Create: `src/components/events/EventFormModal.tsx`
- Create: `src/components/events/EventsView.tsx`

- [ ] **Step 1: Create `src/components/events/EventFormModal.tsx`**

```tsx
import { FormEvent, useState } from 'react';
import { X } from 'lucide-react';
import { EventCategory, LunarEvent } from '../../lib/events/types';

interface EventFormModalProps {
  initial?: Partial<LunarEvent>;
  onClose: () => void;
  onSave: (data: Omit<LunarEvent, 'id' | 'createdAt'>) => void;
}

const CATEGORIES: { value: EventCategory; label: string }[] = [
  { value: 'gio', label: 'Ngày Giỗ' },
  { value: 'sinh-nhat', label: 'Sinh Nhật' },
  { value: 'cong-viec', label: 'Công Việc' },
  { value: 'khac', label: 'Khác' },
];

export function EventFormModal({ initial, onClose, onSave }: EventFormModalProps) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [category, setCategory] = useState<EventCategory>(initial?.category ?? 'gio');
  const [calendarType, setCalendarType] = useState<'lunar' | 'solar'>(
    initial?.calendarType ?? 'lunar'
  );
  const [day, setDay] = useState(initial?.day ?? 1);
  const [month, setMonth] = useState(initial?.month ?? 1);
  const [isLeapMonth, setIsLeapMonth] = useState(initial?.isLeapMonth ?? false);
  const [reminderDaysBefore, setReminderDaysBefore] = useState(
    initial?.reminderDaysBefore ?? 1
  );
  const [note, setNote] = useState(initial?.note ?? '');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSave({
      title: title.trim(),
      category,
      calendarType,
      day,
      month,
      isLeapMonth: calendarType === 'lunar' ? isLeapMonth : false,
      reminderDaysBefore,
      note: note.trim() || undefined,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-serif-display text-xl font-bold">
            {initial?.id ? 'Sửa Sự Kiện' : 'Thêm Sự Kiện Lặp Hàng Năm'}
          </h3>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5 text-sm">
          <label className="block">
            <span className="text-xs font-medium text-[var(--text-secondary)]">Tên sự kiện</span>
            <input
              required
              placeholder="Ví dụ: Giỗ Ông Nội, Sinh nhật Mẹ..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-paper)] px-3 py-2"
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs font-medium text-[var(--text-secondary)]">Phân loại</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as EventCategory)}
                className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-paper)] px-3 py-2"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-xs font-medium text-[var(--text-secondary)]">Loại lịch</span>
              <select
                value={calendarType}
                onChange={(e) => setCalendarType(e.target.value as 'lunar' | 'solar')}
                className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-paper)] px-3 py-2"
              >
                <option value="lunar">Âm lịch</option>
                <option value="solar">Dương lịch</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs font-medium text-[var(--text-secondary)]">Ngày</span>
              <input
                type="number"
                min={1}
                max={calendarType === 'lunar' ? 30 : 31}
                value={day}
                onChange={(e) => setDay(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-paper)] px-3 py-2"
              />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-[var(--text-secondary)]">Tháng</span>
              <input
                type="number"
                min={1}
                max={12}
                value={month}
                onChange={(e) => setMonth(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-paper)] px-3 py-2"
              />
            </label>
          </div>

          {calendarType === 'lunar' && (
            <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <input
                type="checkbox"
                checked={isLeapMonth}
                onChange={(e) => setIsLeapMonth(e.target.checked)}
              />
              Ưu tiên tháng Nhuận (nếu năm đó có tháng nhuận)
            </label>
          )}

          <label className="block">
            <span className="text-xs font-medium text-[var(--text-secondary)]">
              Nhắc trước (khi xuất file .ics)
            </span>
            <select
              value={reminderDaysBefore}
              onChange={(e) => setReminderDaysBefore(Number(e.target.value))}
              className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-paper)] px-3 py-2"
            >
              <option value={0}>Đúng ngày</option>
              <option value={1}>Trước 1 ngày</option>
              <option value={3}>Trước 3 ngày</option>
              <option value={7}>Trước 7 ngày</option>
            </select>
          </label>

          <label className="block">
            <span className="text-xs font-medium text-[var(--text-secondary)]">Ghi chú</span>
            <textarea
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Ghi chú thêm..."
              className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-paper)] px-3 py-2"
            />
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[var(--border-subtle)] px-4 py-2 text-xs font-semibold cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[var(--accent-vermilion)] px-4 py-2 text-xs font-semibold text-white hover:opacity-90 cursor-pointer"
            >
              Lưu Sự Kiện
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Create `src/components/events/EventsView.tsx`**

```tsx
import { ChangeEvent, useRef, useState } from 'react';
import { CalendarPlus, Download, Pencil, Plus, Trash2, Upload } from 'lucide-react';
import { generateICS } from '../../lib/events/ics';
import { parseImportedEventsJson } from '../../lib/events/storage';
import { EventOccurrence, LunarEvent } from '../../lib/events/types';

interface EventsViewProps {
  events: LunarEvent[];
  upcomingOccurrences: EventOccurrence[];
  onOpenNewModal: () => void;
  onEditEvent: (event: LunarEvent) => void;
  onDeleteEvent: (id: string) => void;
  onImportEvents: (events: LunarEvent[]) => void;
  onJumpToDate: (date: Date) => void;
}

function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function EventsView({
  events,
  upcomingOccurrences,
  onOpenNewModal,
  onEditEvent,
  onDeleteEvent,
  onImportEvents,
  onJumpToDate,
}: EventsViewProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<'all' | LunarEvent['category']>('all');

  const CATEGORY_LABELS: Record<LunarEvent['category'], string> = {
    gio: 'Ngày Giỗ',
    'sinh-nhat': 'Sinh Nhật',
    'cong-viec': 'Công Việc',
    khac: 'Khác',
  };

  const filteredOccurrences =
    categoryFilter === 'all'
      ? upcomingOccurrences
      : upcomingOccurrences.filter((o) => o.event.category === categoryFilter);

  const handleExportIcs = () => {
    const ics = generateICS(events, new Date().getFullYear(), 5);
    downloadFile(ics, 'su-kien-am-lich-5-nam.ics', 'text/calendar;charset=utf-8');
    setStatusMsg('Đã xuất file .ics (quy đổi sẵn 5 năm tới) để nhập vào Google/Apple Calendar.');
  };

  const handleExportJson = () => {
    downloadFile(
      JSON.stringify(events, null, 2),
      'lich-van-nien-backup.json',
      'application/json'
    );
    setStatusMsg('Đã sao lưu danh sách sự kiện ra file JSON.');
  };

  const handleImportJson = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseImportedEventsJson(text);
      onImportEvents(parsed);
      setStatusMsg(`Đã khôi phục ${parsed.length} sự kiện từ JSON.`);
    } catch {
      setStatusMsg('File JSON không hợp lệ.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif-display text-2xl font-bold">Sự Kiện Âm Lịch Của Tôi</h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Lưu trữ cục bộ trên trình duyệt · Xuất .ics để nhận nhắc nhở trên điện thoại
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onOpenNewModal}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-vermilion)] px-3.5 py-2 text-xs font-semibold text-white hover:opacity-90 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Thêm sự kiện
          </button>
          <button
            onClick={handleExportIcs}
            disabled={events.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs font-semibold disabled:opacity-40 cursor-pointer"
          >
            <CalendarPlus className="h-4 w-4 text-[var(--accent-bronze)]" />
            Xuất .ICS (5 năm)
          </button>
          <button
            onClick={handleExportJson}
            disabled={events.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs font-semibold disabled:opacity-40 cursor-pointer"
          >
            <Download className="h-4 w-4" />
            JSON
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs font-semibold cursor-pointer"
          >
            <Upload className="h-4 w-4" />
            Khôi phục
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportJson}
            className="hidden"
          />
        </div>
      </div>

      {statusMsg && (
        <div className="rounded-xl border border-[var(--accent-bronze)]/40 bg-[var(--bg-muted)] px-4 py-2.5 text-xs font-medium">
          {statusMsg}
        </div>
      )}

      {events.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {(['all', 'gio', 'sinh-nhat', 'cong-viec', 'khac'] as const).map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-[var(--accent-vermilion)] text-white'
                  : 'border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {cat === 'all' ? 'Tất cả' : CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>
      )}

      {filteredOccurrences.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-card)] p-10 text-center">
          <p className="font-serif-display text-lg font-semibold">Chưa có sự kiện nào</p>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Thêm ngày giỗ, sinh nhật Âm lịch hoặc ngày kỷ niệm để theo dõi đếm ngược hàng năm.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredOccurrences.map((occ) => {
            const { event, solarDate, daysUntil, adjustedFromDay30 } = occ;
            const countdownLabel =
              daysUntil === 0
                ? 'Hôm nay'
                : daysUntil === 1
                ? 'Ngày mai'
                : `Còn ${daysUntil} ngày`;

            return (
              <div
                key={event.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 shadow-xs"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-[var(--accent-vermilion)]/15 px-2.5 py-0.5 text-xs font-bold text-[var(--accent-vermilion)]">
                      {countdownLabel}
                    </span>
                    <span className="rounded-full bg-[var(--bg-muted)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
                      {CATEGORY_LABELS[event.category]}
                    </span>
                    <h3 className="font-semibold text-[var(--text-primary)]">{event.title}</h3>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {event.calendarType === 'lunar'
                      ? `Âm lịch: ${event.day}/${event.month}${event.isLeapMonth ? ' Nhuận' : ''}`
                      : `Dương lịch: ${event.day}/${event.month}`}{' '}
                    → Lần tới:{' '}
                    <button
                      onClick={() =>
                        onJumpToDate(
                          new Date(solarDate.year, solarDate.month - 1, solarDate.day)
                        )
                      }
                      className="font-semibold text-[var(--accent-vermilion)] underline cursor-pointer"
                    >
                      {solarDate.day}/{solarDate.month}/{solarDate.year}
                    </button>
                    {adjustedFromDay30 && ' (Tháng thiếu, nhắc ngày 29)'}
                  </p>
                  {event.note && (
                    <p className="text-xs italic text-[var(--text-secondary)]">{event.note}</p>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => onEditEvent(event)}
                    aria-label="Sửa sự kiện"
                    className="rounded-lg border border-[var(--border-subtle)] p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => onDeleteEvent(event.id)}
                    aria-label="Xóa sự kiện"
                    className="rounded-lg border border-[var(--border-subtle)] p-2 text-[var(--text-secondary)] hover:text-[var(--accent-vermilion)] cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 3: Commit**

```powershell
git add src/components/events/
git commit -m "feat(events): add events management view, modal, ICS and JSON export"
```

---

### Task 9: App Integration & Final Verification

**Files:**
- Modify: `src/App.tsx`

- [ ] **Step 1: Implement `src/App.tsx` connecting all 3 spaces and Event Modal**

```tsx
import { useMemo, useState } from 'react';
import { AppTab, Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { CalendarView } from './components/calendar/CalendarView';
import { DateConverterView } from './components/converter/DateConverterView';
import { EventsView } from './components/events/EventsView';
import { EventFormModal } from './components/events/EventFormModal';
import { useTheme } from './hooks/useTheme';
import { useEvents } from './hooks/useEvents';
import { convertSolar2Lunar } from './lib/lunar';
import { LunarEvent } from './lib/events/types';

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const {
    events,
    upcomingOccurrences,
    addEvent,
    updateEvent,
    deleteEvent,
    importEvents,
    getOccurrencesBySolarMonth,
  } = useEvents();

  const [activeTab, setActiveTab] = useState<AppTab>('calendar');
  const [selectedDate, setSelectedDate] = useState<Date>(() => new Date());
  const [viewYear, setViewYear] = useState<number>(() => new Date().getFullYear());
  const [viewMonth, setViewMonth] = useState<number>(() => new Date().getMonth() + 1);

  const [modalInitial, setModalInitial] = useState<Partial<LunarEvent> | null>(null);

  const eventsByIso = useMemo(
    () => getOccurrencesBySolarMonth(viewYear, viewMonth),
    [getOccurrencesBySolarMonth, viewYear, viewMonth]
  );

  const handleJumpToDate = (date: Date) => {
    setSelectedDate(date);
    setViewYear(date.getFullYear());
    setViewMonth(date.getMonth() + 1);
    setActiveTab('calendar');
  };

  const handleGoToday = () => {
    handleJumpToDate(new Date());
  };

  const handleOpenAddEventForDate = (date: Date) => {
    const lunar = convertSolar2Lunar(date.getDate(), date.getMonth() + 1, date.getFullYear());
    setModalInitial({
      calendarType: 'lunar',
      day: lunar.day,
      month: lunar.month,
      isLeapMonth: lunar.isLeap,
      category: 'gio',
      reminderDaysBefore: 1,
    });
  };

  return (
    <div className="min-h-screen pb-20 md:pb-8">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        theme={theme}
        onToggleTheme={toggleTheme}
        eventCount={events.length}
      />

      <main className="mx-auto max-w-6xl px-4 py-6">
        {activeTab === 'calendar' && (
          <CalendarView
            selectedDate={selectedDate}
            viewYear={viewYear}
            viewMonth={viewMonth}
            onSelectDate={setSelectedDate}
            onChangeMonth={(y, m) => {
              setViewYear(y);
              setViewMonth(m);
            }}
            onGoToday={handleGoToday}
            eventsByIso={eventsByIso}
            onAddEventForDate={handleOpenAddEventForDate}
          />
        )}

        {activeTab === 'converter' && <DateConverterView onJumpToDate={handleJumpToDate} />}

        {activeTab === 'events' && (
          <EventsView
            events={events}
            upcomingOccurrences={upcomingOccurrences}
            onOpenNewModal={() => setModalInitial({})}
            onEditEvent={(ev) => setModalInitial(ev)}
            onDeleteEvent={deleteEvent}
            onImportEvents={importEvents}
            onJumpToDate={handleJumpToDate}
          />
        )}
      </main>

      <BottomNav
        activeTab={activeTab}
        onTabChange={setActiveTab}
        eventCount={events.length}
      />

      {modalInitial !== null && (
        <EventFormModal
          initial={modalInitial}
          onClose={() => setModalInitial(null)}
          onSave={(data) => {
            if (modalInitial.id) {
              updateEvent(modalInitial.id, data);
            } else {
              addEvent(data);
            }
            setModalInitial(null);
          }}
        />
      )}
    </div>
  );
}
```

- [ ] **Step 2: Run full test suite & production build**

Run:
```powershell
npm test
npm run build
```
Expected: All Vitest tests PASS and `vite build` succeeds with PWA manifest & service worker generated in `dist/`.

- [ ] **Step 3: Commit**

```powershell
git add src/App.tsx
git commit -m "feat(app): integrate calendar, converter, and events spaces"
```
