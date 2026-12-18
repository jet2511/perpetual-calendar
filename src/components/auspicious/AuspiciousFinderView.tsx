import { useMemo, useState } from 'react';
import { CalendarCheck, Clock, Sparkles, UserCheck } from 'lucide-react';
import {
  AuspiciousPurpose,
  findAuspiciousDays,
  PURPOSE_OPTIONS,
} from '../../lib/lunar/auspiciousFinder';
import { getCanChiYear, toIsoDate } from '../../lib/lunar';
import { Select } from '../ui/Select';

interface AuspiciousFinderViewProps {
  onJumpToDate: (date: Date) => void;
}

const INPUT_CLASS =
  'tabular-nums mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-paper)] px-3.5 py-2 text-base text-[var(--text-primary)] transition-[border-color,box-shadow] duration-150 hover:border-[var(--accent-bronze)] focus:border-[var(--accent-vermilion)] focus:ring-2 focus:ring-[var(--accent-vermilion)]/20 focus:outline-none sm:text-sm';

export function AuspiciousFinderView({ onJumpToDate }: AuspiciousFinderViewProps) {
  const today = useMemo(() => new Date(), []);
  const [purpose, setPurpose] = useState<AuspiciousPurpose>('khai-truong');
  const [startIso, setStartIso] = useState(() => toIsoDate(today));
  const [rangeDays, setRangeDays] = useState<number>(30);
  const [birthYearInput, setBirthYearInput] = useState<string>('');

  const parsedBirthYear = useMemo(() => {
    const num = Number(birthYearInput.trim());
    if (!birthYearInput.trim() || !Number.isInteger(num) || num < 1920 || num > 2099) {
      return undefined;
    }
    return num;
  }, [birthYearInput]);

  const results = useMemo(() => {
    const [y, m, d] = startIso.split('-').map(Number);
    const start = y && m && d ? new Date(y, m - 1, d) : new Date();
    const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + rangeDays);
    return findAuspiciousDays({
      startDate: start,
      endDate: end,
      purpose,
      birthYear: parsedBirthYear,
    });
  }, [startIso, rangeDays, purpose, parsedBirthYear]);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 shadow-sm sm:p-6 lg:col-span-4 dark:ring-1 dark:ring-white/5">
        <div className="mb-4 flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-[var(--accent-vermilion)]" />
          <h2 className="font-display text-xl font-bold">Tìm Ngày Tốt</h2>
        </div>

        <div className="space-y-4">
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Việc cần làm
            <div className="mt-1.5">
              <Select
                value={purpose}
                onChange={(val) => setPurpose(val as AuspiciousPurpose)}
                options={PURPOSE_OPTIONS.map((p) => ({ value: p.id, label: p.label }))}
              />
            </div>
          </label>

          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Từ ngày (Dương lịch)
            <input
              type="date"
              value={startIso}
              onChange={(e) => setStartIso(e.target.value)}
              className={`${INPUT_CLASS} dark:[color-scheme:dark]`}
            />
          </label>

          <div>
            <p className="text-xs font-medium text-[var(--text-secondary)]">Khoảng thời gian quét</p>
            <div className="mt-1.5 grid grid-cols-3 gap-2">
              {[30, 60, 90].map((days) => (
                <button
                  key={days}
                  type="button"
                  onClick={() => setRangeDays(days)}
                  className={`min-h-[44px] rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                    rangeDays === days
                      ? 'border-[var(--accent-vermilion)] bg-[var(--accent-vermilion)] text-white'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-paper)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {days} ngày
                </button>
              ))}
            </div>
          </div>

          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Năm sinh gia chủ (tùy chọn — tránh ngày xung tuổi)
            <input
              type="number"
              min={1920}
              max={2099}
              placeholder="Ví dụ: 1990"
              value={birthYearInput}
              onChange={(e) => setBirthYearInput(e.target.value)}
              className={INPUT_CLASS}
            />
            {parsedBirthYear && (
              <span className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--good-day)]">
                <UserCheck className="h-3.5 w-3.5" />
                Tuổi {getCanChiYear(parsedBirthYear)} (đã lọc ngày lục xung)
              </span>
            )}
          </label>
        </div>
      </section>

      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 shadow-sm sm:p-6 lg:col-span-8 dark:ring-1 dark:ring-white/5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-lg font-bold">
            Ngày đẹp gợi ý ({results.length > 20 ? `hiển thị 20/${results.length}` : results.length})
          </h3>
          <span className="text-xs text-[var(--text-secondary)]">
            Sắp xếp theo độ phù hợp cao nhất
          </span>
        </div>

        {results.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-paper)] p-6 text-center text-sm text-[var(--text-secondary)]">
            Không tìm thấy ngày đạt chuẩn trong khoảng thời gian này. Hãy thử mở rộng lên 60 hoặc 90 ngày.
          </div>
        ) : (
          <div className="space-y-3">
            {results.slice(0, 20).map((item) => {
              const { details, score, reasons, warnings, bestHours } = item;
              return (
                <div
                  key={details.solar.iso}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-paper)] p-4 transition-colors hover:border-[var(--accent-bronze)]"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-base font-bold text-[var(--accent-vermilion)]">
                          {details.solar.weekday}, {details.solar.day}/{details.solar.month}/
                          {details.solar.year}
                        </span>
                        <span className="rounded-md bg-[var(--good-day)]/15 px-2 py-0.5 text-xs font-bold text-[var(--good-day)]">
                          {score}/100 điểm
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                        Âm lịch: {details.lunar.day}/{details.lunar.month}
                        {details.lunar.isLeap ? ' (Nhuận)' : ''} · Ngày {details.canChi.day} · Trực{' '}
                        {details.truc.name}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onJumpToDate(item.date)}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[var(--accent-vermilion)] px-3 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90 cursor-pointer"
                    >
                      <CalendarCheck className="h-3.5 w-3.5" />
                      Xem trên Lịch
                    </button>
                  </div>

                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {reasons.map((r) => (
                      <span
                        key={r}
                        className="rounded-lg bg-[var(--good-day)]/10 px-2 py-0.5 text-xs text-[var(--good-day)]"
                      >
                        ✓ {r}
                      </span>
                    ))}
                    {warnings.map((w) => (
                      <span
                        key={w}
                        className="rounded-lg bg-[var(--bad-day)]/10 px-2 py-0.5 text-xs text-[var(--bad-day)]"
                      >
                        ! {w}
                      </span>
                    ))}
                  </div>

                  <div className="mt-2.5 flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
                    <Clock className="h-3.5 w-3.5 shrink-0 text-[var(--accent-bronze-text)]" />
                    <span>
                      Giờ đẹp:{' '}
                      <strong className="text-[var(--text-primary)]">
                        {bestHours.map((h) => `${h.chi} (${h.range.split(' - ')[0]})`).join(', ')}
                      </strong>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
