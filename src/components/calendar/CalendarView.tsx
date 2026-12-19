import { useMemo, useState } from 'react';
import { CalendarDays, CalendarRange } from 'lucide-react';
import { getDayDetails, toIsoDate } from '../../lib/lunar';
import { EventOccurrence } from '../../lib/events/types';
import { QuickNotesMap } from '../../lib/notes/types';
import { MonthCalendar } from './MonthCalendar';
import { WeekCalendar } from './WeekCalendar';
import { DayDetailPanel } from './DayDetailPanel';

interface CalendarViewProps {
  selectedDate: Date;
  viewYear: number;
  viewMonth: number;
  onSelectDate: (d: Date) => void;
  onChangeMonth: (year: number, month: number) => void;
  onGoToday: () => void;
  eventsByIso: Map<string, EventOccurrence[]>;
  getOccurrencesBySolarMonth: (year: number, month: number) => Map<string, EventOccurrence[]>;
  onAddEventForDate: (date: Date) => void;
  notesMap: QuickNotesMap;
  onSaveNote: (isoDate: string, content: string) => void;
}

export function CalendarView({
  selectedDate,
  viewYear,
  viewMonth,
  onSelectDate,
  onChangeMonth,
  onGoToday,
  eventsByIso,
  getOccurrencesBySolarMonth,
  onAddEventForDate,
  notesMap,
  onSaveNote,
}: CalendarViewProps) {
  const [viewMode, setViewMode] = useState<'month' | 'week'>('month');
  const details = useMemo(() => getDayDetails(selectedDate), [selectedDate]);
  const selectedIso = toIsoDate(selectedDate);

  const weekEventsByIso = useMemo(() => {
    if (viewMode !== 'week') return eventsByIso;
    const dayOfWeek = selectedDate.getDay();
    const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const monday = new Date(
      selectedDate.getFullYear(),
      selectedDate.getMonth(),
      selectedDate.getDate() + diffToMonday
    );
    const sunday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 6);
    const merged = new Map<string, EventOccurrence[]>();
    const monthKeys = new Set([
      `${monday.getFullYear()}-${monday.getMonth() + 1}`,
      `${sunday.getFullYear()}-${sunday.getMonth() + 1}`,
    ]);
    for (const key of monthKeys) {
      const [y, m] = key.split('-').map(Number);
      const map = getOccurrencesBySolarMonth(y, m);
      for (const [iso, occs] of map.entries()) {
        merged.set(iso, occs);
      }
    }
    return merged;
  }, [viewMode, selectedDate, eventsByIso, getOccurrencesBySolarMonth]);

  const activeEventsByIso = viewMode === 'week' ? weekEventsByIso : eventsByIso;
  const selectedEvents = activeEventsByIso.get(selectedIso) ?? [];
  const selectedNote = notesMap[selectedIso]?.content ?? '';

  const handleSelectWeekDate = (date: Date) => {
    onSelectDate(date);
    const nextYear = date.getFullYear();
    const nextMonth = date.getMonth() + 1;
    if (nextYear !== viewYear || nextMonth !== viewMonth) {
      onChangeMonth(nextYear, nextMonth);
    }
  };

  const viewToggle = (
    <div
      role="group"
      aria-label="Chế độ xem lịch"
      className="inline-flex shrink-0 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-paper)] p-1 text-xs font-semibold"
    >
      <button
        type="button"
        aria-pressed={viewMode === 'month'}
        onClick={() => setViewMode('month')}
        className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-3 py-1 transition-colors cursor-pointer ${
          viewMode === 'month'
            ? 'bg-[var(--accent-vermilion)] text-white shadow-sm'
            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
        }`}
      >
        <CalendarDays className="h-3.5 w-3.5" />
        Tháng
      </button>
      <button
        type="button"
        aria-pressed={viewMode === 'week'}
        onClick={() => setViewMode('week')}
        className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-3 py-1 transition-colors cursor-pointer ${
          viewMode === 'week'
            ? 'bg-[var(--accent-vermilion)] text-white shadow-sm'
            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
        }`}
      >
        <CalendarRange className="h-3.5 w-3.5" />
        Tuần
      </button>
    </div>
  );

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
      <div className="lg:col-span-7">
        {viewMode === 'month' ? (
          <MonthCalendar
            viewYear={viewYear}
            viewMonth={viewMonth}
            selectedDate={selectedDate}
            onSelectDate={onSelectDate}
            onChangeMonth={onChangeMonth}
            onGoToday={onGoToday}
            eventsByIso={eventsByIso}
            viewToggle={viewToggle}
          />
        ) : (
          <WeekCalendar
            selectedDate={selectedDate}
            onSelectDate={handleSelectWeekDate}
            onGoToday={onGoToday}
            eventsByIso={weekEventsByIso}
            notesMap={notesMap}
            viewToggle={viewToggle}
          />
        )}
      </div>
      <div className="lg:col-span-5">
        <DayDetailPanel
          details={details}
          events={selectedEvents}
          onAddEventForDate={() => onAddEventForDate(selectedDate)}
          note={selectedNote}
          onSaveNote={(content) => onSaveNote(selectedIso, content)}
        />
      </div>
    </div>
  );
}
