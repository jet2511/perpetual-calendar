import { FormEvent, useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { EventCategory, LunarEvent } from '../../lib/events/types';
import { Select } from '../ui/Select';

interface EventFormModalProps {
  initial?: Partial<LunarEvent>;
  onClose: () => void;
  onSave: (data: Omit<LunarEvent, 'id' | 'createdAt'>) => void;
}

const CATEGORIES: { value: EventCategory; label: string }[] = [
  { value: 'gio', label: 'Ngày Giỗ' },
  { value: 'sinh-nhat', label: 'Sinh Nhật' },
  { value: 'cong-viec', label: 'Công Việc' },
  { value: 'khac', label: 'Khác' },
];

const REMINDER_OPTIONS: { value: number; label: string }[] = [
  { value: 0, label: 'Đúng ngày' },
  { value: 1, label: 'Trước 1 ngày' },
  { value: 3, label: 'Trước 3 ngày' },
  { value: 7, label: 'Trước 7 ngày' },
];

const FIELD_CLASS =
  'mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-paper)] px-3.5 py-2 text-base text-[var(--text-primary)] transition-[border-color,box-shadow] duration-150 hover:border-[var(--accent-bronze)] focus:border-[var(--accent-vermilion)] focus:ring-2 focus:ring-[var(--accent-vermilion)]/20 focus:outline-none sm:text-sm';

export function EventFormModal({ initial, onClose, onSave }: EventFormModalProps) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [category, setCategory] = useState<EventCategory>(initial?.category ?? 'gio');
  const [calendarType, setCalendarType] = useState<'lunar' | 'solar'>(
    initial?.calendarType ?? 'lunar'
  );
  const [day, setDay] = useState(String(initial?.day ?? 1));
  const [month, setMonth] = useState(String(initial?.month ?? 1));
  const [isLeapMonth, setIsLeapMonth] = useState(initial?.isLeapMonth ?? false);
  const [reminderDaysBefore, setReminderDaysBefore] = useState(
    initial?.reminderDaysBefore ?? 1
  );
  const [note, setNote] = useState(initial?.note ?? '');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const dayNum = Number(day);
    const monthNum = Number(month);
    if (
      !title.trim() ||
      !Number.isInteger(dayNum) ||
      !Number.isInteger(monthNum) ||
      dayNum < 1 ||
      monthNum < 1
    ) {
      return;
    }
    onSave({
      title: title.trim(),
      category,
      calendarType,
      day: dayNum,
      month: monthNum,
      isLeapMonth: calendarType === 'lunar' ? isLeapMonth : false,
      reminderDaysBefore,
      note: note.trim() || undefined,
    });
  };

  return (
    <div
      className="animate-ui-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="event-modal-title"
        className="animate-ui-modal w-full max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 shadow-xl sm:p-6 dark:ring-1 dark:ring-white/10"
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 id="event-modal-title" className="font-display text-xl font-bold">
            {initial?.id ? 'Sửa Sự Kiện' : 'Thêm Sự Kiện Lặp Hàng Năm'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="flex h-11 w-11 items-center justify-center rounded-xl text-[var(--text-secondary)] transition-[background-color,color,transform] duration-150 hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)] active:scale-95 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-sm">
          <label className="block">
            <span className="text-xs font-medium text-[var(--text-secondary)]">
              Tên sự kiện <span className="text-[var(--accent-vermilion)]">*</span>
            </span>
            <input
              required
              autoFocus
              placeholder="Ví dụ: Giỗ Ông Nội, Sinh nhật Mẹ..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={FIELD_CLASS}
            />
          </label>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <span className="block text-xs font-medium text-[var(--text-secondary)]">
                Phân loại
              </span>
              <Select
                ariaLabel="Phân loại"
                value={category}
                options={CATEGORIES}
                onChange={setCategory}
                className="mt-1.5"
              />
            </div>

            <div>
              <span className="block text-xs font-medium text-[var(--text-secondary)]">
                Loại lịch
              </span>
              <div className="mt-1.5 grid min-h-[44px] grid-cols-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-1">
                <button
                  type="button"
                  aria-pressed={calendarType === 'lunar'}
                  onClick={() => setCalendarType('lunar')}
                  className={`rounded-lg text-xs font-semibold transition-[background-color,color,box-shadow] duration-150 cursor-pointer ${
                    calendarType === 'lunar'
                      ? 'bg-[var(--bg-card)] text-[var(--accent-vermilion)] shadow-xs'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  Âm lịch
                </button>
                <button
                  type="button"
                  aria-pressed={calendarType === 'solar'}
                  onClick={() => setCalendarType('solar')}
                  className={`rounded-lg text-xs font-semibold transition-[background-color,color,box-shadow] duration-150 cursor-pointer ${
                    calendarType === 'solar'
                      ? 'bg-[var(--bg-card)] text-[var(--accent-vermilion)] shadow-xs'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  Dương lịch
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs font-medium text-[var(--text-secondary)]">Ngày</span>
              <input
                type="number"
                inputMode="numeric"
                required
                min={1}
                max={calendarType === 'lunar' ? 30 : 31}
                value={day}
                onChange={(e) => setDay(e.target.value)}
                className={`tabular-nums ${FIELD_CLASS}`}
              />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-[var(--text-secondary)]">Tháng</span>
              <input
                type="number"
                inputMode="numeric"
                required
                min={1}
                max={12}
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                className={`tabular-nums ${FIELD_CLASS}`}
              />
            </label>
          </div>

          {calendarType === 'lunar' && (
            <label className="flex min-h-[44px] items-center gap-2.5 text-xs font-medium text-[var(--text-secondary)] cursor-pointer">
              <input
                type="checkbox"
                checked={isLeapMonth}
                onChange={(e) => setIsLeapMonth(e.target.checked)}
                className="h-4 w-4 rounded accent-[var(--accent-vermilion)] cursor-pointer"
              />
              Ưu tiên tháng Nhuận (nếu năm đó có tháng nhuận)
            </label>
          )}

          <div>
            <span className="block text-xs font-medium text-[var(--text-secondary)]">
              Nhắc trước (khi xuất file .ics)
            </span>
            <Select
              ariaLabel="Nhắc trước"
              value={reminderDaysBefore}
              options={REMINDER_OPTIONS}
              onChange={setReminderDaysBefore}
              className="mt-1.5"
            />
          </div>

          <label className="block">
            <span className="text-xs font-medium text-[var(--text-secondary)]">Ghi chú</span>
            <textarea
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Ghi chú thêm..."
              className={FIELD_CLASS}
            />
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-paper)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] transition-[background-color,transform] duration-150 hover:bg-[var(--bg-muted)] active:scale-[0.97] cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="min-h-[44px] rounded-xl bg-[var(--accent-vermilion)] px-5 py-2 text-sm font-semibold text-white transition-[opacity,transform] duration-150 hover:opacity-90 active:scale-[0.97] cursor-pointer"
            >
              Lưu Sự Kiện
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
