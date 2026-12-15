import { convertSolar2Lunar, LunarDate } from './converter';
import {
  CanChiInfo,
  DayQuality,
  getAuspiciousHours,
  getCanChiDay,
  getCanChiMonth,
  getCanChiYear,
  getConflictingAges,
  getDayQuality,
  getSolarTerm,
  getTravelDirections,
  HourInfo,
  TravelDirections,
} from './astrology';
import { WEEKDAYS_VI } from './constants';
import { getHolidays, HolidayItem } from './holidays';

export interface DayDetails {
  solar: {
    day: number;
    month: number;
    year: number;
    weekday: string;
    iso: string;
  };
  lunar: LunarDate;
  canChi: CanChiInfo;
  quality: DayQuality;
  hours: HourInfo[];
  solarTerm: string;
  directions: TravelDirections;
  conflictingAges: string[];
  holidays: HolidayItem[];
}

export function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getDayDetails(date: Date): DayDetails {
  const day = date.getDate();
  const month = date.getMonth() + 1;
  const year = date.getFullYear();
  const lunar = convertSolar2Lunar(day, month, year);
  const dayCanChi = getCanChiDay(lunar.jd);

  return {
    solar: {
      day,
      month,
      year,
      weekday: WEEKDAYS_VI[date.getDay()],
      iso: toIsoDate(date),
    },
    lunar,
    canChi: {
      day: dayCanChi.label,
      month: getCanChiMonth(lunar.month, lunar.year),
      year: getCanChiYear(lunar.year),
      dayCanIndex: dayCanChi.canIndex,
      dayChiIndex: dayCanChi.chiIndex,
    },
    quality: getDayQuality(lunar.month, dayCanChi.chiIndex),
    hours: getAuspiciousHours(dayCanChi.chiIndex),
    solarTerm: getSolarTerm(lunar.jd),
    directions: getTravelDirections(dayCanChi.canIndex),
    conflictingAges: getConflictingAges(dayCanChi.canIndex, dayCanChi.chiIndex),
    holidays: getHolidays(day, month, lunar.day, lunar.month, lunar.isLeap),
  };
}

export * from './converter';
export * from './astrology';
export * from './holidays';
export * from './constants';
