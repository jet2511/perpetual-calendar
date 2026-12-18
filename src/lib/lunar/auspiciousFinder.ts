import { DayDetails, getDayDetails } from './index';
import { HourInfo } from './astrology';

export type AuspiciousPurpose =
  | 'cuoi-hoi'
  | 'khai-truong'
  | 'dong-tho'
  | 'nhap-trach'
  | 'xuat-hanh'
  | 'ky-hop-dong';

export const PURPOSE_OPTIONS: {
  id: AuspiciousPurpose;
  label: string;
  preferredTruc: string[];
}[] = [
  { id: 'khai-truong', label: 'Khai trương / Mở hàng', preferredTruc: ['Thành', 'Khai', 'Mãn'] },
  { id: 'cuoi-hoi', label: 'Cưới hỏi / Ăn hỏi', preferredTruc: ['Thành', 'Định', 'Mãn'] },
  { id: 'dong-tho', label: 'Động thổ / Xây dựng', preferredTruc: ['Khai', 'Thành', 'Chấp'] },
  { id: 'nhap-trach', label: 'Nhập trạch / Chuyển nhà', preferredTruc: ['Thành', 'Định', 'Khai'] },
  { id: 'xuat-hanh', label: 'Xuất hành / Đi xa', preferredTruc: ['Khai', 'Kiến', 'Thành'] },
  { id: 'ky-hop-dong', label: 'Ký hợp đồng / Giao dịch', preferredTruc: ['Định', 'Thành', 'Mãn'] },
];

const TAM_NUONG_DAYS = new Set([3, 7, 13, 18, 22, 27]);
const NGUYET_KY_DAYS = new Set([5, 14, 23]);

export interface FindAuspiciousOptions {
  startDate: Date;
  endDate: Date;
  purpose: AuspiciousPurpose;
  birthYear?: number;
}

export interface AuspiciousDayMatch {
  date: Date;
  details: DayDetails;
  score: number;
  reasons: string[];
  warnings: string[];
  bestHours: HourInfo[];
}

export function findAuspiciousDays(options: FindAuspiciousOptions): AuspiciousDayMatch[] {
  const { startDate, endDate, purpose, birthYear } = options;
  const purposeMeta = PURPOSE_OPTIONS.find((p) => p.id === purpose) ?? PURPOSE_OPTIONS[0];
  const userChiIndex =
    typeof birthYear === 'number' && Number.isInteger(birthYear)
      ? (((birthYear + 8) % 12) + 12) % 12
      : null;

  const start = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate());
  const end = new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate());
  const maxDays = 180;
  const matches: AuspiciousDayMatch[] = [];

  for (let i = 0; i < maxDays; i++) {
    const current = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    if (current > end) break;

    const details = getDayDetails(current);

    if (userChiIndex !== null && (details.canChi.dayChiIndex + 6) % 12 === userChiIndex) {
      continue;
    }

    let score = 40;
    const reasons: string[] = [];
    const warnings: string[] = [];

    if (details.quality.isHoangDao) {
      score += 30;
      reasons.push(`Ngày Hoàng Đạo (${details.quality.starName})`);
    } else {
      score -= 20;
      warnings.push(`Ngày Hắc Đạo (${details.quality.starName})`);
    }

    if (purposeMeta.preferredTruc.includes(details.truc.name)) {
      score += 20;
      reasons.push(`Trực ${details.truc.name} hợp ${purposeMeta.label.toLowerCase()}`);
    } else if (details.truc.rating === 'bad') {
      score -= 20;
      warnings.push(`Trực ${details.truc.name} kém thuận`);
    }

    if (details.star28.nature === 'good') {
      score += 10;
      reasons.push(`Sao ${details.star28.name} tốt`);
    } else if (details.star28.nature === 'bad') {
      score -= 10;
      warnings.push(`Sao ${details.star28.name} xấu`);
    }

    if (TAM_NUONG_DAYS.has(details.lunar.day)) {
      score -= 25;
      warnings.push('Phạm ngày Tam Nương');
    }
    if (NGUYET_KY_DAYS.has(details.lunar.day)) {
      score -= 25;
      warnings.push('Phạm ngày Nguyệt Kỵ');
    }

    if (score >= 60) {
      matches.push({
        date: current,
        details,
        score: Math.min(100, Math.max(0, score)),
        reasons,
        warnings,
        bestHours: details.hours.filter((h) => h.isHoangDao),
      });
    }
  }

  return matches.sort((a, b) => b.score - a.score || a.date.getTime() - b.date.getTime());
}
