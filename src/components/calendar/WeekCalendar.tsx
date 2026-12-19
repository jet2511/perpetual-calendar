import { ReactNode, useMemo } from 'react';
import { ChevronLeft, ChevronRight, StickyNote } from 'lucide-react';
import { getDayDetails, toIsoDate } from '../../lib/lunar';
import { getIsoWeekNumber } from '../../lib/lunar/dateMath';
import { EventOccurrence } from '../../lib/events/types';
import { QuickNotesMap } from '../../lib/notes/types';

interface WeekCalendarProps {
  selectedDate: Date;
  onSelectDate: (d: Date) => void;
  onGoToday: () => void;
  eventsByIso: Map<string, EventOccurrence[]>;
  notesMap: QuickNotesMap;
  viewToggle?: ReactNode;
}

export function WeekCalendar({
  selectedDate,
  onSelectDate,
  onGoToday,
  eventsByIso,
  notesMap,
  viewToggle,
}: WeekCalendarProps) {
  const todayIso = toIsoDate(new Date());
  const selectedIso = toIsoDate(selectedDate);

  const weekDays = useMemo(() => {
    const dayOfWeek = selectedDate.getDay();
    const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const monday = new Date(
      selectedDate.getFullYear(),
      selectedDate.getMonth(),
      selectedDate.getDate() + diffToMonday
    );
    return Array.from({ length: 7 }, (_, idx) => {
      const date = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + idx);
      return {
        date,
        details: getDayDetails(date),
      };
    });
  }, [selectedDate]);

  const shiftWeek = (deltaDays: number) => {
    onSelectDate(
      new Date(
        selectedDate.getFullYear(),
        selectedDate.getMonth(),
        selectedDate.getDate() + deltaDays
      )
    );
  };

  const firstDay = weekDays[0].details.solar;
  const lastDay = weekDays[6].details.solar;
  const isoWeek = getIsoWeekNumber(weekDays[0].date);

  return (
    <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 shadow-sm sm:p-6 dark:ring-1 dark:ring-white/5">
      {viewToggle && (
        <div className="mb-4 flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3.5">
          <h2 className="font-display text-lg font-bold sm:text-xl">
            Tuần {isoWeek} · {firstDay.day}/{firstDay.month}/{firstDay.year} – {lastDay.day}/
            {lastDay.month}/{lastDay.year}
          </h2>
          {viewToggle}
        </div>
      )}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-[var(--text-secondary)]">
          Xem nhanh Âm lịch, Hoàng Đạo &amp; ghi chú trong tuần
        </p>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => shiftWeek(-7)}
            aria-label="Tuần trước"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-paper)] hover:border-[var(--accent-bronze)] cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onGoToday}
            className="min-h-[36px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-paper)] px-3 text-xs font-semibold hover:border-[var(--accent-bronze)] cursor-pointer"
          >
            Hôm nay
          </button>
          <button
            type="button"
            onClick={() => shiftWeek(7)}
            aria-label="Tuần sau"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-paper)] hover:border-[var(--accent-bronze)] cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="space-y-2">
        {weekDays.map(({ date, details }) => {
          const iso = details.solar.iso;
          const isSelected = iso === selectedIso;
          const isToday = iso === todayIso;
          const dayEvents = eventsByIso.get(iso) ?? [];
          const hasNote = Boolean(notesMap[iso]?.content);

          return (
            <button
              key={iso}
              type="button"
              onClick={() => onSelectDate(date)}
              className={`flex w-full items-center justify-between gap-3 rounded-xl border p-3 text-left transition-all cursor-pointer ${
                isSelected
                  ? 'border-[var(--accent-vermilion)] bg-[var(--accent-vermilion)]/8 shadow-sm'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-paper)] hover:border-[var(--accent-bronze)]'
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl font-display ${
                    isToday
                      ? 'bg-[var(--accent-vermilion)] text-white'
                      : 'bg-[var(--bg-card)] text-[var(--text-primary)]'
                  }`}
                >
                  <span className="text-lg font-bold leading-none">{details.solar.day}</span>
                  <span className="text-[10px] opacity-80">T{details.solar.month}</span>
                </div>
                <div>
                  <p className="text-sm font-semibold">
                    {details.solar.weekday}
                    {isToday && (
                      <span className="ml-2 rounded bg-[var(--accent-vermilion)]/15 px-1.5 py-0.5 text-[10px] font-bold text-[var(--accent-vermilion)]">
                        Hôm nay
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Âm: {details.lunar.day}/{details.lunar.month}
                    {details.lunar.isLeap ? ' (Nhuận)' : ''} · Ngày {details.canChi.day} · Trực{' '}
                    {details.truc.name}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {hasNote && (
                  <span
                    title="Có ghi chú nhanh"
                    className="inline-flex items-center gap-1 rounded-md bg-[var(--accent-bronze)]/15 px-1.5 py-0.5 text-[11px] font-medium text-[var(--accent-bronze-text)]"
                  >
                    <StickyNote className="h-3 w-3" />
                  </span>
                )}
                {dayEvents.length > 0 && (
                  <span className="rounded-md bg-[var(--accent-vermilion)]/15 px-2 py-0.5 text-[11px] font-semibold text-[var(--accent-vermilion)]">
                    {dayEvents.length} sự kiện
                  </span>
                )}
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                    details.quality.isHoangDao
                      ? 'bg-[var(--good-day)]/15 text-[var(--good-day)]'
                      : 'bg-[var(--bad-day)]/15 text-[var(--bad-day)]'
                  }`}
                >
                  {details.quality.isHoangDao ? 'Hoàng Đạo' : 'Hắc Đạo'}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
