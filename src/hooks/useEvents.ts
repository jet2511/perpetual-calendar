import { useCallback, useEffect, useMemo, useState } from 'react';
import { getDaysUntilNextOccurrence, resolveEventOccurrences } from '../lib/events/resolver';
import { loadEvents, saveEvents } from '../lib/events/storage';
import { EventOccurrence, LunarEvent } from '../lib/events/types';
import { filterActiveEvents } from '../lib/sync/merge';

export function useEvents() {
  const [allEvents, setAllEvents] = useState<LunarEvent[]>(() => loadEvents());

  useEffect(() => {
    saveEvents(allEvents);
  }, [allEvents]);

  const events = useMemo(() => filterActiveEvents(allEvents), [allEvents]);

  const addEvent = useCallback((input: Omit<LunarEvent, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'>) => {
    const now = new Date().toISOString();
    const newEvent: LunarEvent = {
      ...input,
      id: crypto.randomUUID(),
      createdAt: now,
      updatedAt: now,
    };
    setAllEvents((prev) => [newEvent, ...prev]);
  }, []);

  const updateEvent = useCallback(
    (id: string, patch: Partial<Omit<LunarEvent, 'id' | 'createdAt'>>) => {
      const now = new Date().toISOString();
      setAllEvents((prev) =>
        prev.map((ev) => (ev.id === id ? { ...ev, ...patch, updatedAt: now } : ev))
      );
    },
    []
  );

  const deleteEvent = useCallback((id: string) => {
    const now = new Date().toISOString();
    setAllEvents((prev) =>
      prev.map((ev) => (ev.id === id ? { ...ev, deletedAt: now, updatedAt: now } : ev))
    );
  }, []);

  const importEvents = useCallback((incoming: LunarEvent[]) => {
    const now = new Date().toISOString();
    setAllEvents((prev) => {
      const existingIds = new Set(prev.map((e) => e.id));
      const merged = [...prev];
      for (const item of incoming) {
        if (!existingIds.has(item.id)) {
          merged.push({
            ...item,
            updatedAt: item.updatedAt ?? now,
          });
        }
      }
      return merged;
    });
  }, []);

  const replaceAllEvents = useCallback((nextEvents: LunarEvent[]) => {
    setAllEvents(nextEvents);
  }, []);

  const upcomingOccurrences = useMemo(() => {
    const now = new Date();
    return events
      .map((ev) => getDaysUntilNextOccurrence(ev, now))
      .filter((x): x is EventOccurrence => x !== null)
      .sort((a, b) => a.daysUntil - b.daysUntil);
  }, [events]);

  const getOccurrencesBySolarMonth = useCallback(
    (year: number, month: number) => {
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
    },
    [events]
  );

  return {
    events,
    allEvents,
    upcomingOccurrences,
    addEvent,
    updateEvent,
    deleteEvent,
    importEvents,
    replaceAllEvents,
    getOccurrencesBySolarMonth,
  };
}
