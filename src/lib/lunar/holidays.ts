export interface HolidayItem {
  name: string;
  type: 'solar' | 'lunar';
}

const SOLAR_HOLIDAYS: Record<string, string> = {
  '1-1': 'Tết Dương Lịch',
  '14-2': 'Lễ Tình Nhân (Valentine)',
  '8-3': 'Quốc tế Phụ nữ',
  '30-4': 'Giải phóng miền Nam',
  '1-5': 'Quốc tế Lao động',
  '1-6': 'Quốc tế Thiếu nhi',
  '2-9': 'Quốc khánh Việt Nam',
  '20-10': 'Ngày Phụ nữ Việt Nam',
  '20-11': 'Ngày Nhà giáo Việt Nam',
  '24-12': 'Đêm Giáng Sinh',
  '25-12': 'Lễ Giáng Sinh',
};

const LUNAR_HOLIDAYS: Record<string, string> = {
  '1-1': 'Mùng 1 Tết Nguyên Đán',
  '2-1': 'Mùng 2 Tết Nguyên Đán',
  '3-1': 'Mùng 3 Tết Nguyên Đán',
  '15-1': 'Tết Nguyên Tiêu (Rằm tháng Giêng)',
  '10-3': 'Giỗ Tổ Hùng Vương',
  '15-4': 'Lễ Phật Đản',
  '5-5': 'Tết Đoan Ngọ',
  '15-7': 'Lễ Vu Lan',
  '15-8': 'Tết Trung Thu',
  '23-12': 'Ông Công Ông Táo',
};

export function getHolidays(
  solarDay: number,
  solarMonth: number,
  lunarDay: number,
  lunarMonth: number,
  isLeapMonth: boolean
): HolidayItem[] {
  const result: HolidayItem[] = [];
  const solarKey = `${solarDay}-${solarMonth}`;
  if (SOLAR_HOLIDAYS[solarKey]) {
    result.push({ name: SOLAR_HOLIDAYS[solarKey], type: 'solar' });
  }
  if (!isLeapMonth) {
    const lunarKey = `${lunarDay}-${lunarMonth}`;
    if (LUNAR_HOLIDAYS[lunarKey]) {
      result.push({ name: LUNAR_HOLIDAYS[lunarKey], type: 'lunar' });
    }
  }
  return result;
}
