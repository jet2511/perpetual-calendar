import { describe, it, expect } from 'vitest';
import { getDayDetails } from './index';

describe('Vietnamese Astrology & Day Details', () => {
  it('computes Can Chi for Tet 2024 (10/02/2024 - Giap Thin)', () => {
    const info = getDayDetails(new Date(2024, 1, 10));
    expect(info.canChi.year).toBe('Giáp Thìn');
    expect(info.canChi.month).toBe('Bính Dần');
    expect(info.canChi.day).toBe('Giáp Thìn');
    expect(info.holidays.some((h) => h.name.includes('Tết Nguyên Đán'))).toBe(true);
  });

  it('always returns 12 hours with exactly 6 Hoang Dao hours', () => {
    const info = getDayDetails(new Date(2026, 11, 15));
    expect(info.hours).toHaveLength(12);
    const goodHours = info.hours.filter((h) => h.isHoangDao);
    expect(goodHours).toHaveLength(6);
  });

  it('returns travel directions and conflicting ages', () => {
    const info = getDayDetails(new Date(2026, 11, 15));
    expect(info.directions.hyThan).toBeTruthy();
    expect(info.directions.taiThan).toBeTruthy();
    expect(info.conflictingAges.length).toBeGreaterThan(0);
    expect(info.solarTerm).toBeTruthy();
  });
});
