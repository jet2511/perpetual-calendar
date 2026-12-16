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
    <div className="min-h-dvh pb-24 md:pb-10">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-[var(--accent-vermilion)] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
      >
        Chuyển đến nội dung chính
      </a>
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        theme={theme}
        onToggleTheme={toggleTheme}
        eventCount={events.length}
      />

      <main id="main-content" className="mx-auto max-w-6xl px-4 py-6">
        <div key={activeTab} className="animate-ui-fade">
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
        </div>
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
