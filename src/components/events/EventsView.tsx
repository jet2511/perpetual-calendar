import { ChangeEvent, useRef, useState } from 'react';
import { CalendarPlus, Download, Pencil, Plus, Trash2, Upload } from 'lucide-react';
import { generateICS } from '../../lib/events/ics';
import { parseImportedEventsJson } from '../../lib/events/storage';
import { EventOccurrence, LunarEvent } from '../../lib/events/types';

interface EventsViewProps {
  events: LunarEvent[];
  upcomingOccurrences: EventOccurrence[];
  onOpenNewModal: () => void;
  onEditEvent: (event: LunarEvent) => void;
  onDeleteEvent: (id: string) => void;
  onImportEvents: (events: LunarEvent[]) => void;
  onJumpToDate: (date: Date) => void;
}

function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function EventsView({
  events,
  upcomingOccurrences,
  onOpenNewModal,
  onEditEvent,
  onDeleteEvent,
  onImportEvents,
  onJumpToDate,
}: EventsViewProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<'all' | LunarEvent['category']>('all');

  const CATEGORY_LABELS: Record<LunarEvent['category'], string> = {
    gio: 'Ngày Giỗ',
    'sinh-nhat': 'Sinh Nhật',
    'cong-viec': 'Công Việc',
    khac: 'Khác',
  };

  const filteredOccurrences =
    categoryFilter === 'all'
      ? upcomingOccurrences
      : upcomingOccurrences.filter((o) => o.event.category === categoryFilter);

  const handleExportIcs = () => {
    const ics = generateICS(events, new Date().getFullYear(), 5);
    downloadFile(ics, 'su-kien-am-lich-5-nam.ics', 'text/calendar;charset=utf-8');
    setStatusMsg('Đã xuất file .ics (quy đổi sẵn 5 năm tới) để nhập vào Google/Apple Calendar.');
  };

  const handleExportJson = () => {
    downloadFile(
      JSON.stringify(events, null, 2),
      'lich-van-nien-backup.json',
      'application/json'
    );
    setStatusMsg('Đã sao lưu danh sách sự kiện ra file JSON.');
  };

  const handleImportJson = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseImportedEventsJson(text);
      onImportEvents(parsed);
      setStatusMsg(`Đã khôi phục ${parsed.length} sự kiện từ JSON.`);
    } catch {
      setStatusMsg('File JSON không hợp lệ.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif-display text-2xl font-bold">Sự Kiện Âm Lịch Của Tôi</h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Lưu trữ cục bộ trên trình duyệt · Xuất .ics để nhận nhắc nhở trên điện thoại
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onOpenNewModal}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-vermilion)] px-3.5 py-2 text-xs font-semibold text-white hover:opacity-90 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Thêm sự kiện
          </button>
          <button
            onClick={handleExportIcs}
            disabled={events.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs font-semibold disabled:opacity-40 cursor-pointer"
          >
            <CalendarPlus className="h-4 w-4 text-[var(--accent-bronze)]" />
            Xuất .ICS (5 năm)
          </button>
          <button
            onClick={handleExportJson}
            disabled={events.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs font-semibold disabled:opacity-40 cursor-pointer"
          >
            <Download className="h-4 w-4" />
            JSON
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs font-semibold cursor-pointer"
          >
            <Upload className="h-4 w-4" />
            Khôi phục
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportJson}
            className="hidden"
          />
        </div>
      </div>

      {statusMsg && (
        <div className="rounded-xl border border-[var(--accent-bronze)]/40 bg-[var(--bg-muted)] px-4 py-2.5 text-xs font-medium">
          {statusMsg}
        </div>
      )}

      {events.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {(['all', 'gio', 'sinh-nhat', 'cong-viec', 'khac'] as const).map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-[var(--accent-vermilion)] text-white'
                  : 'border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {cat === 'all' ? 'Tất cả' : CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>
      )}

      {filteredOccurrences.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-card)] p-10 text-center">
          <p className="font-serif-display text-lg font-semibold">Chưa có sự kiện nào</p>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Thêm ngày giỗ, sinh nhật Âm lịch hoặc ngày kỷ niệm để theo dõi đếm ngược hàng năm.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredOccurrences.map((occ) => {
            const { event, solarDate, daysUntil, adjustedFromDay30 } = occ;
            const countdownLabel =
              daysUntil === 0
                ? 'Hôm nay'
                : daysUntil === 1
                ? 'Ngày mai'
                : `Còn ${daysUntil} ngày`;

            return (
              <div
                key={event.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 shadow-xs dark:ring-1 dark:ring-white/5"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="tabular-nums rounded-full bg-[var(--accent-vermilion)]/15 px-2.5 py-0.5 text-xs font-bold text-[var(--accent-vermilion)]">
                      {countdownLabel}
                    </span>
                    <span className="rounded-full bg-[var(--bg-muted)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
                      {CATEGORY_LABELS[event.category]}
                    </span>
                    <h3 className="font-semibold text-[var(--text-primary)]">{event.title}</h3>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {event.calendarType === 'lunar'
                      ? `Âm lịch: ${event.day}/${event.month}${event.isLeapMonth ? ' Nhuận' : ''}`
                      : `Dương lịch: ${event.day}/${event.month}`}{' '}
                    → Lần tới:{' '}
                    <button
                      onClick={() =>
                        onJumpToDate(
                          new Date(solarDate.year, solarDate.month - 1, solarDate.day)
                        )
                      }
                      className="font-semibold text-[var(--accent-vermilion)] underline cursor-pointer"
                    >
                      {solarDate.day}/{solarDate.month}/{solarDate.year}
                    </button>
                    {adjustedFromDay30 && ' (Tháng thiếu, nhắc ngày 29)'}
                  </p>
                  {event.note && (
                    <p className="text-xs italic text-[var(--text-secondary)]">{event.note}</p>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => onEditEvent(event)}
                    aria-label="Sửa sự kiện"
                    className="flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => onDeleteEvent(event.id)}
                    aria-label="Xóa sự kiện"
                    className="flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--accent-vermilion)] cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
