import { describe, expect, it } from 'vitest';
import { convertLunar2Solar, convertSolar2Lunar, getLunarMonthDays } from './converter';
import { addDaysToDate, diffDaysBetween, getIsoWeekNumber, getSpiritualMilestones } from './dateMath';

describe('dateMath', () => {
  it('adds and subtracts days accurately across month and year boundaries', () => {
    const base = new Date(2026, 0, 1);
    const plus49 = addDaysToDate(base, 49);
    expect(diffDaysBetween(base, plus49)).toBe(49);

    const minus10 = addDaysToDate(base, -10);
    expect(diffDaysBetween(base, minus10)).toBe(-10);
  });

  it('computes 49 days, 100 days, 1st lunar year, and 2nd lunar year milestones', () => {
    const base = new Date(2026, 2, 10);
    const milestones = getSpiritualMilestones(base);
    expect(milestones).toHaveLength(4);
    expect(milestones[0].label).toContain('49');
    expect(milestones[1].label).toContain('100');
  });

  it('clamps lunar day 30 anniversaries to day 29 when the target month has only 29 days', () => {
    // Find a lunar month with 30 days whose next lunar year same month has 29 days
    let sampleDate: Date | null = null;
    for (let m = 1; m <= 12; m++) {
      const daysThis = getLunarMonthDays(m, 2024, false);
      const daysNext = getLunarMonthDays(m, 2025, false);
      if (daysThis === 30 && daysNext === 29) {
        const s = convertLunar2Solar(30, m, 2024, false);
        sampleDate = new Date(s.year, s.month - 1, s.day);
        break;
      }
    }
    expect(sampleDate).not.toBeNull();
    const milestones = getSpiritualMilestones(sampleDate!);
    const y1 = milestones.find((ms) => ms.id === '1-year-lunar')!;
    const y1Lunar = convertSolar2Lunar(
      y1.solarDate.getDate(),
      y1.solarDate.getMonth() + 1,
      y1.solarDate.getFullYear()
    );
    expect(y1Lunar.day).toBe(29);
    expect(y1.lunarLabel).toContain('29/');
    expect(y1.lunarLabel).toContain('tháng thiếu');
  });

  it('computes ISO 8601 week numbers accurately across year boundaries', () => {
    expect(getIsoWeekNumber(new Date(2026, 0, 1))).toBe(1); // Thu, 01/01/2026
    expect(getIsoWeekNumber(new Date(2026, 11, 14))).toBe(51); // Mon, 14/12/2026
    expect(getIsoWeekNumber(new Date(2026, 11, 20))).toBe(51); // Sun, 20/12/2026
    expect(getIsoWeekNumber(new Date(2026, 11, 31))).toBe(53); // Thu, 31/12/2026 (53-week ISO year)
    expect(getIsoWeekNumber(new Date(2027, 0, 1))).toBe(53); // Fri, 01/01/2027 belongs to ISO week 53 of 2026
  });
});
