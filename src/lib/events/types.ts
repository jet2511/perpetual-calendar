export type EventCategory = 'gio' | 'sinh-nhat' | 'cong-viec' | 'khac';

export interface LunarEvent {
  id: string;
  title: string;
  category: EventCategory;
  calendarType: 'lunar' | 'solar';
  day: number;
  month: number;
  isLeapMonth: boolean;
  reminderDaysBefore: number;
  note?: string;
  createdAt: string;
  updatedAt?: string;
  deletedAt?: string;
}

export interface EventOccurrence {
  event: LunarEvent;
  lunarYear: number;
  solarDate: { day: number; month: number; year: number };
  adjustedFromDay30: boolean;
  isoDate: string;
  daysUntil: number;
}
