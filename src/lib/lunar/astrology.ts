import {
  CAN,
  CHI,
  CHI_HOURS,
  DAY_STAR_NAMES,
  HOANG_DAO_HOURS_BY_CHI,
  HOANG_DAO_OFFSETS,
  HY_THAN_BY_CAN,
  STAR28_JD_OFFSET,
  Star28Definition,
  TAI_THAN_BY_CAN,
  THANH_LONG_START_CHI,
  TIET_KHI,
  TrucDefinition,
  TWELVE_TRUC,
  TWENTY_EIGHT_STARS,
} from './constants';
import { sunLongitudeDegrees } from './converter';

export interface CanChiInfo {
  day: string;
  month: string;
  year: string;
  dayCanIndex: number;
  dayChiIndex: number;
}

export interface HourInfo {
  chi: string;
  range: string;
  isHoangDao: boolean;
}

export interface DayQuality {
  isHoangDao: boolean;
  starName: string;
}

export interface TravelDirections {
  hyThan: string;
  taiThan: string;
}

export function getCanChiYear(lunarYear: number): string {
  return `${CAN[(lunarYear + 6) % 10]} ${CHI[(lunarYear + 8) % 12]}`;
}

export function getCanChiMonth(lunarMonth: number, lunarYear: number): string {
  const canIndex = (lunarYear * 12 + lunarMonth + 3) % 10;
  const chiIndex = (lunarMonth + 1) % 12;
  return `${CAN[canIndex]} ${CHI[chiIndex]}`;
}

export function getCanChiDay(jd: number): {
  label: string;
  canIndex: number;
  chiIndex: number;
} {
  const canIndex = (jd + 9) % 10;
  const chiIndex = (jd + 1) % 12;
  return {
    label: `${CAN[canIndex]} ${CHI[chiIndex]}`,
    canIndex,
    chiIndex,
  };
}

export function getDayQuality(lunarMonth: number, dayChiIndex: number): DayQuality {
  const startChi = THANH_LONG_START_CHI[lunarMonth] ?? 0;
  const offset = (dayChiIndex - startChi + 12) % 12;
  return {
    isHoangDao: HOANG_DAO_OFFSETS.has(offset),
    starName: DAY_STAR_NAMES[offset],
  };
}

export function getAuspiciousHours(dayChiIndex: number): HourInfo[] {
  const goodIndices = new Set(HOANG_DAO_HOURS_BY_CHI[dayChiIndex] ?? []);
  return CHI_HOURS.map((h, idx) => ({
    chi: h.chi,
    range: h.range,
    isHoangDao: goodIndices.has(idx),
  }));
}

export function getSolarTerm(jd: number): string {
  const lon = sunLongitudeDegrees(jd - 0.5 - 7 / 24);
  const index = Math.floor(lon / 15) % 24;
  return TIET_KHI[index];
}

export function getTravelDirections(dayCanIndex: number): TravelDirections {
  return {
    hyThan: HY_THAN_BY_CAN[dayCanIndex],
    taiThan: TAI_THAN_BY_CAN[dayCanIndex],
  };
}

export function getConflictingAges(dayCanIndex: number, dayChiIndex: number): string[] {
  const oppChi = (dayChiIndex + 6) % 12;
  const canA = (dayCanIndex + 4) % 10;
  const canB = (dayCanIndex + 6) % 10;
  return [`${CAN[canA]} ${CHI[oppChi]}`, `${CAN[canB]} ${CHI[oppChi]}`];
}

export type TrucInfo = TrucDefinition;
export type Star28Info = Star28Definition;

export interface DayAdvice {
  shouldDo: string[];
  avoid: string[];
}

export function getDayTruc(lunarMonth: number, dayChiIndex: number): TrucInfo {
  const monthChi = (lunarMonth + 1) % 12;
  const trucIndex = (((dayChiIndex - monthChi) % 12) + 12) % 12;
  return TWELVE_TRUC[trucIndex];
}

export function getTwentyEightStar(jd: number): Star28Info {
  const idx = (((jd + STAR28_JD_OFFSET) % 28) + 28) % 28;
  return TWENTY_EIGHT_STARS[idx];
}

export function getDayAdvice(
  truc: TrucInfo,
  quality: DayQuality,
  star28: Star28Info
): DayAdvice {
  const shouldDo = new Set<string>(truc.goodFor);
  const avoid = new Set<string>(truc.avoidFor);

  if (quality.isHoangDao) {
    shouldDo.add('Giao dịch, gặp gỡ đối tác');
  } else {
    avoid.add('Khởi sự đại sự khi chưa chọn giờ đẹp');
  }

  if (star28.nature === 'good') {
    shouldDo.add(`Sao ${star28.name} chiếu: thuận việc thiện lành`);
  } else if (star28.nature === 'bad') {
    avoid.add(`Sao ${star28.name}: hạn chế việc trọng đại`);
  }

  return {
    shouldDo: Array.from(shouldDo),
    avoid: Array.from(avoid),
  };
}
