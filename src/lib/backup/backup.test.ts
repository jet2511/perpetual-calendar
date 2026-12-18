import { describe, expect, it } from 'vitest';
import { createBackupPayload, parseBackupJson } from './backup';

describe('backup v2', () => {
  it('parses both legacy v1 array and v2 object payloads', () => {
    const v1Json = JSON.stringify([
      {
        id: '1',
        title: 'Giỗ',
        category: 'gio',
        calendarType: 'lunar',
        day: 15,
        month: 7,
        isLeapMonth: false,
        reminderDaysBefore: 1,
        createdAt: '2026-01-01',
      },
    ]);
    const parsedV1 = parseBackupJson(v1Json);
    expect(parsedV1.events).toHaveLength(1);
    expect(parsedV1.notes).toEqual({});

    const v2Json = JSON.stringify(
      createBackupPayload(parsedV1.events, {
        '2026-12-18': { isoDate: '2026-12-18', content: 'Test', updatedAt: '2026-12-18' },
      })
    );
    const parsedV2 = parseBackupJson(v2Json);
    expect(parsedV2.events).toHaveLength(1);
    expect(parsedV2.notes['2026-12-18']?.content).toBe('Test');
  });

  it('throws on invalid JSON or unsupported backup schema', () => {
    expect(() => parseBackupJson('not-json')).toThrow();
    expect(() => parseBackupJson('{"version":2}')).toThrow('Định dạng file sao lưu JSON không hợp lệ.');
    expect(() => parseBackupJson('"hello"')).toThrow('Định dạng file sao lưu JSON không hợp lệ.');
  });

  it('throws when v2 backup contains malformed notes field', () => {
    expect(() => parseBackupJson('{"version":2,"events":[],"notes":"invalid"}')).toThrow(
      'Định dạng ghi chú trong file sao lưu JSON không hợp lệ.'
    );
  });
});
