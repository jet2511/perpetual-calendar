import { describe, expect, it } from 'vitest';
import { findAuspiciousDays } from './auspiciousFinder';

describe('findAuspiciousDays', () => {
  it('returns sorted auspicious days within range for khai-truong', () => {
    const start = new Date(2026, 2, 1);
    const end = new Date(2026, 2, 31);
    const results = findAuspiciousDays({
      startDate: start,
      endDate: end,
      purpose: 'khai-truong',
    });

    expect(results.length).toBeGreaterThan(0);
    for (let i = 1; i < results.length; i++) {
      expect(results[i - 1].score).toBeGreaterThanOrEqual(results[i].score);
    }
    expect(results[0].bestHours.length).toBeGreaterThan(0);
  });

  it('excludes days conflicting with birthYear Chi', () => {
    const start = new Date(2026, 2, 1);
    const end = new Date(2026, 2, 20);
    const results = findAuspiciousDays({
      startDate: start,
      endDate: end,
      purpose: 'cuoi-hoi',
      birthYear: 1990, // Canh Ngọ -> Chi Ngọ (6), xung Tý (0)
    });

    const hasTyDay = results.some((r) => r.details.canChi.dayChiIndex === 0);
    expect(hasTyDay).toBe(false);
  });

  it('caps scanning at 180 days even for a wider range', () => {
    const start = new Date(2026, 0, 1);
    const end = new Date(2026, 11, 31);
    const results = findAuspiciousDays({
      startDate: start,
      endDate: end,
      purpose: 'khai-truong',
    });
    const maxExpected = new Date(2026, 0, 1 + 179).getTime();
    expect(results.every((r) => r.date.getTime() <= maxExpected)).toBe(true);
  });

  it('marks Tam Nuong and Nguyet Ky days with warnings when present', () => {
    const results = findAuspiciousDays({
      startDate: new Date(2026, 0, 1),
      endDate: new Date(2026, 5, 30),
      purpose: 'khai-truong',
    });
    const tamNuongOrNguyetKy = results.filter(
      (r) =>
        [3, 7, 13, 18, 22, 27].includes(r.details.lunar.day) ||
        [5, 14, 23].includes(r.details.lunar.day)
    );
    for (const day of tamNuongOrNguyetKy) {
      expect(
        day.warnings.some((w) => w.includes('Tam Nương') || w.includes('Nguyệt Kỵ'))
      ).toBe(true);
    }
  });
});
