import { FormEvent, useState } from 'react';
import { X } from 'lucide-react';
import { EventCategory, LunarEvent } from '../../lib/events/types';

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

export function EventFormModal({ initial, onClose, onSave }: EventFormModalProps) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [category, setCategory] = useState<EventCategory>(initial?.category ?? 'gio');
  const [calendarType, setCalendarType] = useState<'lunar' | 'solar'>(
    initial?.calendarType ?? 'lunar'
  );
  const [day, setDay] = useState(initial?.day ?? 1);
  const [month, setMonth] = useState(initial?.month ?? 1);
  const [isLeapMonth, setIsLeapMonth] = useState(initial?.isLeapMonth ?? false);
  const [reminderDaysBefore, setReminderDaysBefore] = useState(
    initial?.reminderDaysBefore ?? 1
  );
  const [note, setNote] = useState(initial?.note ?? '');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSave({
      title: title.trim(),
      category,
      calendarType,
      day,
      month,
      isLeapMonth: calendarType === 'lunar' ? isLeapMonth : false,
      reminderDaysBefore,
      note: note.trim() || undefined,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-serif-display text-xl font-bold">
            {initial?.id ? 'Sửa Sự Kiện' : 'Thêm Sự Kiện Lặp Hàng Năm'}
          </h3>
          <button
            onClick={onClose}
            aria-label="Đóng"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5 text-sm">
          <label className="block">
            <span className="text-xs font-medium text-[var(--text-secondary)]">Tên sự kiện</span>
            <input
              required
              placeholder="Ví dụ: Giỗ Ông Nội, Sinh nhật Mẹ..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-paper)] px-3 py-2 text-base sm:text-sm"
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs font-medium text-[var(--text-secondary)]">Phân loại</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as EventCategory)}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-paper)] px-3 py-2 text-base sm:text-sm"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-xs font-medium text-[var(--text-secondary)]">Loại lịch</span>
              <select
                value={calendarType}
                onChange={(e) => setCalendarType(e.target.value as 'lunar' | 'solar')}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-paper)] px-3 py-2 text-base sm:text-sm"
              >
                <option value="lunar">Âm lịch</option>
                <option value="solar">Dương lịch</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs font-medium text-[var(--text-secondary)]">Ngày</span>
              <input
                type="number"
                min={1}
                max={calendarType === 'lunar' ? 30 : 31}
                value={day}
                onChange={(e) => setDay(Number(e.target.value))}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-paper)] px-3 py-2 text-base sm:text-sm"
              />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-[var(--text-secondary)]">Tháng</span>
              <input
                type="number"
                min={1}
                max={12}
                value={month}
                onChange={(e) => setMonth(Number(e.target.value))}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-paper)] px-3 py-2 text-base sm:text-sm"
              />
            </label>
          </div>

          {calendarType === 'lunar' && (
            <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <input
                type="checkbox"
                checked={isLeapMonth}
                onChange={(e) => setIsLeapMonth(e.target.checked)}
              />
              Ưu tiên tháng Nhuận (nếu năm đó có tháng nhuận)
            </label>
          )}

          <label className="block">
            <span className="text-xs font-medium text-[var(--text-secondary)]">
              Nhắc trước (khi xuất file .ics)
            </span>
            <select
              value={reminderDaysBefore}
              onChange={(e) => setReminderDaysBefore(Number(e.target.value))}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-paper)] px-3 py-2 text-base sm:text-sm"
            >
              <option value={0}>Đúng ngày</option>
              <option value={1}>Trước 1 ngày</option>
              <option value={3}>Trước 3 ngày</option>
              <option value={7}>Trước 7 ngày</option>
            </select>
          </label>

          <label className="block">
            <span className="text-xs font-medium text-[var(--text-secondary)]">Ghi chú</span>
            <textarea
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Ghi chú thêm..."
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-paper)] px-3 py-2 text-base sm:text-sm"
            />
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-xl border border-[var(--border-subtle)] px-4 py-2 text-xs font-semibold cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="min-h-[44px] rounded-xl bg-[var(--accent-vermilion)] px-4 py-2 text-xs font-semibold text-white hover:opacity-90 cursor-pointer"
            >
              Lưu Sự Kiện
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
