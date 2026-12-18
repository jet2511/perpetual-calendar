import { ChangeEvent, useEffect, useRef, useState } from 'react';
import { Bell, BellOff, CalendarPlus, Download, Pencil, Plus, Trash2, Upload, X } from 'lucide-react';
import { generateICS } from '../../lib/events/ics';
import { createBackupPayload, parseBackupJson } from '../../lib/backup/backup';
import { EventOccurrence, LunarEvent } from '../../lib/events/types';
import { QuickNotesMap } from '../../lib/notes/types';
import { ConfirmDialog } from '../ui/ConfirmDialog';

interface EventsViewProps {
  events: LunarEvent[];
  notesMap: QuickNotesMap;
  upcomingOccurrences: EventOccurrence[];
  onOpenNewModal: () => void;
  onEditEvent: (event: LunarEvent) => void;
  onDeleteEvent: (id: string) => void;
  onImportEvents: (events: LunarEvent[]) => void;
  onImportNotes: (notes: QuickNotesMap) => void;
  onJumpToDate: (date: Date) => void;
  notificationsEnabled: boolean;
  onToggleNotifications: () => Promise<{ ok: boolean; message: string }>;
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
  notesMap,
  upcomingOccurrences,
  onOpenNewModal,
  onEditEvent,
  onDeleteEvent,
  onImportEvents,
  onImportNotes,
  onJumpToDate,
  notificationsEnabled,
  onToggleNotifications,
}: EventsViewProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<'all' | LunarEvent['category']>('all');
  const [pendingDelete, setPendingDelete] = useState<LunarEvent | null>(null);

  useEffect(() => {
    if (!statusMsg) return;
    const timer = window.setTimeout(() => setStatusMsg(null), 5000);
    return () => window.clearTimeout(timer);
  }, [statusMsg]);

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
    const payload = createBackupPayload(events, notesMap);
    downloadFile(
      JSON.stringify(payload, null, 2),
      'lich-van-nien-backup-v2.json',
      'application/json'
    );
    setStatusMsg('Đã sao lưu toàn bộ sự kiện và ghi chú ra file JSON.');
  };

  const handleImportJson = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseBackupJson(text);
      onImportEvents(parsed.events);
      if (Object.keys(parsed.notes).length > 0) {
        onImportNotes(parsed.notes);
      }
      const noteCount = Object.keys(parsed.notes).length;
      setStatusMsg(
        `Đã khôi phục ${parsed.events.length} sự kiện${
          noteCount > 0 ? ` và ${noteCount} ghi chú` : ''
        } từ JSON.`
      );
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'File JSON không hợp lệ.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold">Sự Kiện Âm Lịch Của Tôi</h2>
          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
            Lưu trữ cục bộ trên trình duyệt · Xuất .ics để nhận nhắc nhở trên điện thoại
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onOpenNewModal}
            className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-vermilion)] px-4 py-2 text-sm font-semibold text-white transition-[opacity,transform] duration-150 hover:opacity-90 active:scale-[0.97] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Thêm sự kiện
          </button>
          <button
            onClick={handleExportIcs}
            disabled={events.length === 0}
            className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-2 text-xs font-semibold transition-[border-color,background-color,transform] duration-150 hover:border-[var(--accent-bronze)] hover:bg-[var(--bg-muted)] active:scale-[0.97] disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
          >
            <CalendarPlus className="h-4 w-4 text-[var(--accent-bronze-text)]" />
            Xuất .ICS (5 năm)
          </button>
          <button
            onClick={async () => {
              const res = await onToggleNotifications();
              setStatusMsg(res.message);
            }}
            className={`min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-[border-color,background-color,transform] duration-150 active:scale-[0.97] cursor-pointer ${
              notificationsEnabled
                ? 'border-[var(--good-day)]/40 bg-[var(--good-day)]/10 text-[var(--good-day)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-card)] hover:border-[var(--accent-bronze)] hover:bg-[var(--bg-muted)]'
            }`}
          >
            {notificationsEnabled ? <Bell className="h-4 w-4" /> : <BellOff className="h-4 w-4" />}
            {notificationsEnabled ? 'Đang bật nhắc' : 'Bật nhắc nhở'}
          </button>
          <button
            onClick={handleExportJson}
            disabled={events.length === 0 && Object.keys(notesMap).length === 0}
            className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-2 text-xs font-semibold transition-[border-color,background-color,transform] duration-150 hover:border-[var(--accent-bronze)] hover:bg-[var(--bg-muted)] active:scale-[0.97] disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
          >
            <Download className="h-4 w-4" />
            Sao lưu JSON
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-2 text-xs font-semibold transition-[border-color,background-color,transform] duration-150 hover:border-[var(--accent-bronze)] hover:bg-[var(--bg-muted)] active:scale-[0.97] cursor-pointer"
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
        <div
          role="status"
          aria-live="polite"
          className="animate-ui-fade flex items-center justify-between gap-3 rounded-xl border border-[var(--accent-bronze)]/40 bg-[var(--bg-muted)] px-4 py-2.5 text-xs font-medium"
        >
          <span>{statusMsg}</span>
          <button
            type="button"
            onClick={() => setStatusMsg(null)}
            aria-label="Đóng thông báo"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {events.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {(['all', 'gio', 'sinh-nhat', 'cong-viec', 'khac'] as const).map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              aria-pressed={categoryFilter === cat}
              className={`min-h-[40px] rounded-xl px-3.5 py-1.5 text-xs font-medium transition-[background-color,color,border-color,transform] duration-150 active:scale-[0.97] cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-[var(--accent-vermilion)] text-white shadow-xs'
                  : 'border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:border-[var(--accent-bronze)] hover:text-[var(--text-primary)]'
              }`}
            >
              {cat === 'all' ? 'Tất cả' : CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>
      )}

      {filteredOccurrences.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-card)] p-10 text-center">
          <p className="font-display text-lg font-semibold">Chưa có sự kiện nào</p>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Thêm ngày giỗ, sinh nhật Âm lịch hoặc ngày kỷ niệm để theo dõi đếm ngược hàng năm.
          </p>
        </div>
      ) : (
        <div
          className={`grid grid-cols-1 gap-3 ${
            filteredOccurrences.length > 1 ? 'lg:grid-cols-2' : ''
          }`}
        >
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
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 shadow-xs transition-[border-color,box-shadow] duration-150 hover:border-[var(--accent-bronze)]/60 hover:shadow-sm dark:ring-1 dark:ring-white/5"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="tabular-nums rounded-full bg-[var(--accent-vermilion)]/15 px-2.5 py-0.5 text-xs font-bold text-[var(--accent-vermilion)]">
                      {countdownLabel}
                    </span>
                    <span className="rounded-full bg-[var(--bg-muted)] px-2.5 py-0.5 text-xs font-medium text-[var(--text-secondary)]">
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
                      className="font-semibold text-[var(--accent-vermilion)] underline underline-offset-2 cursor-pointer"
                    >
                      {solarDate.day}/{solarDate.month}/{solarDate.year}
                    </button>
                    {adjustedFromDay30 && ' (Tháng thiếu, nhắc ngày 29)'}
                  </p>
                  {event.note && (
                    <p className="text-xs italic text-[var(--text-secondary)]">{event.note}</p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onEditEvent(event)}
                    aria-label={`Sửa sự kiện ${event.title}`}
                    className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-subtle)] text-[var(--text-secondary)] transition-[border-color,color,background-color,transform] duration-150 hover:border-[var(--accent-bronze)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)] active:scale-95 cursor-pointer"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setPendingDelete(event)}
                    aria-label={`Xóa sự kiện ${event.title}`}
                    className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-subtle)] text-[var(--text-secondary)] transition-[border-color,color,background-color,transform] duration-150 hover:border-[var(--accent-vermilion)]/50 hover:bg-[var(--accent-vermilion)]/10 hover:text-[var(--accent-vermilion)] active:scale-95 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Xóa sự kiện?"
        description={
          pendingDelete
            ? `Bạn có chắc muốn xóa "${pendingDelete.title}"? Hành động này không thể hoàn tác.`
            : ''
        }
        confirmLabel="Xóa sự kiện"
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) {
            onDeleteEvent(pendingDelete.id);
            setStatusMsg(`Đã xóa sự kiện "${pendingDelete.title}".`);
          }
          setPendingDelete(null);
        }}
      />
    </div>
  );
}
