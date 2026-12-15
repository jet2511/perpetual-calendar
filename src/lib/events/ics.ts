import { resolveEventOccurrences } from './resolver';
import { LunarEvent } from './types';

function escapeIcsText(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
}

function toIcsDate(day: number, month: number, year: number): string {
  return `${year}${String(month).padStart(2, '0')}${String(day).padStart(2, '0')}`;
}

export function generateICS(
  events: LunarEvent[],
  startYear: number = new Date().getFullYear(),
  yearsAhead = 5
): string {
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Lich Van Nien VN//Lunar Events//VI',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
  ];

  for (const event of events) {
    const occurrences = resolveEventOccurrences(event, startYear, yearsAhead);
    for (const occ of occurrences) {
      const dtStart = toIcsDate(occ.solarDate.day, occ.solarDate.month, occ.solarDate.year);
      const nextDate = new Date(occ.solarDate.year, occ.solarDate.month - 1, occ.solarDate.day + 1);
      const dtEnd = toIcsDate(
        nextDate.getDate(),
        nextDate.getMonth() + 1,
        nextDate.getFullYear()
      );
      const lunarLabel =
        event.calendarType === 'lunar'
          ? `Âm lịch: ${event.day}/${event.month}${event.isLeapMonth ? ' (Nhuận)' : ''}${
              occ.adjustedFromDay30 ? ' (Tháng thiếu, nhắc ngày 29)' : ''
            }`
          : `Dương lịch: ${event.day}/${event.month}`;

      const description = event.note
        ? `${escapeIcsText(lunarLabel)}\\n${escapeIcsText(event.note)}`
        : escapeIcsText(lunarLabel);

      lines.push('BEGIN:VEVENT');
      lines.push(`UID:${event.id}-${occ.lunarYear}@lichvannien.local`);
      lines.push(`DTSTART;VALUE=DATE:${dtStart}`);
      lines.push(`DTEND;VALUE=DATE:${dtEnd}`);
      lines.push(`SUMMARY:${escapeIcsText(event.title)}`);
      lines.push(`DESCRIPTION:${description}`);

      if (event.reminderDaysBefore >= 0) {
        const triggerHours = event.reminderDaysBefore * 24;
        lines.push('BEGIN:VALARM');
        lines.push('ACTION:DISPLAY');
        lines.push(`DESCRIPTION:Nhắc nhở: ${escapeIcsText(event.title)}`);
        lines.push(`TRIGGER:-PT${triggerHours === 0 ? 1 : triggerHours}H`);
        lines.push('END:VALARM');
      }
      lines.push('END:VEVENT');
    }
  }

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}
