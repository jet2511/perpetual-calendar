import { useCallback, useEffect, useMemo, useState } from 'react';
import { loadQuickNotes, mergeImportedNotes, saveQuickNotes, upsertQuickNote } from '../lib/notes/storage';
import { QuickNotesMap } from '../lib/notes/types';
import { filterActiveNotes } from '../lib/sync/merge';

export function useQuickNotes() {
  const [rawNotesMap, setRawNotesMap] = useState<QuickNotesMap>(() => loadQuickNotes());

  useEffect(() => {
    saveQuickNotes(rawNotesMap);
  }, [rawNotesMap]);

  const notesMap = useMemo(() => filterActiveNotes(rawNotesMap), [rawNotesMap]);

  const saveNote = useCallback((isoDate: string, content: string) => {
    setRawNotesMap((prev) => upsertQuickNote(prev, isoDate, content));
  }, []);

  const importNotes = useCallback((incoming: QuickNotesMap) => {
    setRawNotesMap((prev) => mergeImportedNotes(prev, incoming));
  }, []);

  const replaceAllNotes = useCallback((nextNotes: QuickNotesMap) => {
    setRawNotesMap(nextNotes);
  }, []);

  return {
    notesMap,
    rawNotesMap,
    saveNote,
    importNotes,
    replaceAllNotes,
  };
}
