import { Clock, Compass, Plus, Sparkles, Users } from 'lucide-react';
import { DayDetails } from '../../lib/lunar';
import { EventOccurrence } from '../../lib/events/types';

interface DayDetailPanelProps {
  details: DayDetails;
  events: EventOccurrence[];
  onAddEventForDate: () => void;
}

export function DayDetailPanel({
  details,
  events,
  onAddEventForDate,
}: DayDetailPanelProps) {
  const { solar, lunar, canChi, quality, hours, solarTerm, directions, conflictingAges, holidays } =
    details;

  return (
    <aside className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 shadow-sm">
      <div className="flex items-start justify-between border-b border-[var(--border-subtle)] pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-bronze)]">
            {solar.weekday} · Tháng {solar.month}/{solar.year}
          </p>
          <div className="mt-1 flex items-baseline gap-3">
            <span className="font-serif-display text-5xl font-bold text-[var(--accent-vermilion)]">
              {solar.day}
            </span>
            <div>
              <p className="text-base font-semibold">
                Âm lịch: {lunar.day}/{lunar.month}
                {lunar.isLeap ? ' (Nhuận)' : ''}
              </p>
              <p className="text-xs text-[var(--text-secondary)]">
                Năm {canChi.year} · Tháng {canChi.month} · Ngày {canChi.day}
              </p>
            </div>
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
            quality.isHoangDao
              ? 'bg-[var(--good-day)]/15 text-[var(--good-day)]'
              : 'bg-[var(--bad-day)]/15 text-[var(--bad-day)]'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" />
          {quality.isHoangDao ? 'Hoàng Đạo' : 'Hắc Đạo'}
        </span>
      </div>

      {(holidays.length > 0 || events.length > 0) && (
        <div className="space-y-2">
          {holidays.map((h) => (
            <div
              key={h.name}
              className="rounded-xl border border-[var(--accent-vermilion)]/30 bg-[var(--accent-vermilion)]/10 px-3 py-2 text-xs font-medium text-[var(--accent-vermilion)]"
            >
              🎉 {h.name}
            </div>
          ))}
          {events.map((occ) => (
            <div
              key={occ.event.id}
              className="rounded-xl border border-[var(--accent-bronze)]/40 bg-[var(--bg-muted)] px-3 py-2 text-xs"
            >
              <p className="font-semibold text-[var(--text-primary)]">📌 {occ.event.title}</p>
              {occ.adjustedFromDay30 && (
                <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                  Tháng thiếu 29 ngày — tự động nhắc vào ngày 29 Âm lịch.
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      <button
        onClick={onAddEventForDate}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--accent-bronze)] py-2 text-xs font-semibold text-[var(--accent-vermilion)] hover:bg-[var(--bg-muted)] transition-colors cursor-pointer"
      >
        <Plus className="h-4 w-4" />
        Thêm sự kiện Âm lịch cho ngày {lunar.day}/{lunar.month}
      </button>

      <div className="grid grid-cols-1 gap-3 rounded-xl bg-[var(--bg-paper)] p-3.5 text-xs sm:grid-cols-2">
        <div>
          <p className="text-[var(--text-secondary)]">Tiết khí</p>
          <p className="mt-0.5 font-semibold">{solarTerm}</p>
        </div>
        <div>
          <p className="text-[var(--text-secondary)]">Sao ngày</p>
          <p className="mt-0.5 font-semibold">{quality.starName}</p>
        </div>
        <div className="flex items-start gap-1.5">
          <Compass className="mt-0.5 h-3.5 w-3.5 text-[var(--accent-bronze)]" />
          <div>
            <p className="text-[var(--text-secondary)]">Hướng xuất hành</p>
            <p className="mt-0.5 font-medium">
              Hỷ Thần: <strong>{directions.hyThan}</strong> · Tài Thần:{' '}
              <strong>{directions.taiThan}</strong>
            </p>
          </div>
        </div>
        <div className="flex items-start gap-1.5">
          <Users className="mt-0.5 h-3.5 w-3.5 text-[var(--accent-bronze)]" />
          <div>
            <p className="text-[var(--text-secondary)]">Tuổi xung</p>
            <p className="mt-0.5 font-medium">{conflictingAges.join(', ')}</p>
          </div>
        </div>
      </div>

      <div>
        <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)]">
          <Clock className="h-3.5 w-3.5 text-[var(--accent-bronze)]" />
          <span>Giờ Hoàng Đạo trong ngày</span>
        </div>
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
          {hours
            .filter((h) => h.isHoangDao)
            .map((h) => (
              <div
                key={h.chi}
                className="rounded-lg border border-[var(--good-day)]/25 bg-[var(--good-day)]/10 px-2.5 py-1.5 text-xs"
              >
                <span className="font-semibold text-[var(--good-day)]">Giờ {h.chi}</span>
                <p className="text-[11px] text-[var(--text-secondary)]">{h.range}</p>
              </div>
            ))}
        </div>
      </div>
    </aside>
  );
}
