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
