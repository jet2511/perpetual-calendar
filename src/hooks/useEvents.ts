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
