import { useMemo, useState } from 'react';
import { BellRing, X } from 'lucide-react';
import { AppTab, Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { CalendarView } from './components/calendar/CalendarView';
import { AuspiciousFinderView } from './components/auspicious/AuspiciousFinderView';
import { DateConverterView } from './components/converter/DateConverterView';
import { EventsView } from './components/events/EventsView';
import { EventFormModal } from './components/events/EventFormModal';
import { AuthModal } from './components/auth/AuthModal';
import { useTheme } from './hooks/useTheme';
import { useEvents } from './hooks/useEvents';
import { useQuickNotes } from './hooks/useQuickNotes';
import { useReminders } from './hooks/useReminders';
import { useAuth } from './hooks/useAuth';
import { useCloudSync } from './hooks/useCloudSync';
import { convertSolar2Lunar } from './lib/lunar';
import { LunarEvent } from './lib/events/types';

export default function App() {
  const { theme, setTheme, toggleTheme } = useTheme();
  const {
    events,
    allEvents,
    upcomingOccurrences,
    addEvent,
    updateEvent,
    deleteEvent,
    importEvents,
    replaceAllEvents,
    getOccurrencesBySolarMonth,
  } = useEvents();
  const { notesMap, rawNotesMap, saveNote, importNotes, replaceAllNotes } = useQuickNotes();
  const {
    user,
    loading: authLoading,
    error: authError,
    configured: firebaseConfigured,
    signInWithGoogle,
    signOut,
    clearError: clearAuthError,
  } = useAuth();
  const { syncStatus, lastSyncedAt, syncNow } = useCloudSync({
    user,
    allEvents,
    rawNotesMap,
    theme,
    onApplyEvents: replaceAllEvents,
    onApplyNotes: replaceAllNotes,
    onApplyTheme: setTheme,
  });
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const {
    dueReminders,
    notificationsEnabled,
    dismissedBanner,
    dismissBanner,
    toggleNotifications,
  } = useReminders(upcomingOccurrences);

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
        user={user}
        syncStatus={syncStatus}
        onOpenAuth={() => setAuthModalOpen(true)}
      />

      <main id="main-content" className="mx-auto max-w-6xl px-4 py-6">
        {dueReminders.length > 0 && !dismissedBanner && (
          <div
            role="status"
            className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--accent-vermilion)]/35 bg-[var(--accent-vermilion)]/10 px-4 py-3 text-sm"
          >
            <div className="flex items-center gap-2.5">
              <BellRing className="h-4 w-4 shrink-0 text-[var(--accent-vermilion)]" />
              <span>
                <strong>Nhắc sự kiện sắp tới:</strong>{' '}
                {dueReminders[0].event.title} (
                {dueReminders[0].daysUntil === 0
                  ? 'Hôm nay'
                  : `còn ${dueReminders[0].daysUntil} ngày`}
                )
                {dueReminders.length > 1 ? ` và ${dueReminders.length - 1} sự kiện khác` : ''}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const s = dueReminders[0].solarDate;
                  handleJumpToDate(new Date(s.year, s.month - 1, s.day));
                }}
                className="rounded-lg bg-[var(--accent-vermilion)] px-3 py-1 text-xs font-semibold text-white hover:opacity-90 cursor-pointer"
              >
                Xem ngày
              </button>
              <button
                type="button"
                onClick={dismissBanner}
                aria-label="Ẩn nhắc nhở"
                className="rounded-lg p-1 text-[var(--text-secondary)] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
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
              getOccurrencesBySolarMonth={getOccurrencesBySolarMonth}
              onAddEventForDate={handleOpenAddEventForDate}
              notesMap={notesMap}
              onSaveNote={saveNote}
            />
          )}

          {activeTab === 'auspicious' && <AuspiciousFinderView onJumpToDate={handleJumpToDate} />}

          {activeTab === 'converter' && <DateConverterView onJumpToDate={handleJumpToDate} />}

          {activeTab === 'events' && (
            <EventsView
              events={events}
              notesMap={notesMap}
              upcomingOccurrences={upcomingOccurrences}
              onOpenNewModal={() => setModalInitial({})}
              onEditEvent={(ev) => setModalInitial(ev)}
              onDeleteEvent={deleteEvent}
              onImportEvents={importEvents}
              onImportNotes={importNotes}
              onJumpToDate={handleJumpToDate}
              notificationsEnabled={notificationsEnabled}
              onToggleNotifications={toggleNotifications}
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

      {authModalOpen && (
        <AuthModal
          user={user}
          configured={firebaseConfigured}
          loading={authLoading}
          error={authError}
          syncStatus={syncStatus}
          lastSyncedAt={lastSyncedAt}
          onClose={() => setAuthModalOpen(false)}
          onSignInGoogle={signInWithGoogle}
          onSignOut={signOut}
          onSyncNow={syncNow}
          onClearError={clearAuthError}
        />
      )}
    </div>
  );
}
