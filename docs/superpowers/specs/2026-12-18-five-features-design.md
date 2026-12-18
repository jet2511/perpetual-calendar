# Design Spec: 5 Tính Năng Mới Cho Lịch Vạn Niên

**Date:** 2026-12-18  
**Project:** Perpetual Calendar (Lịch Vạn Niên)  
**Tech Stack:** React 19, TypeScript, Tailwind CSS v4, Vite, Vitest, PWA (`localStorage`)

---

## 1. Mục Tiêu & Phạm Vi

Bổ sung 5 tính năng mới hoàn toàn client-side, không yêu cầu backend, giữ nguyên phong cách thiết kế giấy truyền thống (`--bg-paper`, `--bg-card`, `--accent-vermilion`, `--accent-bronze`, `font-display`) và khả năng hoạt động offline của PWA:

1. **12 Trực (Kiến Trừ), 28 Sao (Nhị Thập Bát Tú) & Việc Nên Làm / Cần Kiêng**
2. **Tìm Ngày Tốt Theo Việc & Hợp Tuổi** (tab mới: `Xem Ngày`)
3. **Mở Rộng Tính Khoảng Cách & Cộng/Trừ Ngày (Âm – Dương + Mốc 49/100 ngày)**
4. **Chế Độ Xem Tuần & Ghi Chú Nhanh Theo Ngày**
5. **Nhắc Nhở Sự Kiện (In-App Banner + Web Notifications) & Sao Lưu/Khôi Phục Toàn Diện JSON (v2)**

---

## 2. Kiến Trúc Từng Tính Năng

### Feature 1: 12 Trực, 28 Sao & Nên/Kiêng Hàng Ngày
- **Domain logic (`src/lib/lunar/`):**
  - `constants.ts`: Thêm `TWELVE_TRUC` (12 phần tử với `name`, `rating: 'good' | 'neutral' | 'bad'`, `goodFor: string[]`, `avoidFor: string[]`) và `TWENTY_EIGHT_STARS` (28 sao Nhị Thập Bát Tú với `name`, `nature: 'good' | 'bad' | 'neutral'`, `summary: string`).
  - `astrology.ts`:
    - `getDayTruc(lunarMonth: number, dayChiIndex: number): TrucInfo` — Chi tháng khởi Kiến (`(lunarMonth + 1) % 12`), `trucIndex = (dayChiIndex - monthChi + 12) % 12`.
    - `getTwentyEightStar(jd: number): Star28Info` — Chu kỳ 28 ngày liên tục dựa trên `jd` (`((jd + STAR28_JD_OFFSET) % 28 + 28) % 28`).
    - `getDayAdvice(truc: TrucInfo, quality: DayQuality, star28: Star28Info): DayAdvice` — Trả về `{ shouldDo: string[]; avoid: string[] }` đã loại trùng.
  - `index.ts`: Mở rộng `DayDetails` thêm `truc`, `star28`, `advice`.
- **UI (`DayDetailPanel.tsx`):** Thêm block hiển thị Trực, Sao 28 Tú và 2 cột ngắn gọn "Nên làm" / "Cần kiêng".

### Feature 2: Tìm Ngày Tốt Theo Việc & Hợp Tuổi
- **Domain logic (`src/lib/lunar/auspiciousFinder.ts`):**
  - Hỗ trợ 6 nhóm việc: `cuoi-hoi`, `khai-truong`, `dong-tho`, `nhap-trach`, `xuat-hanh`, `ky-hop-dong`.
  - `findAuspiciousDays({ startDate, endDate, purpose, birthYear? })`:
    - Giới hạn quét tối đa 180 ngày để đảm bảo hiệu năng.
    - Tính điểm (0–100) dựa trên: Hoàng Đạo/Hắc Đạo, Trực phù hợp mục đích, Sao 28 Tú, ngày kỵ dân gian (Tam Nương: 3,7,13,18,22,27 Âm; Nguyệt Kỵ: 5,14,23 Âm), và xung Chi với `birthYear` (`(birthYear + 8) % 12`).
    - Trả về danh sách ngày đạt ngưỡng tốt, sắp xếp theo `score` giảm dần (cùng điểm thì ngày gần nhất trước), kèm `reasons`, `warnings`, `bestHours`.
- **UI (`src/components/auspicious/AuspiciousFinderView.tsx`):**
  - Thêm tab `auspicious` ("Xem Ngày") vào `Header.tsx` (`md:grid-cols-4`) và `BottomNav.tsx`.
  - Cho phép chọn việc, khoảng ngày (có chip nhanh 30 / 60 / 90 ngày), năm sinh (tùy chọn), và bấm "Xem trên Lịch" để nhảy sang tab `calendar`.

### Feature 3: Mở Rộng Công Cụ Tính Ngày
- **Domain logic (`src/lib/lunar/dateMath.ts`):**
  - `diffDaysBetween(from: Date, to: Date): number`
  - `addDaysToDate(baseDate: Date, offsetDays: number): Date`
  - `getSpiritualMilestones(baseDate: Date): MilestoneResult[]` — tính +49 ngày, +100 ngày, Giỗ đầu (+1 năm Âm), Giỗ hết (+2 năm Âm) dùng `convertSolar2Lunar` và `convertLunar2Solar`.
- **UI (`DateConverterView.tsx`):**
  - Bổ sung section "Cộng / Trừ ngày & Mốc phổ biến" ngay trong cột phải bên dưới phần tính khoảng cách 2 ngày, hiển thị cả Dương lịch, Âm lịch, Can Chi và nút "Xem trên Lịch".

### Feature 4: Chế Độ Xem Tuần & Ghi Chú Nhanh Theo Ngày
- **Domain logic (`src/lib/notes/`):**
  - `types.ts`: `QuickNote { isoDate: string; content: string; updatedAt: string }`
  - `storage.ts`: Đọc/ghi `Record<string, QuickNote>` tại key `lich_van_nien_notes_v1`.
  - `src/hooks/useQuickNotes.ts`: Quản lý state & CRUD ghi chú nhanh.
- **UI (`src/components/calendar/`):**
  - `WeekCalendar.tsx`: Lưới 7 ngày (Thứ 2 → Chủ Nhật) của tuần chứa `selectedDate`, hiển thị Dương/Âm, Hoàng/Hắc Đạo, chấm sự kiện và icon ghi chú.
  - `CalendarView.tsx`: Toggle chuyển đổi `Tháng | Tuần`, truyền `notesMap` xuống lịch và `DayDetailPanel.tsx`.
  - `DayDetailPanel.tsx`: Thêm khung "Ghi chú nhanh" cho ngày đang chọn (Lưu / Xóa).

### Feature 5: Nhắc Nhở Trình Duyệt & Sao Lưu/Khôi Phục Toàn Diện JSON (v2)
- **Domain logic (`src/lib/backup/backup.ts`):**
  - `BackupPayloadV2`: `{ version: 2, exportedAt: string, events: LunarEvent[], notes: Record<string, QuickNote>, notificationEnabled: boolean }`.
  - `parseBackupJson(raw: string)` tương thích ngược cả mảng `LunarEvent[]` (v1) lẫn `BackupPayloadV2`.
- **Domain logic (`src/lib/notifications/reminder.ts` & `src/hooks/useReminders.ts`):**
  - `getDueReminders(upcomingOccurrences)`: Lọc các sự kiện có `daysUntil >= 0 && daysUntil <= event.reminderDaysBefore`.
  - Lưu `lich_van_nien_notify_v1` (`{ enabled: boolean, lastNotifiedIso: string | null }`).
  - Xin quyền `Notification.requestPermission()` khi người dùng bật công tắc; gửi tối đa 1 thông báo tổng hợp/ngày khi mở app; luôn hiển thị banner nhắc nhở trong app khi có sự kiện đến hạn.
- **UI (`EventsView.tsx` & `App.tsx`):**
  - Thêm banner nhắc nhở sự kiện sắp tới khi có `dueReminders.length > 0`.
  - Thêm toggle bật/tắt Thông báo trình duyệt và nâng cấp nút Sao lưu/Khôi phục JSON sang v2 (bao gồm cả sự kiện + ghi chú).

---

## 3. Chiến Lược Kiểm Thử

- Mọi hàm thuần (`astrology.ts`, `auspiciousFinder.ts`, `dateMath.ts`, `notes/storage.ts`, `backup.ts`, `reminder.ts`) đều có unit test bằng `vitest`.
- Sau mỗi task chạy `npm test`; sau khi hoàn thành toàn bộ chạy `npm test` và `npm run build` (`tsc -b && vite build`).
