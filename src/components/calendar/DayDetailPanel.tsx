import { useEffect, useState } from 'react';
import { CheckCircle2, Clock, Compass, PartyPopper, Pin, Plus, Sparkles, Star, StickyNote, Users, XCircle } from 'lucide-react';
import { DayDetails } from '../../lib/lunar';
import { EventOccurrence } from '../../lib/events/types';

interface DayDetailPanelProps {
  details: DayDetails;
  events: EventOccurrence[];
  onAddEventForDate: () => void;
  note: string;
  onSaveNote: (content: string) => void;
}

export function DayDetailPanel({
  details,
  events,
  onAddEventForDate,
  note,
  onSaveNote,
}: DayDetailPanelProps) {
  const [noteDraft, setNoteDraft] = useState(note);
  const [noteStatus, setNoteStatus] = useState<'saved' | 'deleted' | null>(null);
  const isNoteDirty = noteDraft.trim() !== note.trim();

  useEffect(() => {
    setNoteDraft(note);
    setNoteStatus(null);
  }, [note, details.solar.iso]);
  const { solar, lunar, canChi, quality, hours, solarTerm, directions, conflictingAges, holidays, truc, star28, advice } =
    details;

  return (
    <aside className="flex flex-col rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 shadow-sm sm:p-6 dark:ring-1 dark:ring-white/5">
      <div key={solar.iso} className="animate-ui-fade flex flex-1 flex-col gap-4">
        <div className="flex items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-bronze-text)]">
              {solar.weekday} · Tháng {solar.month}/{solar.year}
            </p>
            <div className="mt-1.5 flex items-center gap-4">
              <span className="tabular-nums font-display text-6xl font-bold leading-none text-[var(--accent-vermilion)]">
                {solar.day}
              </span>
              <div className="border-l border-[var(--border-subtle)] pl-4">
                <p className="text-xs font-medium text-[var(--text-secondary)]">Âm lịch</p>
                <p className="tabular-nums font-display text-2xl font-bold text-[var(--text-primary)]">
                  {lunar.day}/{lunar.month}
                  {lunar.isLeap && (
                    <span className="ml-1.5 rounded-md bg-[var(--accent-vermilion)]/12 px-1.5 py-0.5 font-sans text-xs font-semibold text-[var(--accent-vermilion)]">
                      Nhuận
                    </span>
                  )}
                </p>
              </div>
            </div>
          </div>

          <span
            className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${
              quality.isHoangDao
                ? 'bg-[var(--good-day)]/15 text-[var(--good-day)]'
                : 'bg-[var(--bad-day)]/15 text-[var(--bad-day)]'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            {quality.isHoangDao ? 'Hoàng Đạo' : 'Hắc Đạo'}
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5 text-xs">
          <span className="rounded-lg bg-[var(--bg-muted)] px-2.5 py-1 font-medium text-[var(--text-primary)]">
            Năm {canChi.year}
          </span>
          <span className="rounded-lg bg-[var(--bg-muted)] px-2.5 py-1 font-medium text-[var(--text-primary)]">
            Tháng {canChi.month}
          </span>
          <span className="rounded-lg bg-[var(--bg-muted)] px-2.5 py-1 font-medium text-[var(--text-primary)]">
            Ngày {canChi.day}
          </span>
        </div>

        {(holidays.length > 0 || events.length > 0) && (
          <div className="space-y-2">
            {holidays.map((h) => (
              <div
                key={h.name}
                className="flex items-center gap-2 rounded-xl border border-[var(--accent-vermilion)]/30 bg-[var(--accent-vermilion)]/10 px-3.5 py-2.5 text-sm font-medium text-[var(--accent-vermilion)]"
              >
                <PartyPopper className="h-4 w-4 shrink-0" />
                <span>{h.name}</span>
              </div>
            ))}
            {events.map((occ) => (
              <div
                key={occ.event.id}
                className="rounded-xl border border-[var(--accent-bronze)]/40 bg-[var(--bg-muted)] px-3.5 py-2.5 text-sm"
              >
                <div className="flex items-center gap-2 font-semibold text-[var(--text-primary)]">
                  <Pin className="h-4 w-4 shrink-0 text-[var(--accent-vermilion)]" />
                  <span>{occ.event.title}</span>
                </div>
                {occ.adjustedFromDay30 && (
                  <p className="mt-1 pl-6 text-xs text-[var(--text-secondary)]">
                    Tháng thiếu 29 ngày — tự động nhắc vào ngày 29 Âm lịch.
                  </p>
                )}
              </div>
            ))}
          </div>
        )}

        <button
          onClick={onAddEventForDate}
          className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--accent-bronze)] px-4 py-2 text-sm font-medium text-[var(--accent-vermilion)] transition-[background-color,transform] duration-150 hover:bg-[var(--bg-muted)] active:scale-[0.98] cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Thêm sự kiện Âm lịch cho ngày {lunar.day}/{lunar.month}
        </button>

        <div className="grid grid-cols-1 gap-3.5 rounded-xl bg-[var(--bg-paper)] p-4 text-sm sm:grid-cols-2">
          <div>
            <p className="text-xs text-[var(--text-secondary)]">Tiết khí</p>
            <p className="mt-0.5 font-semibold">{solarTerm}</p>
          </div>
          <div>
            <p className="text-xs text-[var(--text-secondary)]">Sao ngày</p>
            <p className="mt-0.5 font-semibold">{quality.starName}</p>
          </div>
          <div className="flex items-start gap-2">
            <Compass className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-bronze-text)]" />
            <div>
              <p className="text-xs text-[var(--text-secondary)]">Hướng xuất hành</p>
              <p className="mt-0.5 text-xs font-medium leading-relaxed">
                Hỷ Thần: <strong>{directions.hyThan}</strong> · Tài Thần:{' '}
                <strong>{directions.taiThan}</strong>
              </p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <Users className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-bronze-text)]" />
            <div>
              <p className="text-xs text-[var(--text-secondary)]">Tuổi xung</p>
              <p className="mt-0.5 text-xs font-medium leading-relaxed">
                {conflictingAges.join(', ')}
              </p>
            </div>
          </div>
          <div>
            <p className="text-xs text-[var(--text-secondary)]">Trực ngày</p>
            <p className="mt-0.5 font-semibold">
              Trực {truc.name}
              <span
                className={`ml-1.5 rounded-md px-1.5 py-0.5 text-[11px] font-medium ${
                  truc.rating === 'good'
                    ? 'bg-[var(--good-day)]/15 text-[var(--good-day)]'
                    : truc.rating === 'bad'
                    ? 'bg-[var(--bad-day)]/15 text-[var(--bad-day)]'
                    : 'bg-[var(--bg-muted)] text-[var(--text-secondary)]'
                }`}
              >
                {truc.rating === 'good' ? 'Tốt' : truc.rating === 'bad' ? 'Xấu' : 'Bình'}
              </span>
            </p>
          </div>
          <div className="flex items-start gap-2">
            <Star className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-bronze-text)]" />
            <div>
              <p className="text-xs text-[var(--text-secondary)]">Nhị thập bát tú</p>
              <p className="mt-0.5 text-xs font-medium leading-relaxed">
                <strong>Sao {star28.name}</strong> · {star28.summary}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-paper)] p-3.5 text-xs sm:grid-cols-2">
          <div>
            <p className="mb-1.5 flex items-center gap-1.5 font-semibold text-[var(--good-day)]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Việc nên làm
            </p>
            <ul className="space-y-1 text-[var(--text-secondary)]">
              {advice.shouldDo.slice(0, 4).map((item) => (
                <li key={item}>• {item}</li>
              ))}
            </ul>
          </div>
          <div>
            <p className="mb-1.5 flex items-center gap-1.5 font-semibold text-[var(--bad-day)]">
              <XCircle className="h-3.5 w-3.5" />
              Việc cần kiêng
            </p>
            <ul className="space-y-1 text-[var(--text-secondary)]">
              {advice.avoid.slice(0, 4).map((item) => (
                <li key={item}>• {item}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-paper)] p-3.5 text-xs">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 font-semibold text-[var(--text-secondary)]">
              <StickyNote className="h-3.5 w-3.5 text-[var(--accent-bronze-text)]" />
              Ghi chú nhanh cho ngày {solar.day}/{solar.month}
            </span>
            {noteStatus && (
              <span className="font-semibold text-[var(--good-day)]">
                {noteStatus === 'deleted' ? 'Đã xóa' : 'Đã lưu'}
              </span>
            )}
          </div>
          <textarea
            rows={2}
            value={noteDraft}
            onChange={(e) => {
              setNoteDraft(e.target.value);
              setNoteStatus(null);
            }}
            placeholder="Viết ghi chú riêng cho ngày này (tự lưu cục bộ trên trình duyệt)..."
            className="w-full resize-none rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-[var(--accent-vermilion)] focus:outline-none"
          />
          <div className="mt-2 flex items-center justify-end gap-2">
            {note && (
              <button
                type="button"
                onClick={() => {
                  setNoteDraft('');
                  onSaveNote('');
                  setNoteStatus('deleted');
                }}
                className="rounded-lg border border-[var(--border-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--bad-day)] cursor-pointer"
              >
                Xóa ghi chú
              </button>
            )}
            <button
              type="button"
              disabled={!isNoteDirty}
              onClick={() => {
                onSaveNote(noteDraft);
                setNoteStatus(noteDraft.trim() ? 'saved' : 'deleted');
              }}
              className="rounded-lg bg-[var(--accent-vermilion)] px-3 py-1 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
            >
              Lưu ghi chú
            </button>
          </div>
        </div>

        <div className="mt-auto pt-1">
          <div className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)]">
            <Clock className="h-3.5 w-3.5 text-[var(--accent-bronze-text)]" />
            <span>Giờ Hoàng Đạo trong ngày</span>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {hours
              .filter((h) => h.isHoangDao)
              .map((h) => (
                <div
                  key={h.chi}
                  className="rounded-xl border border-[var(--good-day)]/25 bg-[var(--good-day)]/10 px-3 py-2 text-xs"
                >
                  <span className="font-semibold text-[var(--good-day)]">Giờ {h.chi}</span>
                  <p className="tabular-nums mt-0.5 text-xs text-[var(--text-secondary)]">
                    {h.range}
                  </p>
                </div>
              ))}
          </div>
        </div>
      </div>
    </aside>
  );
}
