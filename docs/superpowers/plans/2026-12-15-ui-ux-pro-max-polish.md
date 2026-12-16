# UI/UX Pro Max Polish Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Elevate the Perpetual Calendar UI from functional MVP to a refined "Modern Heritage" (Tân Cổ Điển Việt Nam) experience, resolving all UI/UX Pro Max audit findings (touch targets, typography scale, SVG-only icons, dark mode depth, and calendar sheet hierarchy).

**Architecture:** Purely presentational and CSS token refactor across `src/index.css` and `src/components/**`. Zero changes to `src/lib/**` business logic or `src/hooks/**` state contracts; all existing Vitest unit tests remain valid.

**Tech Stack:** React 19, TypeScript, Tailwind CSS v4, Lucide React SVG icons, Playwright (visual verification).

---

### Task 1: Design Tokens, Focus Rings, Motion & `.gitignore`

**Files:**
- Modify: `.gitignore`
- Modify: `src/index.css`

- [ ] **Step 1: Add `.playwright-mcp` to `.gitignore`**

```gitignore
node_modules
dist
.DS_Store
*.local
.playwright-mcp
```

- [ ] **Step 2: Upgrade `src/index.css` with refined Light/Dark tokens, `focus-visible`, and `tabular-nums`**

```css
@import "tailwindcss";

@custom-variant dark (&:where(.dark, .dark *));

@layer base {
  :root {
    --bg-paper: #f8f3ea;
    --bg-card: #fffdf8;
    --bg-muted: #efe6d8;
    --text-primary: #241b17;
    --text-secondary: #68584e;
    --border-subtle: #e3d5c3;
    --accent-vermilion: #9e2a2b;
    --accent-bronze: #b07d3c;
    --good-day: #266449;
    --bad-day: #855226;
  }

  .dark {
    --bg-paper: #14100e;
    --bg-card: #1e1815;
    --bg-muted: #2a211d;
    --text-primary: #f5ede2;
    --text-secondary: #b8a89a;
    --border-subtle: #3a2f29;
    --accent-vermilion: #e05656;
    --accent-bronze: #dba974;
    --good-day: #58c090;
    --bad-day: #d1915a;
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

  button:focus-visible,
  a:focus-visible,
  input:focus-visible,
  select:focus-visible,
  textarea:focus-visible {
    outline: 2px solid var(--accent-vermilion);
    outline-offset: 2px;
  }

  @media (prefers-reduced-motion: reduce) {
    *,
    *::before,
    *::after {
      animation-duration: 0.01ms !important;
      transition-duration: 0.01ms !important;
    }
  }
}
```

- [ ] **Step 3: Commit**

```powershell
git add .gitignore src/index.css
git commit -m "style: refine heritage color tokens, focus rings, and reduced-motion support"
```

---

### Task 2: Header & BottomNav Polish (Vietnamese Seal & 44px Touch Targets)

**Files:**
- Modify: `src/components/Header.tsx`
- Modify: `src/components/BottomNav.tsx`

- [ ] **Step 1: Update `src/components/Header.tsx`**

Replace the `陰` seal with a refined Vietnamese SVG emblem (`CalendarDays` or custom lotus/sun SVG) and upgrade the theme toggle button to `h-11 w-11` (`44×44px`).

```tsx
import { Calendar, ArrowLeftRight, Bell, Moon, Sun, Compass } from 'lucide-react';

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
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--accent-bronze)]/50 bg-[var(--accent-vermilion)] text-[#faf6ef] shadow-sm">
            <Compass className="h-5 w-5" />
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
                className={`flex min-h-[40px] items-center gap-2 rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors duration-150 cursor-pointer ${
                  active
                    ? 'bg-[var(--bg-card)] text-[var(--accent-vermilion)] shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
                {tab.id === 'events' && eventCount > 0 && (
                  <span className="tabular-nums rounded-full bg-[var(--accent-vermilion)]/15 px-1.5 py-0.5 text-xs font-semibold text-[var(--accent-vermilion)]">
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
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-paper)] text-[var(--text-secondary)] hover:border-[var(--accent-bronze)] hover:text-[var(--text-primary)] transition-colors duration-150 cursor-pointer"
        >
          {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
        </button>
      </div>
    </header>
  );
}
```

- [ ] **Step 2: Update `src/components/BottomNav.tsx` with `tabular-nums` and `min-h-[56px]`**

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
    <nav className="fixed inset-x-0 bottom-0 z-30 flex border-t border-[var(--border-subtle)] bg-[var(--bg-card)]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden">
      {items.map((item) => {
        const Icon = item.icon;
        const active = activeTab === item.id;
        return (
          <button
            key={item.id}
            onClick={() => onTabChange(item.id)}
            className={`relative flex min-h-[56px] flex-1 flex-col items-center justify-center gap-1 py-2 text-xs font-medium transition-colors duration-150 ${
              active ? 'text-[var(--accent-vermilion)]' : 'text-[var(--text-secondary)]'
            }`}
          >
            <Icon className="h-5 w-5" />
            <span>{item.label}</span>
            {item.id === 'events' && eventCount > 0 && (
              <span className="tabular-nums absolute top-1.5 right-[26%] rounded-full bg-[var(--accent-vermilion)] px-1.5 text-[10px] font-bold text-white">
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

- [ ] **Step 3: Commit**

```powershell
git add src/components/Header.tsx src/components/BottomNav.tsx
git commit -m "style(nav): upgrade header emblem and 44px touch targets"
```

---

### Task 3: MonthCalendar Overhaul (Editorial Header, 44px Controls, Richer Cells)

**Files:**
- Modify: `src/components/calendar/MonthCalendar.tsx`

- [ ] **Step 1: Refactor `src/components/calendar/MonthCalendar.tsx`**

Key improvements:
- Unified pill bar for Month/Year selection (clean borders, `appearance-none` + custom chevron for Month, compact Year selector).
- `h-11 w-11` (`44×44px`) prev/next buttons and `min-h-[44px]` "Hôm nay" button.
- Taller, more balanced calendar cells (`h-16 sm:h-[72px]`) with `tabular-nums`, subtle Sunday background tint, distinct Mùng 1 / Rằm pill, and clearer today/selected states.

```tsx
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { getDayDetails, toIsoDate } from '../../lib/lunar';
import { EventOccurrence } from '../../lib/events/types';

interface MonthCalendarProps {
  viewYear: number;
  viewMonth: number;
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
    <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 shadow-sm sm:p-6 dark:ring-1 dark:ring-white/5">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center divide-x divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-paper)]">
          <div className="relative flex items-center">
            <select
              aria-label="Chọn tháng"
              value={viewMonth}
              onChange={(e) => onChangeMonth(viewYear, Number(e.target.value))}
              className="min-h-[44px] appearance-none bg-transparent pl-3.5 pr-8 font-serif-display text-lg font-bold cursor-pointer"
            >
              {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                <option key={m} value={m}>
                  Tháng {m}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 h-4 w-4 text-[var(--text-secondary)]" />
          </div>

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
            className="tabular-nums min-h-[44px] w-20 bg-transparent px-3 text-center font-serif-display text-lg font-bold"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onGoToday}
            className="min-h-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-paper)] px-3.5 text-xs font-semibold hover:border-[var(--accent-bronze)] transition-colors duration-150 cursor-pointer"
          >
            Hôm nay
          </button>
          <button
            onClick={handlePrev}
            aria-label="Tháng trước"
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-paper)] hover:border-[var(--accent-bronze)] hover:bg-[var(--bg-muted)] transition-colors duration-150 cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            onClick={handleNext}
            aria-label="Tháng sau"
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-paper)] hover:border-[var(--accent-bronze)] hover:bg-[var(--bg-muted)] transition-colors duration-150 cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mb-2 grid grid-cols-7 text-center text-xs font-semibold tracking-wide text-[var(--text-secondary)]">
        {WEEKDAY_HEADERS.map((w, idx) => (
          <div key={w} className={`py-2 ${idx === 6 ? 'text-[var(--accent-vermilion)]' : ''}`}>
            {w}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1.5">
        {cells.map((cell, idx) => {
          if (!cell) {
            return <div key={`empty-${idx}`} className="h-16 sm:h-[72px]" />;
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
              className={`group relative flex h-16 flex-col items-center justify-between rounded-xl border p-1.5 transition-all duration-150 cursor-pointer sm:h-[72px] sm:p-2 ${
                isSelected
                  ? 'border-[var(--accent-vermilion)] bg-[var(--accent-vermilion)]/10 ring-1 ring-[var(--accent-vermilion)] shadow-xs'
                  : isToday
                  ? 'border-[var(--accent-bronze)] bg-[var(--bg-muted)]'
                  : isSunday
                  ? 'border-transparent bg-[var(--bg-paper)]/70 hover:border-[var(--border-subtle)]'
                  : 'border-transparent hover:border-[var(--border-subtle)] hover:bg-[var(--bg-paper)]'
              }`}
            >
              <div className="flex w-full items-center justify-between">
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
                className={`tabular-nums text-base font-semibold leading-none sm:text-lg ${
                  isSunday || hasHoliday
                    ? 'text-[var(--accent-vermilion)]'
                    : 'text-[var(--text-primary)]'
                }`}
              >
                {info.solar.day}
              </span>

              <span
                className={`tabular-nums text-[11px] leading-none ${
                  isSpecialLunar
                    ? 'rounded-full bg-[var(--accent-vermilion)]/12 px-1.5 py-0.5 font-semibold text-[var(--accent-vermilion)]'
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

      <div className="mt-4 flex flex-wrap items-center gap-5 border-t border-[var(--border-subtle)] pt-3.5 text-xs text-[var(--text-secondary)]">
        <span className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[var(--good-day)]" /> Ngày Hoàng Đạo
        </span>
        <span className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[var(--accent-vermilion)]" /> Ngày Lễ / Sự kiện
        </span>
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Commit**

```powershell
git add src/components/calendar/MonthCalendar.tsx
git commit -m "style(calendar): redesign month header pill, 44px controls, and day cells"
```

---

### Task 4: DayDetailPanel Overhaul ("Tờ Lịch Tân Cổ Điển" & SVG Icons)

**Files:**
- Modify: `src/components/calendar/DayDetailPanel.tsx`

- [ ] **Step 1: Refactor `src/components/calendar/DayDetailPanel.tsx`**

Key improvements:
- Fix `Hắc Đạo` / `Hoàng Đạo` badge wrapping (`shrink-0 whitespace-nowrap`).
- Asymmetric Heritage Calendar Sheet header: big Solar number on the left, dedicated Lunar card (`7/11`) + compact Can Chi pills (`Năm · Tháng · Ngày`) on the right.
- Replace `🎉` and `📌` with `PartyPopper` and `Pin` SVG icons from `lucide-react`.
- `tabular-nums` for hour ranges and `text-sm` for primary metadata.

```tsx
import { Clock, Compass, PartyPopper, Pin, Plus, Sparkles, Users } from 'lucide-react';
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
    <aside className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 shadow-sm sm:p-6 dark:ring-1 dark:ring-white/5">
      {/* Top Calendar Sheet Header */}
      <div className="flex items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-bronze)]">
            {solar.weekday} · Tháng {solar.month}/{solar.year}
          </p>
          <div className="mt-1 flex items-center gap-4">
            <span className="tabular-nums font-serif-display text-6xl font-bold leading-none text-[var(--accent-vermilion)]">
              {solar.day}
            </span>
            <div className="border-l border-[var(--border-subtle)] pl-4">
              <p className="text-xs font-medium text-[var(--text-secondary)]">Âm lịch</p>
              <p className="tabular-nums font-serif-display text-2xl font-bold text-[var(--text-primary)]">
                {lunar.day}/{lunar.month}
                {lunar.isLeap && (
                  <span className="ml-1.5 rounded-md bg-[var(--accent-vermilion)]/12 px-1.5 py-0.5 font-sans text-xs font-semibold text-[var(--accent-vermilion)]">
                    Nhuận
                  </span>
                )}
              </p>
            </div>
          </div>
        </div>

        <span
          className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${
            quality.isHoangDao
              ? 'bg-[var(--good-day)]/15 text-[var(--good-day)]'
              : 'bg-[var(--bad-day)]/15 text-[var(--bad-day)]'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" />
          {quality.isHoangDao ? 'Hoàng Đạo' : 'Hắc Đạo'}
        </span>
      </div>

      {/* Can Chi Pills */}
      <div className="flex flex-wrap gap-1.5 text-xs">
        <span className="rounded-lg bg-[var(--bg-muted)] px-2.5 py-1 font-medium text-[var(--text-primary)]">
          Năm {canChi.year}
        </span>
        <span className="rounded-lg bg-[var(--bg-muted)] px-2.5 py-1 font-medium text-[var(--text-primary)]">
          Tháng {canChi.month}
        </span>
        <span className="rounded-lg bg-[var(--bg-muted)] px-2.5 py-1 font-medium text-[var(--text-primary)]">
          Ngày {canChi.day}
        </span>
      </div>

      {/* Holidays & Events */}
      {(holidays.length > 0 || events.length > 0) && (
        <div className="space-y-2">
          {holidays.map((h) => (
            <div
              key={h.name}
              className="flex items-center gap-2 rounded-xl border border-[var(--accent-vermilion)]/30 bg-[var(--accent-vermilion)]/10 px-3.5 py-2.5 text-sm font-medium text-[var(--accent-vermilion)]"
            >
              <PartyPopper className="h-4 w-4 shrink-0" />
              <span>{h.name}</span>
            </div>
          ))}
          {events.map((occ) => (
            <div
              key={occ.event.id}
              className="rounded-xl border border-[var(--accent-bronze)]/40 bg-[var(--bg-muted)] px-3.5 py-2.5 text-sm"
            >
              <div className="flex items-center gap-2 font-semibold text-[var(--text-primary)]">
                <Pin className="h-4 w-4 shrink-0 text-[var(--accent-vermilion)]" />
                <span>{occ.event.title}</span>
              </div>
              {occ.adjustedFromDay30 && (
                <p className="mt-1 pl-6 text-xs text-[var(--text-secondary)]">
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
        className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--accent-bronze)] px-4 py-2 text-xs font-semibold text-[var(--accent-vermilion)] hover:bg-[var(--bg-muted)] transition-colors duration-150 cursor-pointer"
      >
        <Plus className="h-4 w-4" />
        Thêm sự kiện Âm lịch cho ngày {lunar.day}/{lunar.month}
      </button>

      {/* Astrological Meta */}
      <div className="grid grid-cols-1 gap-3.5 rounded-xl bg-[var(--bg-paper)] p-4 text-sm sm:grid-cols-2">
        <div>
          <p className="text-xs text-[var(--text-secondary)]">Tiết khí</p>
          <p className="mt-0.5 font-semibold">{solarTerm}</p>
        </div>
        <div>
          <p className="text-xs text-[var(--text-secondary)]">Sao ngày</p>
          <p className="mt-0.5 font-semibold">{quality.starName}</p>
        </div>
        <div className="flex items-start gap-2">
          <Compass className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-bronze)]" />
          <div>
            <p className="text-xs text-[var(--text-secondary)]">Hướng xuất hành</p>
            <p className="mt-0.5 text-xs font-medium leading-relaxed">
              Hỷ Thần: <strong>{directions.hyThan}</strong> · Tài Thần:{' '}
              <strong>{directions.taiThan}</strong>
            </p>
          </div>
        </div>
        <div className="flex items-start gap-2">
          <Users className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-bronze)]" />
          <div>
            <p className="text-xs text-[var(--text-secondary)]">Tuổi xung</p>
            <p className="mt-0.5 text-xs font-medium leading-relaxed">
              {conflictingAges.join(', ')}
            </p>
          </div>
        </div>
      </div>

      {/* Auspicious Hours */}
      <div>
        <div className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)]">
          <Clock className="h-3.5 w-3.5 text-[var(--accent-bronze)]" />
          <span>Giờ Hoàng Đạo trong ngày</span>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {hours
            .filter((h) => h.isHoangDao)
            .map((h) => (
              <div
                key={h.chi}
                className="rounded-xl border border-[var(--good-day)]/25 bg-[var(--good-day)]/10 px-3 py-2 text-xs"
              >
                <span className="font-semibold text-[var(--good-day)]">Giờ {h.chi}</span>
                <p className="tabular-nums mt-0.5 text-[11px] text-[var(--text-secondary)]">
                  {h.range}
                </p>
              </div>
            ))}
        </div>
      </div>
    </aside>
  );
}
```

- [ ] **Step 2: Commit**

```powershell
git add src/components/calendar/DayDetailPanel.tsx
git commit -m "style(calendar): redesign DayDetailPanel with heritage sheet layout and SVG icons"
```

---

### Task 5: DateConverterView, EventsView & EventFormModal (16px Mobile Inputs & Contrast)

**Files:**
- Modify: `src/components/converter/DateConverterView.tsx`
- Modify: `src/components/events/EventFormModal.tsx`
- Modify: `src/components/events/EventsView.tsx`

- [ ] **Step 1: Update input/button sizing in `src/components/converter/DateConverterView.tsx`**

Ensure `<input>` fields use `text-base sm:text-sm min-h-[44px]` and buttons use `min-h-[44px]` + `tabular-nums` on numeric output.

- [ ] **Step 2: Update `src/components/events/EventFormModal.tsx`**

Ensure `<input>`, `<select>`, `<textarea>` use `text-base sm:text-sm`, close/save/cancel buttons have `min-h-[44px]`, and `aria-label="Đóng"` on the close icon button.

- [ ] **Step 3: Update `src/components/events/EventsView.tsx`**

Ensure action buttons (`Thêm sự kiện`, `Xuất .ICS`, `JSON`, `Khôi phục`, edit/delete icon buttons) have `min-h-[40px]` / `h-10 w-10`, `tabular-nums` on countdown badges, and `dark:ring-1 dark:ring-white/5` on event cards.

- [ ] **Step 4: Commit**

```powershell
git add src/components/converter/ src/components/events/
git commit -m "style(forms): upgrade mobile input font size (16px), touch targets, and dark contrast"
```

---

### Task 6: Verification (Tests, Production Build, Playwright Visual Re-check)

- [ ] **Step 1: Run `npm test` and `npm run build`**

Run: `npm test; if ($LASTEXITCODE -eq 0) { npm run build }`
Expected: 12/12 tests PASS, TypeScript & Vite PWA build succeed.

- [ ] **Step 2: Visual check in Playwright**

Navigate to `http://localhost:5173/`, verify 0 console errors/warnings, inspect Desktop Light Mode and Mobile Dark Mode screenshots.
