import { useMemo, useState } from 'react';
import { ArrowRightLeft, CalendarCheck } from 'lucide-react';
import {
  convertLunar2Solar,
  convertSolar2Lunar,
  getDayDetails,
  getLeapMonthOfYear,
  jdFromDate,
} from '../../lib/lunar';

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

  const [diffA, setDiffA] = useState(
    `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(
      today.getDate()
    ).padStart(2, '0')}`
  );
  const [diffB, setDiffB] = useState(`${today.getFullYear() + 1}-01-01`);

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

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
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
      </section>
    </div>
  );
}
