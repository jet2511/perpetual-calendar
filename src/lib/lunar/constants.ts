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

export interface TrucDefinition {
  name: string;
  rating: 'good' | 'neutral' | 'bad';
  goodFor: string[];
  avoidFor: string[];
}

export const TWELVE_TRUC: readonly TrucDefinition[] = [
  {
    name: 'Kiến',
    rating: 'neutral',
    goodFor: ['Xuất hành', 'Nhận chức', 'Ký kết nhỏ'],
    avoidFor: ['Động thổ', 'Đào giếng', 'An táng'],
  },
  {
    name: 'Trừ',
    rating: 'good',
    goodFor: ['Giải trừ xui xẻo', 'Chữa bệnh', 'Dọn dẹp'],
    avoidFor: ['Khai trương lớn', 'Cưới hỏi', 'Cho vay'],
  },
  {
    name: 'Mãn',
    rating: 'good',
    goodFor: ['Cưới hỏi', 'Khai trương', 'Cầu tài', 'Nhập kho'],
    avoidFor: ['Kiện tụng', 'Chữa bệnh nặng'],
  },
  {
    name: 'Bình',
    rating: 'good',
    goodFor: ['Sửa chữa', 'Giao dịch bình thường', 'Trồng cây'],
    avoidFor: ['Khởi công đại sự', 'Kiện tụng'],
  },
  {
    name: 'Định',
    rating: 'good',
    goodFor: ['Cưới hỏi', 'Ký hợp đồng', 'Nhập trạch', 'Nhận việc'],
    avoidFor: ['Kiện tụng', 'Xuất hành xa'],
  },
  {
    name: 'Chấp',
    rating: 'neutral',
    goodFor: ['Xây dựng nền móng', 'Tuyển dụng', 'Lập khế ước'],
    avoidFor: ['Mở kho xuất tiền', 'Di chuyển chỗ ở'],
  },
  {
    name: 'Phá',
    rating: 'bad',
    goodFor: ['Tháo dỡ công trình cũ', 'Chữa bệnh'],
    avoidFor: ['Cưới hỏi', 'Khai trương', 'Ký kết', 'Động thổ'],
  },
  {
    name: 'Nguy',
    rating: 'bad',
    goodFor: ['Cầu an', 'Tế tự'],
    avoidFor: ['Leo cao', 'Đi sông biển', 'Khởi công', 'Cưới hỏi'],
  },
  {
    name: 'Thành',
    rating: 'good',
    goodFor: ['Khai trương', 'Cưới hỏi', 'Nhập trạch', 'Ký hợp đồng'],
    avoidFor: ['Kiện tụng', 'Tranh chấp'],
  },
  {
    name: 'Thu',
    rating: 'neutral',
    goodFor: ['Thu hoạch', 'Đòi nợ', 'Nhập kho', 'Cầu tài'],
    avoidFor: ['An táng', 'Mở hàng lớn', 'Xuất tiền'],
  },
  {
    name: 'Khai',
    rating: 'good',
    goodFor: ['Khai trương', 'Động thổ', 'Nhập học', 'Xuất hành'],
    avoidFor: ['An táng', 'Phá dỡ'],
  },
  {
    name: 'Bế',
    rating: 'bad',
    goodFor: ['Đắp đê', 'Lấp hố', 'Tích trữ'],
    avoidFor: ['Khai trương', 'Cưới hỏi', 'Xuất hành', 'Chữa mắt'],
  },
] as const;

export interface Star28Definition {
  name: string;
  nature: 'good' | 'bad' | 'neutral';
  summary: string;
}

export const TWENTY_EIGHT_STARS: readonly Star28Definition[] = [
  { name: 'Giác', nature: 'good', summary: 'Tốt cho khởi tạo, cưới hỏi, thi cử' },
  { name: 'Cang', nature: 'bad', summary: 'Kỵ cưới hỏi, động thổ, cầu tài' },
  { name: 'Đê', nature: 'bad', summary: 'Không lợi khởi công, đi xa' },
  { name: 'Phòng', nature: 'good', summary: 'Tốt cho xây dựng, nhập trạch, cưới hỏi' },
  { name: 'Tâm', nature: 'bad', summary: 'Nên giữ việc thường, tránh đại sự' },
  { name: 'Vĩ', nature: 'good', summary: 'Lợi hôn nhân, khai trương, xuất hành' },
  { name: 'Cơ', nature: 'good', summary: 'Tốt cho giao dịch, tu sửa, cầu tài' },
  { name: 'Đẩu', nature: 'good', summary: 'Lợi trồng trọt, dựng nhà, cầu phúc' },
  { name: 'Ngưu', nature: 'bad', summary: 'Kỵ hôn nhân, xây cất lớn' },
  { name: 'Nữ', nature: 'bad', summary: 'Tránh kiện tụng, cưới gả' },
  { name: 'Hư', nature: 'bad', summary: 'Bất lợi khởi công, khai trương' },
  { name: 'Nguy', nature: 'bad', summary: 'Nên thận trọng khi đi lại, xây dựng' },
  { name: 'Thất', nature: 'good', summary: 'Tốt cho dựng nhà, khai trương, cầu tài' },
  { name: 'Bích', nature: 'good', summary: 'Đại cát cho cưới hỏi, nhập trạch, học hành' },
  { name: 'Khuê', nature: 'neutral', summary: 'Hợp học hành, tu sửa nhỏ' },
  { name: 'Lâu', nature: 'good', summary: 'Tốt cho cưới hỏi, cầu tài, giao dịch' },
  { name: 'Vị', nature: 'good', summary: 'Lợi khởi công, khai trương, yến tiệc' },
  { name: 'Mão', nature: 'bad', summary: 'Kỵ mở hàng, động thổ' },
  { name: 'Tất', nature: 'good', summary: 'Tốt cho xây dựng, hôn nhân, giao thương' },
  { name: 'Chủy', nature: 'bad', summary: 'Tránh ký kết, khởi sự lớn' },
  { name: 'Sâm', nature: 'good', summary: 'Lợi cầu danh, thi cử, khai trương' },
  { name: 'Tỉnh', nature: 'good', summary: 'Tốt cho thăng tiến, tu sửa, nhập học' },
  { name: 'Quỷ', nature: 'bad', summary: 'Kỵ cưới hỏi, xuất hành xa' },
  { name: 'Liễu', nature: 'bad', summary: 'Tránh động thổ, khai trương' },
  { name: 'Tinh', nature: 'neutral', summary: 'Hợp chỉnh trang, làm việc thường nhật' },
  { name: 'Trương', nature: 'good', summary: 'Đại cát cho hôn nhân, mở hàng, cầu tài' },
  { name: 'Dực', nature: 'bad', summary: 'Hạn chế cưới hỏi, khởi công mới' },
  { name: 'Chẩn', nature: 'good', summary: 'Tốt cho xuất hành, nhập trạch, cầu tài' },
] as const;

export const STAR28_JD_OFFSET = 11;
