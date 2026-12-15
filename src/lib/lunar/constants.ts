export const CAN = [
  'Giáp',
  'Ất',
  'Bính',
  'Đinh',
  'Mậu',
  'Kỷ',
  'Canh',
  'Tân',
  'Nhâm',
  'Quý',
] as const;

export const CHI = [
  'Tý',
  'Sửu',
  'Dần',
  'Mão',
  'Thìn',
  'Tỵ',
  'Ngọ',
  'Mùi',
  'Thân',
  'Dậu',
  'Tuất',
  'Hợi',
] as const;

export const CHI_HOURS = [
  { chi: 'Tý', range: '23:00 - 01:00' },
  { chi: 'Sửu', range: '01:00 - 03:00' },
  { chi: 'Dần', range: '03:00 - 05:00' },
  { chi: 'Mão', range: '05:00 - 07:00' },
  { chi: 'Thìn', range: '07:00 - 09:00' },
  { chi: 'Tỵ', range: '09:00 - 11:00' },
  { chi: 'Ngọ', range: '11:00 - 13:00' },
  { chi: 'Mùi', range: '13:00 - 15:00' },
  { chi: 'Thân', range: '15:00 - 17:00' },
  { chi: 'Dậu', range: '17:00 - 19:00' },
  { chi: 'Tuất', range: '19:00 - 21:00' },
  { chi: 'Hợi', range: '21:00 - 23:00' },
] as const;

export const WEEKDAYS_VI = [
  'Chủ Nhật',
  'Thứ Hai',
  'Thứ Ba',
  'Thứ Tư',
  'Thứ Năm',
  'Thứ Sáu',
  'Thứ Bảy',
] as const;

// 24 Tiết Khí ordered by Sun Longitude (0° = Xuân Phân, 15° steps)
export const TIET_KHI = [
  'Xuân Phân',
  'Thanh Minh',
  'Cốc Vũ',
  'Lập Hạ',
  'Tiểu Mãn',
  'Mang Chủng',
  'Hạ Chí',
  'Tiểu Thử',
  'Đại Thử',
  'Lập Thu',
  'Xử Thử',
  'Bạch Lộ',
  'Thu Phân',
  'Hàn Lộ',
  'Sương Giáng',
  'Lập Đông',
  'Tiểu Tuyết',
  'Đại Tuyết',
  'Đông Chí',
  'Tiểu Hàn',
  'Đại Hàn',
  'Lập Xuân',
  'Vũ Thủy',
  'Kinh Trập',
] as const;

// Hoang Dao hours lookup by Day Chi index (0 = Ty, 1 = Suu, ..., 11 = Hoi)
export const HOANG_DAO_HOURS_BY_CHI: Record<number, number[]> = {
  0: [0, 1, 3, 6, 8, 9], // Tý, Ngọ
  6: [0, 1, 3, 6, 8, 9],
  1: [2, 3, 5, 8, 10, 11], // Sửu, Mùi
  7: [2, 3, 5, 8, 10, 11],
  2: [0, 1, 4, 5, 7, 10], // Dần, Thân
  8: [0, 1, 4, 5, 7, 10],
  3: [0, 2, 3, 6, 7, 9], // Mão, Dậu
  9: [0, 2, 3, 6, 7, 9],
  4: [2, 4, 5, 8, 9, 11], // Thìn, Tuất
  10: [2, 4, 5, 8, 9, 11],
  5: [1, 4, 6, 7, 10, 11], // Tỵ, Hợi
  11: [1, 4, 6, 7, 10, 11],
};

export const HOANG_DAO_OFFSETS = new Set([0, 1, 4, 5, 7, 10]);
export const DAY_STAR_NAMES = [
  'Thanh Long',
  'Minh Đường',
  'Thiên Hình',
  'Chu Tước',
  'Kim Quỹ',
  'Bảo Quang (Kim Đường)',
  'Bạch Hổ',
  'Ngọc Đường',
  'Thiên Lao',
  'Nguyên Vũ',
  'Tư Mệnh',
  'Câu Trận',
] as const;

export const THANH_LONG_START_CHI: Record<number, number> = {
  1: 0,
  7: 0,
  2: 2,
  8: 2,
  3: 4,
  9: 4,
  4: 6,
  10: 6,
  5: 8,
  11: 8,
  6: 10,
  12: 10,
};

export const HY_THAN_BY_CAN = [
  'Đông Bắc',
  'Tây Bắc',
  'Tây Nam',
  'Chính Nam',
  'Đông Nam',
  'Đông Bắc',
  'Tây Bắc',
  'Tây Nam',
  'Chính Nam',
  'Đông Nam',
] as const;

export const TAI_THAN_BY_CAN = [
  'Đông Nam',
  'Đông Nam',
  'Chính Đông',
  'Chính Đông',
  'Chính Bắc',
  'Chính Nam',
  'Tây Nam',
  'Tây Nam',
  'Chính Tây',
  'Tây Bắc',
] as const;
