import { describe, it, expect } from 'vitest';
import {
  convertSolar2Lunar,
  convertLunar2Solar,
  getLunarMonthDays,
} from './converter';

describe('Vietnamese Lunar Calendar Converter (UTC+7)', () => {
  it('converts Tet Nguyen Dan 2024 (10/02/2024 -> 01/01/2024 Lunar)', () => {
    const lunar = convertSolar2Lunar(10, 2, 2024);
    expect(lunar).toEqual({
      day: 1,
      month: 1,
      year: 2024,
      isLeap: false,
      jd: 2460351,
    });
  });

  it('converts Tet Nguyen Dan 2025 (29/01/2025 -> 01/01/2025 Lunar)', () => {
    const lunar = convertSolar2Lunar(29, 1, 2025);
    expect(lunar.day).toBe(1);
    expect(lunar.month).toBe(1);
    expect(lunar.year).toBe(2025);
    expect(lunar.isLeap).toBe(false);
  });

  it('converts Tet Nguyen Dan 2026 (17/02/2026 -> 01/01/2026 Lunar)', () => {
    const lunar = convertSolar2Lunar(17, 2, 2026);
    expect(lunar.day).toBe(1);
    expect(lunar.month).toBe(1);
    expect(lunar.year).toBe(2026);
    expect(lunar.isLeap).toBe(false);
  });

  it('handles leap month 6 in 2025 (25/07/2025 -> 01/06N/2025)', () => {
    const lunar = convertSolar2Lunar(25, 7, 2025);
    expect(lunar.day).toBe(1);
    expect(lunar.month).toBe(6);
    expect(lunar.year).toBe(2025);
    expect(lunar.isLeap).toBe(true);

    const solar = convertLunar2Solar(1, 6, 2025, true);
    expect(solar).toEqual({ day: 25, month: 7, year: 2025 });
  });

  it('round-trips solar -> lunar -> solar across a full year (2025)', () => {
    const start = new Date(2025, 0, 1);
    for (let i = 0; i < 365; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      const dd = d.getDate();
      const mm = d.getMonth() + 1;
      const yy = d.getFullYear();
      const lunar = convertSolar2Lunar(dd, mm, yy);
      const back = convertLunar2Solar(lunar.day, lunar.month, lunar.year, lunar.isLeap);
      expect(back).toEqual({ day: dd, month: mm, year: yy });
    }
  });

  it('returns 29 or 30 for getLunarMonthDays', () => {
    const daysMonth1_2025 = getLunarMonthDays(1, 2025, false);
    expect([29, 30]).toContain(daysMonth1_2025);
  });
});
