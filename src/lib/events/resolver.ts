import { convertLunar2Solar, getLunarMonthDays, jdFromDate } from '../lunar/converter';
import { EventOccurrence, LunarEvent } from './types';

function formatIso(day: number, month: number, year: number): string {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function resolveEventForYear(
  event: LunarEvent,
  targetYear: number,
  referenceDate: Date = new Date()
): EventOccurrence | null {
  const refJd = jdFromDate(
    referenceDate.getDate(),
    referenceDate.getMonth() + 1,
    referenceDate.getFullYear()
  );

  if (event.calendarType === 'solar') {
    const maxDay = new Date(targetYear, event.month, 0).getDate();
    const day = Math.min(event.day, maxDay);
    const targetJd = jdFromDate(day, event.month, targetYear);
    return {
      event,
      lunarYear: targetYear,
      solarDate: { day, month: event.month, year: targetYear },
      adjustedFromDay30: false,
      isoDate: formatIso(day, event.month, targetYear),
      daysUntil: targetJd - refJd,
    };
  }

  const monthDays = getLunarMonthDays(event.month, targetYear, event.isLeapMonth);
  const useLeap = monthDays > 0 ? event.isLeapMonth : false;
  const effectiveMonthDays =
    monthDays > 0 ? monthDays : getLunarMonthDays(event.month, targetYear, false);

  if (effectiveMonthDays === 0) return null;

  const adjustedFromDay30 = event.day === 30 && effectiveMonthDays === 29;
  const effectiveDay = adjustedFromDay30 ? 29 : Math.min(event.day, effectiveMonthDays);
  const solar = convertLunar2Solar(effectiveDay, event.month, targetYear, useLeap);
  if (solar.year === 0) return null;

  const targetJd = jdFromDate(solar.day, solar.month, solar.year);
  return {
    event,
    lunarYear: targetYear,
    solarDate: solar,
    adjustedFromDay30,
    isoDate: formatIso(solar.day, solar.month, solar.year),
    daysUntil: targetJd - refJd,
  };
}

export function resolveEventOccurrences(
  event: LunarEvent,
  startYear: number,
  yearCount: number,
  referenceDate: Date = new Date()
): EventOccurrence[] {
  const list: EventOccurrence[] = [];
  for (let i = 0; i < yearCount; i++) {
    const occ = resolveEventForYear(event, startYear + i, referenceDate);
    if (occ) list.push(occ);
  }
  return list;
}

export function getDaysUntilNextOccurrence(
  event: LunarEvent,
  referenceDate: Date = new Date()
): EventOccurrence | null {
  const baseYear = referenceDate.getFullYear();
  const candidates = resolveEventOccurrences(event, baseYear - 1, 3, referenceDate)
    .filter((o) => o.daysUntil >= 0)
    .sort((a, b) => a.daysUntil - b.daysUntil);
  return candidates[0] ?? null;
}
