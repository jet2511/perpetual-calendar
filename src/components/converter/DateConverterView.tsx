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

export function DateConverterView({ onJumpToDate }: DateConverterViewProps) {
  const today = new Date();
  const [mode, setMode] = useState<'solar2lunar' | 'lunar2solar'>('solar2lunar');

  const [sDay, setSDay] = useState(today.getDate());
  const [sMonth, setSMonth] = useState(today.getMonth() + 1);
  const [sYear, setSYear] = useState(today.getFullYear());

  const initLunar = convertSolar2Lunar(today.getDate(), today.getMonth() + 1, today.getFullYear());
  const [lDay, setLDay] = useState(initLunar.day);
  const [lMonth, setLMonth] = useState(initLunar.month);
  const [lYear, setLYear] = useState(initLunar.year);
  const [lLeap, setLLeap] = useState(initLunar.isLeap);

  const [diffA, setDiffA] = useState(
    `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(
      today.getDate()
    ).padStart(2, '0')}`
  );
  const [diffB, setDiffB] = useState(`${today.getFullYear() + 1}-01-01`);

  const leapMonthInYear = useMemo(() => getLeapMonthOfYear(lYear), [lYear]);

  const resultDate = useMemo(() => {
    if (mode === 'solar2lunar') {
      const d = new Date(sYear, sMonth - 1, sDay);
      return Number.isNaN(d.getTime()) ? null : d;
    }
    const solar = convertLunar2Solar(lDay, lMonth, lYear, lLeap && leapMonthInYear === lMonth);
    if (solar.year === 0) return null;
    return new Date(solar.year, solar.month - 1, solar.day);
  }, [mode, sDay, sMonth, sYear, lDay, lMonth, lYear, lLeap, leapMonthInYear]);

  const details = useMemo(() => (resultDate ? getDayDetails(resultDate) : null), [resultDate]);

  const diffDays = useMemo(() => {
    const [ay, am, ad] = diffA.split('-').map(Number);
    const [by, bm, bd] = diffB.split('-').map(Number);
    if (!ay || !am || !ad || !by || !bm || !bd) return null;
    return jdFromDate(bd, bm, by) - jdFromDate(ad, am, ay);
  }, [diffA, diffB]);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif-display text-2xl font-bold">Chuyển Đổi Âm ↔ Dương Lịch</h2>
          <div className="flex rounded-xl bg-[var(--bg-muted)] p-1 text-xs font-semibold">
            <button
              onClick={() => setMode('solar2lunar')}
              className={`rounded-lg px-3 py-1.5 cursor-pointer ${
                mode === 'solar2lunar'
                  ? 'bg-[var(--bg-card)] text-[var(--accent-vermilion)] shadow-sm'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              Dương → Âm
            </button>
            <button
              onClick={() => setMode('lunar2solar')}
              className={`rounded-lg px-3 py-1.5 cursor-pointer ${
                mode === 'lunar2solar'
                  ? 'bg-[var(--bg-card)] text-[var(--accent-vermilion)] shadow-sm'
                  : 'text-[var(--text-secondary)]'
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
                min={1}
                max={31}
                value={sDay}
                onChange={(e) => setSDay(Number(e.target.value))}
                className="tabular-nums mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-paper)] px-3 py-2 text-base text-[var(--text-primary)] sm:text-sm"
              />
            </label>
            <label className="text-xs font-medium text-[var(--text-secondary)]">
              Tháng Dương
              <input
                type="number"
                min={1}
                max={12}
                value={sMonth}
                onChange={(e) => setSMonth(Number(e.target.value))}
                className="tabular-nums mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-paper)] px-3 py-2 text-base text-[var(--text-primary)] sm:text-sm"
              />
            </label>
            <label className="text-xs font-medium text-[var(--text-secondary)]">
              Năm Dương
              <input
                type="number"
                min={1900}
                max={2100}
                value={sYear}
                onChange={(e) => setSYear(Number(e.target.value))}
                className="tabular-nums mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-paper)] px-3 py-2 text-base text-[var(--text-primary)] sm:text-sm"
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
                  min={1}
                  max={30}
                  value={lDay}
                  onChange={(e) => setLDay(Number(e.target.value))}
                  className="tabular-nums mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-paper)] px-3 py-2 text-base text-[var(--text-primary)] sm:text-sm"
                />
              </label>
              <label className="text-xs font-medium text-[var(--text-secondary)]">
                Tháng Âm
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={lMonth}
                  onChange={(e) => setLMonth(Number(e.target.value))}
                  className="tabular-nums mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-paper)] px-3 py-2 text-base text-[var(--text-primary)] sm:text-sm"
                />
              </label>
              <label className="text-xs font-medium text-[var(--text-secondary)]">
                Năm Âm
                <input
                  type="number"
                  min={1900}
                  max={2100}
                  value={lYear}
                  onChange={(e) => setLYear(Number(e.target.value))}
                  className="tabular-nums mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-paper)] px-3 py-2 text-base text-[var(--text-primary)] sm:text-sm"
                />
              </label>
            </div>
            {leapMonthInYear === lMonth && (
              <label className="flex items-center gap-2 text-xs font-medium text-[var(--accent-vermilion)]">
                <input
                  type="checkbox"
                  checked={lLeap}
                  onChange={(e) => setLLeap(e.target.checked)}
                />
                Tháng {lMonth} Nhuận (năm {lYear} có tháng {leapMonthInYear} nhuận)
              </label>
            )}
          </div>
        )}

        {details && resultDate && (
          <div className="mt-5 rounded-xl border border-[var(--accent-bronze)]/40 bg-[var(--bg-paper)] p-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs text-[var(--text-secondary)]">Kết quả quy đổi</p>
                <p className="mt-1 font-serif-display text-xl font-bold text-[var(--accent-vermilion)]">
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
                onClick={() => onJumpToDate(resultDate)}
                className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-[var(--accent-vermilion)] px-4 py-2 text-xs font-semibold text-white hover:opacity-90 transition-opacity cursor-pointer"
              >
                <CalendarCheck className="h-4 w-4" />
                Xem trên Lịch
              </button>
            </div>
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 shadow-sm sm:p-6">
        <div className="mb-4 flex items-center gap-2">
          <ArrowRightLeft className="h-4 w-4 text-[var(--accent-bronze)]" />
          <h3 className="font-serif-display text-lg font-bold">Tính khoảng cách giữa 2 ngày</h3>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="text-xs font-medium text-[var(--text-secondary)]">
            Từ ngày
            <input
              type="date"
              value={diffA}
              onChange={(e) => setDiffA(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-paper)] px-3 py-2 text-sm text-[var(--text-primary)]"
            />
          </label>
          <label className="text-xs font-medium text-[var(--text-secondary)]">
            Đến ngày
            <input
              type="date"
              value={diffB}
              onChange={(e) => setDiffB(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-paper)] px-3 py-2 text-sm text-[var(--text-primary)]"
            />
          </label>
        </div>
        {diffDays !== null && (
          <p className="mt-3 text-sm font-semibold text-[var(--accent-vermilion)]">
            Khoảng cách: {Math.abs(diffDays)} ngày{' '}
            {diffDays > 0 ? '(tương lai)' : diffDays < 0 ? '(đã qua)' : '(cùng ngày)'}
          </p>
        )}
      </section>
    </div>
  );
}
