import { useMemo, useState } from 'react';
import { ArrowRightLeft, CalendarCheck, PlusCircle } from 'lucide-react';
import {
  convertLunar2Solar,
  convertSolar2Lunar,
  getDayDetails,
  getLeapMonthOfYear,
  jdFromDate,
  toIsoDate,
} from '../../lib/lunar';
import { addDaysToDate, getSpiritualMilestones } from '../../lib/lunar/dateMath';

interface DateConverterViewProps {
  onJumpToDate: (date: Date) => void;
}

const INPUT_CLASS =
  'tabular-nums mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-paper)] px-3.5 py-2 text-base text-[var(--text-primary)] transition-[border-color,box-shadow] duration-150 hover:border-[var(--accent-bronze)] focus:border-[var(--accent-vermilion)] focus:ring-2 focus:ring-[var(--accent-vermilion)]/20 focus:outline-none sm:text-sm';

export function DateConverterView({ onJumpToDate }: DateConverterViewProps) {
  const today = new Date();
  const [mode, setMode] = useState<'solar2lunar' | 'lunar2solar'>('solar2lunar');

  const [sDay, setSDay] = useState(String(today.getDate()));
  const [sMonth, setSMonth] = useState(String(today.getMonth() + 1));
  const [sYear, setSYear] = useState(String(today.getFullYear()));

  const initLunar = convertSolar2Lunar(today.getDate(), today.getMonth() + 1, today.getFullYear());
  const [lDay, setLDay] = useState(String(initLunar.day));
  const [lMonth, setLMonth] = useState(String(initLunar.month));
  const [lYear, setLYear] = useState(String(initLunar.year));
  const [lLeap, setLLeap] = useState(initLunar.isLeap);

  const todayIso = toIsoDate(today);
  const [diffA, setDiffA] = useState(todayIso);
  const [diffB, setDiffB] = useState(`${today.getFullYear() + 1}-01-01`);
  const [offsetBaseIso, setOffsetBaseIso] = useState(todayIso);
  const [offsetDays, setOffsetDays] = useState<string>('49');

  const lMonthNum = Number(lMonth);
  const lYearNum = Number(lYear);
  const leapMonthInYear = useMemo(
    () => (lYearNum >= 1900 && lYearNum <= 2100 ? getLeapMonthOfYear(lYearNum) : 0),
    [lYearNum]
  );

  const conversion = useMemo(() => {
    if (mode === 'solar2lunar') {
      if (!sDay || !sMonth || !sYear) {
        return { date: null, error: null };
      }
      const dNum = Number(sDay);
      const mNum = Number(sMonth);
      const yNum = Number(sYear);
      if (
        !Number.isInteger(yNum) ||
        !Number.isInteger(mNum) ||
        !Number.isInteger(dNum) ||
        yNum < 1900 ||
        yNum > 2100 ||
        mNum < 1 ||
        mNum > 12 ||
        dNum < 1 ||
        dNum > 31
      ) {
        return { date: null, error: 'Vui lòng nhập ngày Dương hợp lệ (năm 1900–2100).' };
      }
      const d = new Date(yNum, mNum - 1, dNum);
      if (
        Number.isNaN(d.getTime()) ||
        d.getFullYear() !== yNum ||
        d.getMonth() !== mNum - 1 ||
        d.getDate() !== dNum
      ) {
        return {
          date: null,
          error: `Tháng ${mNum}/${yNum} không có ngày ${dNum}.`,
        };
      }
      return { date: d, error: null };
    }

    if (!lDay || !lMonth || !lYear) {
      return { date: null, error: null };
    }
    const dNum = Number(lDay);
    const mNum = Number(lMonth);
    const yNum = Number(lYear);
    if (
      !Number.isInteger(yNum) ||
      !Number.isInteger(mNum) ||
      !Number.isInteger(dNum) ||
      yNum < 1900 ||
      yNum > 2100 ||
      mNum < 1 ||
      mNum > 12 ||
      dNum < 1 ||
      dNum > 30
    ) {
      return { date: null, error: 'Vui lòng nhập ngày Âm hợp lệ (năm 1900–2100).' };
    }
    const solar = convertLunar2Solar(dNum, mNum, yNum, lLeap && leapMonthInYear === mNum);
    if (solar.year === 0) {
      return {
        date: null,
        error: `Không tìm thấy ngày ${dNum}/${mNum} Âm lịch năm ${yNum} (có thể là tháng thiếu 29 ngày).`,
      };
    }
    return { date: new Date(solar.year, solar.month - 1, solar.day), error: null };
  }, [mode, sDay, sMonth, sYear, lDay, lMonth, lYear, lLeap, leapMonthInYear]);

  const details = useMemo(
    () => (conversion.date ? getDayDetails(conversion.date) : null),
    [conversion.date]
  );

  const diffDays = useMemo(() => {
    const [ay, am, ad] = diffA.split('-').map(Number);
    const [by, bm, bd] = diffB.split('-').map(Number);
    if (!ay || !am || !ad || !by || !bm || !bd) return null;
    return jdFromDate(bd, bm, by) - jdFromDate(ad, am, ay);
  }, [diffA, diffB]);

  const offsetBaseDate = useMemo(() => {
    const [y, m, d] = offsetBaseIso.split('-').map(Number);
    if (!y || !m || !d) return null;
    return new Date(y, m - 1, d);
  }, [offsetBaseIso]);

  const milestones = useMemo(
    () => (offsetBaseDate ? getSpiritualMilestones(offsetBaseDate) : []),
    [offsetBaseDate]
  );

  const offsetResult = useMemo(() => {
    const trimmed = offsetDays.trim();
    if (!offsetBaseDate || trimmed === '') return null;
    const n = Number(trimmed);
    if (!Number.isInteger(n) || Math.abs(n) > 36500) return null;
    const target = addDaysToDate(offsetBaseDate, n);
    return {
      target,
      details: getDayDetails(target),
    };
  }, [offsetBaseDate, offsetDays]);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
      <section className="flex flex-col rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 shadow-sm sm:p-6 lg:col-span-7 dark:ring-1 dark:ring-white/5">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-2xl font-bold">Chuyển Đổi Âm ↔ Dương Lịch</h2>
          <div className="flex rounded-xl bg-[var(--bg-muted)] p-1 text-xs font-semibold">
            <button
              type="button"
              aria-pressed={mode === 'solar2lunar'}
              onClick={() => setMode('solar2lunar')}
              className={`min-h-[38px] rounded-lg px-3.5 py-1.5 transition-[background-color,color,box-shadow,transform] duration-150 active:scale-[0.97] cursor-pointer ${
                mode === 'solar2lunar'
                  ? 'bg-[var(--bg-card)] text-[var(--accent-vermilion)] shadow-sm'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              Dương → Âm
            </button>
            <button
              type="button"
              aria-pressed={mode === 'lunar2solar'}
              onClick={() => setMode('lunar2solar')}
              className={`min-h-[38px] rounded-lg px-3.5 py-1.5 transition-[background-color,color,box-shadow,transform] duration-150 active:scale-[0.97] cursor-pointer ${
                mode === 'lunar2solar'
                  ? 'bg-[var(--bg-card)] text-[var(--accent-vermilion)] shadow-sm'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              Âm → Dương
            </button>
          </div>
        </div>

        {mode === 'solar2lunar' ? (
          <div className="grid grid-cols-3 gap-3">
            <label className="text-xs font-medium text-[var(--text-secondary)]">
              Ngày Dương
              <input
                type="number"
                inputMode="numeric"
                min={1}
                max={31}
                value={sDay}
                onChange={(e) => setSDay(e.target.value)}
                className={INPUT_CLASS}
              />
            </label>
            <label className="text-xs font-medium text-[var(--text-secondary)]">
              Tháng Dương
              <input
                type="number"
                inputMode="numeric"
                min={1}
                max={12}
                value={sMonth}
                onChange={(e) => setSMonth(e.target.value)}
                className={INPUT_CLASS}
              />
            </label>
            <label className="text-xs font-medium text-[var(--text-secondary)]">
              Năm Dương
              <input
                type="number"
                inputMode="numeric"
                min={1900}
                max={2100}
                value={sYear}
                onChange={(e) => setSYear(e.target.value)}
                className={INPUT_CLASS}
              />
            </label>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-3">
              <label className="text-xs font-medium text-[var(--text-secondary)]">
                Ngày Âm
                <input
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={30}
                  value={lDay}
                  onChange={(e) => setLDay(e.target.value)}
                  className={INPUT_CLASS}
                />
              </label>
              <label className="text-xs font-medium text-[var(--text-secondary)]">
                Tháng Âm
                <input
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={12}
                  value={lMonth}
                  onChange={(e) => setLMonth(e.target.value)}
                  className={INPUT_CLASS}
                />
              </label>
              <label className="text-xs font-medium text-[var(--text-secondary)]">
                Năm Âm
                <input
                  type="number"
                  inputMode="numeric"
                  min={1900}
                  max={2100}
                  value={lYear}
                  onChange={(e) => setLYear(e.target.value)}
                  className={INPUT_CLASS}
                />
              </label>
            </div>
            {leapMonthInYear !== null && leapMonthInYear === lMonthNum && (
              <label className="inline-flex min-h-[44px] items-center gap-2.5 text-sm font-medium text-[var(--accent-vermilion)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={lLeap}
                  onChange={(e) => setLLeap(e.target.checked)}
                  className="h-4 w-4 rounded accent-[var(--accent-vermilion)] cursor-pointer"
                />
                Tháng {lMonthNum} Nhuận (năm {lYearNum} có tháng {leapMonthInYear} nhuận)
              </label>
            )}
          </div>
        )}

        {conversion.error && (
          <p
            role="alert"
            className="mt-4 rounded-xl border border-[var(--accent-vermilion)]/30 bg-[var(--accent-vermilion)]/10 px-4 py-3 text-sm font-medium text-[var(--accent-vermilion)]"
          >
            {conversion.error}
          </p>
        )}

        {details && conversion.date && (
          <div className="mt-5 rounded-xl border border-[var(--accent-bronze)]/40 bg-[var(--bg-paper)] p-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs text-[var(--text-secondary)]">Kết quả quy đổi</p>
                <p className="mt-1 font-display text-xl font-bold text-[var(--accent-vermilion)]">
                  Dương: {details.solar.weekday}, {details.solar.day}/{details.solar.month}/
                  {details.solar.year}
                </p>
                <p className="mt-0.5 text-sm font-medium">
                  Âm lịch: {details.lunar.day}/{details.lunar.month}
                  {details.lunar.isLeap ? ' (Nhuận)' : ''} năm {details.canChi.year}
                </p>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  Ngày {details.canChi.day} · Tháng {details.canChi.month} ·{' '}
                  {details.quality.isHoangDao ? 'Hoàng Đạo' : 'Hắc Đạo'}
                </p>
              </div>
              <button
                onClick={() => onJumpToDate(conversion.date!)}
                className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-[var(--accent-vermilion)] px-4 py-2 text-sm font-semibold text-white transition-[opacity,transform] duration-150 hover:opacity-90 active:scale-[0.97] cursor-pointer"
              >
                <CalendarCheck className="h-4 w-4" />
                Xem trên Lịch
              </button>
            </div>
          </div>
        )}
      </section>

      <section className="flex flex-col rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 shadow-sm sm:p-6 lg:col-span-5 dark:ring-1 dark:ring-white/5">
        <div className="mb-4 flex items-center gap-2">
          <ArrowRightLeft className="h-4 w-4 text-[var(--accent-bronze-text)]" />
          <h3 className="font-display text-lg font-bold">Tính khoảng cách giữa 2 ngày</h3>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="text-xs font-medium text-[var(--text-secondary)]">
            Từ ngày
            <input
              type="date"
              value={diffA}
              onChange={(e) => setDiffA(e.target.value)}
              className={`${INPUT_CLASS} dark:[color-scheme:dark]`}
            />
          </label>
          <label className="text-xs font-medium text-[var(--text-secondary)]">
            Đến ngày
            <input
              type="date"
              value={diffB}
              onChange={(e) => setDiffB(e.target.value)}
              className={`${INPUT_CLASS} dark:[color-scheme:dark]`}
            />
          </label>
        </div>
        {diffDays !== null && (
          <p className="tabular-nums mt-3.5 text-sm font-semibold text-[var(--accent-vermilion)]">
            Khoảng cách: {Math.abs(diffDays)} ngày{' '}
            {diffDays > 0 ? '(tương lai)' : diffDays < 0 ? '(đã qua)' : '(cùng ngày)'}
          </p>
        )}

        <div className="mt-6 border-t border-[var(--border-subtle)] pt-5">
          <div className="mb-3 flex items-center gap-2">
            <PlusCircle className="h-4 w-4 text-[var(--accent-bronze-text)]" />
            <h3 className="font-display text-lg font-bold">Cộng / Trừ ngày &amp; Mốc phổ biến</h3>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="text-xs font-medium text-[var(--text-secondary)]">
              Ngày gốc (Dương)
              <input
                type="date"
                value={offsetBaseIso}
                onChange={(e) => setOffsetBaseIso(e.target.value)}
                className={`${INPUT_CLASS} dark:[color-scheme:dark]`}
              />
            </label>
            <label className="text-xs font-medium text-[var(--text-secondary)]">
              Số ngày (+ / -)
              <input
                type="number"
                value={offsetDays}
                onChange={(e) => setOffsetDays(e.target.value)}
                className={INPUT_CLASS}
              />
            </label>
          </div>

          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {[-7, 30, 49, 100, 365].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setOffsetDays(String(preset))}
                className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  Number(offsetDays) === preset
                    ? 'border-[var(--accent-vermilion)] bg-[var(--accent-vermilion)] text-white'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-paper)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {preset > 0 ? `+${preset}` : preset} ngày
              </button>
            ))}
          </div>

          {(offsetResult || offsetBaseDate) && (
            <div className="mt-4 space-y-3">
              {offsetResult && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--accent-bronze)]/40 bg-[var(--bg-paper)] p-3.5 text-sm">
                  <div>
                    <p className="text-xs text-[var(--text-secondary)]">Ngày kết quả</p>
                    <p className="font-display font-bold text-[var(--accent-vermilion)]">
                      {offsetResult.details.solar.weekday}, {offsetResult.details.solar.day}/
                      {offsetResult.details.solar.month}/{offsetResult.details.solar.year}
                    </p>
                    <p className="text-xs text-[var(--text-secondary)]">
                      Âm: {offsetResult.details.lunar.day}/{offsetResult.details.lunar.month}/
                      {offsetResult.details.lunar.year} ({offsetResult.details.canChi.day})
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onJumpToDate(offsetResult.target)}
                    className="rounded-lg bg-[var(--accent-vermilion)] px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90 cursor-pointer"
                  >
                    Xem lịch
                  </button>
                </div>
              )}

              {offsetBaseDate && (
                <div className="rounded-xl bg-[var(--bg-paper)] p-3 text-xs">
                  <p className="mb-2 font-semibold text-[var(--text-secondary)]">
                    Các mốc từ ngày gốc:
                  </p>
                  <div className="space-y-1.5">
                    {milestones.map((ms) => (
                      <div key={ms.id} className="flex items-center justify-between gap-2">
                        <span className="text-[var(--text-secondary)]">{ms.label}</span>
                        <button
                          type="button"
                          onClick={() => onJumpToDate(ms.solarDate)}
                          className="tabular-nums font-semibold text-[var(--text-primary)] hover:text-[var(--accent-vermilion)] cursor-pointer"
                        >
                          {ms.solarDate.getDate()}/{ms.solarDate.getMonth() + 1}/
                          {ms.solarDate.getFullYear()} ({ms.lunarLabel})
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
