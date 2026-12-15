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
