import { ReactNode, useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getDayDetails, toIsoDate } from '../../lib/lunar';
import { EventOccurrence } from '../../lib/events/types';
import { Select } from '../ui/Select';

interface MonthCalendarProps {
  viewYear: number;
  viewMonth: number;
  selectedDate: Date;
  onSelectDate: (d: Date) => void;
  onChangeMonth: (year: number, month: number) => void;
  onGoToday: () => void;
  eventsByIso: Map<string, EventOccurrence[]>;
  viewToggle?: ReactNode;
}

const WEEKDAY_HEADERS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

const MONTH_OPTIONS = Array.from({ length: 12 }, (_, i) => ({
  value: i + 1,
  label: `Tháng ${i + 1}`,
}));

export function MonthCalendar({
  viewYear,
  viewMonth,
  selectedDate,
  onSelectDate,
  onChangeMonth,
  onGoToday,
  eventsByIso,
  viewToggle,
}: MonthCalendarProps) {
  const [yearInput, setYearInput] = useState(String(viewYear));

  useEffect(() => {
    setYearInput(String(viewYear));
  }, [viewYear]);

  const monthCells = useMemo(() => {
    const firstOfMonth = new Date(viewYear, viewMonth - 1, 1);
    const daysInMonth = new Date(viewYear, viewMonth, 0).getDate();
    const startOffset = (firstOfMonth.getDay() + 6) % 7;

    const cells: ({ date: Date; info: ReturnType<typeof getDayDetails> } | null)[] = [];
    for (let i = 0; i < startOffset; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(viewYear, viewMonth - 1, d);
      cells.push({ date, info: getDayDetails(date) });
    }
    while (cells.length % 7 !== 0) cells.push(null);
    return cells;
  }, [viewYear, viewMonth]);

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

  const commitYear = () => {
    const parsed = Number(yearInput);
    if (!Number.isNaN(parsed) && parsed >= 1900 && parsed <= 2100) {
      onChangeMonth(Math.trunc(parsed), viewMonth);
    } else {
      setYearInput(String(viewYear));
    }
  };

  return (
    <section className="flex flex-col rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 shadow-sm sm:p-6 dark:ring-1 dark:ring-white/5">
      {viewToggle && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3.5">
          <h2 className="font-display text-lg font-bold sm:text-xl">
            Tháng {viewMonth}/{viewYear}
          </h2>
          {viewToggle}
        </div>
      )}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Select
            ariaLabel="Chọn tháng"
            value={viewMonth}
            options={MONTH_OPTIONS}
            onChange={(m) => onChangeMonth(viewYear, m)}
            className="w-32"
            triggerClassName="font-semibold"
          />

          <input
            type="number"
            inputMode="numeric"
            aria-label="Chọn năm"
            min={1900}
            max={2100}
            value={yearInput}
            onChange={(e) => {
              const raw = e.target.value;
              setYearInput(raw);
              const y = Number(raw);
              if (raw.length === 4 && y >= 1900 && y <= 2100) {
                onChangeMonth(y, viewMonth);
              }
            }}
            onBlur={commitYear}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                commitYear();
                e.currentTarget.blur();
              }
            }}
            className="tabular-nums min-h-[44px] w-22 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-paper)] px-3 py-2 text-center text-sm font-semibold text-[var(--text-primary)] transition-[border-color,box-shadow] duration-150 hover:border-[var(--accent-bronze)] focus:border-[var(--accent-vermilion)] focus:ring-2 focus:ring-[var(--accent-vermilion)]/20 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onGoToday}
            className="min-h-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-paper)] px-4 text-sm font-medium text-[var(--text-primary)] transition-[border-color,background-color,transform] duration-150 hover:border-[var(--accent-bronze)] hover:bg-[var(--bg-muted)] active:scale-[0.97] cursor-pointer"
          >
            Hôm nay
          </button>
          <button
            onClick={handlePrev}
            aria-label="Tháng trước"
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-paper)] text-[var(--text-primary)] transition-[border-color,background-color,transform] duration-150 hover:border-[var(--accent-bronze)] hover:bg-[var(--bg-muted)] active:scale-95 cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            onClick={handleNext}
            aria-label="Tháng sau"
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-paper)] text-[var(--text-primary)] transition-[border-color,background-color,transform] duration-150 hover:border-[var(--accent-bronze)] hover:bg-[var(--bg-muted)] active:scale-95 cursor-pointer"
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

      <div key={`${viewYear}-${viewMonth}`} className="animate-ui-fade mb-4 grid grid-cols-7 gap-1.5">
        {monthCells.map((cell, idx) => {
          if (!cell) {
            return <div key={`empty-${idx}`} className="h-16 sm:h-[74px]" />;
          }
          const { date, info } = cell;
          const iso = info.solar.iso;
          const isToday = iso === todayIso;
          const isSelected = iso === selectedIso;
          const isSunday = date.getDay() === 0;
          const isSpecialLunar = info.lunar.day === 1 || info.lunar.day === 15;
          const dayEvents = eventsByIso.get(iso) ?? [];
          const hasHoliday = info.holidays.length > 0;

          const ariaLabel = `Ngày ${info.solar.day} tháng ${info.solar.month}, ${info.lunar.day} tháng ${info.lunar.month} Âm lịch${
            info.lunar.isLeap ? ' nhuận' : ''
          }, ${info.quality.isHoangDao ? 'Hoàng Đạo' : 'Hắc Đạo'}${
            hasHoliday ? `, ${info.holidays.map((h) => h.name).join(', ')}` : ''
          }`;

          return (
            <button
              key={iso}
              onClick={() => onSelectDate(date)}
              aria-label={ariaLabel}
              aria-pressed={isSelected}
              aria-current={isToday ? 'date' : undefined}
              className={`group relative flex h-16 flex-col items-center justify-between rounded-xl border p-1.5 transition-[transform,background-color,border-color,box-shadow] duration-150 active:scale-[0.96] cursor-pointer sm:h-[74px] sm:p-2 ${
                isSelected
                  ? 'border-[var(--accent-vermilion)] bg-[var(--accent-vermilion)]/10 ring-1 ring-[var(--accent-vermilion)] shadow-xs'
                  : isToday
                  ? 'border-[var(--accent-bronze)] bg-[var(--bg-muted)]'
                  : isSunday
                  ? 'border-transparent bg-black/[0.025] dark:bg-white/[0.03] hover:border-[var(--border-subtle)]'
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
                className={`tabular-nums text-xs leading-none ${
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

      <div className="mt-auto flex flex-wrap items-center gap-5 border-t border-[var(--border-subtle)] pt-4 text-xs text-[var(--text-secondary)]">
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
