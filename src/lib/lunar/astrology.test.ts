import { describe, it, expect } from 'vitest';
import { getDayDetails } from './index';
import { getDayTruc, getTwentyEightStar } from './astrology';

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

  it('computes Kien on Dan day and Thanh on Tuat day in lunar month 1', () => {
    const kien = getDayTruc(1, 2);
    expect(kien.name).toBe('Kiến');
    expect(kien.rating).toBe('neutral');

    const thanh = getDayTruc(1, 10);
    expect(thanh.name).toBe('Thành');
    expect(thanh.rating).toBe('good');
  });

  it('cycles 28 stars sequentially by Julian Day', () => {
    const starA = getTwentyEightStar(2460000);
    const starB = getTwentyEightStar(2460001);
    const starCycle = getTwentyEightStar(2460028);
    expect(starA.name).not.toBe(starB.name);
    expect(starA.name).toBe(starCycle.name);
  });

  it('maps 2026-12-18 (JD 2461393) to star Nguu consistently with offset 11', () => {
    const info = getDayDetails(new Date(2026, 11, 18));
    expect(info.lunar.jd).toBe(2461393);
    expect(info.star28.name).toBe('Ngưu');
  });

  it('includes truc, star28, and advice lists in getDayDetails', () => {
    const info = getDayDetails(new Date(2026, 0, 15));
    expect(info.truc.name).toBeTruthy();
    expect(info.star28.name).toBeTruthy();
    expect(info.advice.shouldDo.length).toBeGreaterThan(0);
    expect(info.advice.avoid.length).toBeGreaterThan(0);
  });
});
