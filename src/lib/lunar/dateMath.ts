import {
  convertLunar2Solar,
  convertSolar2Lunar,
  getLunarMonthDays,
  jdFromDate,
} from './converter';

export interface MilestoneDate {
  id: string;
  label: string;
  solarDate: Date;
  lunarLabel: string;
}

export function addDaysToDate(baseDate: Date, offsetDays: number): Date {
  return new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate() + offsetDays);
}

export function diffDaysBetween(from: Date, to: Date): number {
  const jdFrom = jdFromDate(from.getDate(), from.getMonth() + 1, from.getFullYear());
  const jdTo = jdFromDate(to.getDate(), to.getMonth() + 1, to.getFullYear());
  return jdTo - jdFrom;
}

/**
 * Returns the ISO 8601 week number (1-53).
 * Weeks start on Monday; week 1 is the week containing the first Thursday of the year.
 */
export function getIsoWeekNumber(date: Date): number {
  const utc = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
  return Math.ceil(((utc.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}

function getLunarAnniversary(
  lunarDay: number,
  lunarMonth: number,
  targetLunarYear: number
): { solarDate: Date; lunarLabel: string } {
  const maxDays = getLunarMonthDays(lunarMonth, targetLunarYear, false);
  const effectiveDay = maxDays > 0 ? Math.min(lunarDay, maxDays) : lunarDay;
  const solar = convertLunar2Solar(effectiveDay, lunarMonth, targetLunarYear, false);
  const adjustedNote = effectiveDay < lunarDay ? ' (tháng thiếu)' : '';
  return {
    solarDate: new Date(solar.year, solar.month - 1, solar.day),
    lunarLabel: `${effectiveDay}/${lunarMonth}/${targetLunarYear} Âm${adjustedNote}`,
  };
}

export function getSpiritualMilestones(baseDate: Date): MilestoneDate[] {
  const baseLunar = convertSolar2Lunar(
    baseDate.getDate(),
    baseDate.getMonth() + 1,
    baseDate.getFullYear()
  );

  const d49 = addDaysToDate(baseDate, 49);
  const l49 = convertSolar2Lunar(d49.getDate(), d49.getMonth() + 1, d49.getFullYear());

  const d100 = addDaysToDate(baseDate, 100);
  const l100 = convertSolar2Lunar(d100.getDate(), d100.getMonth() + 1, d100.getFullYear());

  const y1 = getLunarAnniversary(baseLunar.day, baseLunar.month, baseLunar.year + 1);
  const y2 = getLunarAnniversary(baseLunar.day, baseLunar.month, baseLunar.year + 2);

  return [
    {
      id: '49-days',
      label: '49 ngày (Chung thất)',
      solarDate: d49,
      lunarLabel: `${l49.day}/${l49.month}/${l49.year} Âm`,
    },
    {
      id: '100-days',
      label: '100 ngày (Tốt khốc)',
      solarDate: d100,
      lunarLabel: `${l100.day}/${l100.month}/${l100.year} Âm`,
    },
    {
      id: '1-year-lunar',
      label: 'Giỗ đầu (1 năm Âm)',
      solarDate: y1.solarDate,
      lunarLabel: y1.lunarLabel,
    },
    {
      id: '2-year-lunar',
      label: 'Giỗ hết (2 năm Âm)',
      solarDate: y2.solarDate,
      lunarLabel: y2.lunarLabel,
    },
  ];
}
