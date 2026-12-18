# Lịch Vạn Niên Việt Nam (Perpetual Calendar)

Ứng dụng web **Lịch Vạn Niên Việt Nam** hoạt động hoàn toàn client-side dưới dạng **PWA** (hỗ trợ offline, lưu dữ liệu cục bộ trên trình duyệt), giúp tra cứu Âm – Dương lịch, xem ngày giờ tốt xấu, tìm ngày đẹp theo việc và quản lý nhắc nhở sự kiện Âm lịch.

---

## ✨ Tính năng chính

- **Lịch Vạn Niên (Xem Tháng / Xem Tuần)**
  - Chuyển đổi linh hoạt giữa chế độ **Theo Tháng** và **Theo Tuần** (Thứ 2 → Chủ Nhật).
  - Hiển thị đầy đủ Can Chi (năm/tháng/ngày), ngày Hoàng Đạo / Hắc Đạo, Tiết khí, Sao ngày, Hướng xuất hành (Hỷ Thần / Tài Thần), Tuổi xung, Giờ Hoàng Đạo và các ngày lễ.
  - Bổ sung **12 Trực (Kiến Trừ)**, **28 Sao (Nhị Thập Bát Tú)** và gợi ý **Việc nên làm / Cần kiêng** hàng ngày.
- **Tìm Ngày Tốt (Tab `Xem Ngày`)**
  - Tìm ngày đẹp theo 6 mục đích: *Khai trương*, *Cưới hỏi*, *Động thổ*, *Nhập trạch*, *Xuất hành*, *Ký hợp đồng*.
  - Tùy chọn khoảng thời gian quét (30 / 60 / 90 ngày, tối đa 180 ngày) và **năm sinh gia chủ** để lọc ngày lục xung.
  - Chấm điểm độ phù hợp (0–100), liệt kê lý do, cảnh báo (Tam Nương, Nguyệt Kỵ, Trực xấu, Hắc Đạo...) và khung giờ đẹp.
- **Chuyển Đổi & Tính Ngày (Tab `Đổi Ngày`)**
  - Đổi lịch hai chiều **Dương ↔ Âm** (hỗ trợ tháng nhuận).
  - Tính khoảng cách giữa 2 ngày bất kỳ.
  - **Cộng / Trừ ngày** (+/- N ngày với nút chọn nhanh `-7`, `+30`, `+49`, `+100`, `+365`) và tự động tính các mốc phổ biến: **49 ngày (Chung thất)**, **100 ngày (Tốt khốc)**, **Giỗ đầu (1 năm Âm)**, **Giỗ hết (2 năm Âm)**.
- **Ghi chú nhanh theo ngày**
  - Lưu/xóa ghi chú riêng cho từng ngày ngay trong panel chi tiết; hiển thị dấu hiệu ghi chú trên chế độ xem tuần.
- **Quản lý Sự kiện, Nhắc nhở & Sao lưu (Tab `Sự Kiện`)**
  - Thêm/sửa/xóa sự kiện lặp theo Âm lịch hoặc Dương lịch (tự động điều chỉnh ngày 30 sang 29 đối với tháng Âm thiếu).
  - **Banner nhắc nhở trong ứng dụng** và tùy chọn **Thông báo trình duyệt** (có fallback `ServiceWorkerRegistration.showNotification` cho mobile PWA, giới hạn 1 thông báo tổng hợp/ngày).
  - Xuất lịch **`.ICS` (5 năm)** để nhập vào Google Calendar / Apple Calendar.
  - **Sao lưu / Khôi phục JSON v2** (bao gồm cả sự kiện và ghi chú nhanh; tương thích ngược file backup v1).
- **Giao diện & PWA**
  - Phong cách giấy truyền thống, hỗ trợ chế độ Sáng / Tối (Dark mode), responsive desktop & mobile (Bottom Navigation).

---

## 🛠️ Công nghệ sử dụng

- **Frontend:** [React 19](https://react.dev/), [TypeScript](https://www.typescriptlang.org/), [Tailwind CSS v4](https://tailwindcss.com/), [Lucide React](https://lucide.dev/)
- **Build & PWA:** [Vite 8](https://vite.dev/), [vite-plugin-pwa](https://vite-pwa-org.netlify.app/)
- **Testing:** [Vitest](https://vitest.dev/)

---

## 🚀 Cài đặt & Chạy local

### Yêu cầu
- Node.js >= 20 (khuyến nghị bản LTS)
- npm

### Các lệnh

```bash
# Cài đặt dependencies
npm install

# Chạy môi trường phát triển (dev server)
npm run dev

# Chạy unit test (Vitest)
npm test

# Chạy test ở chế độ watch
npm run test:watch

# Kiểm tra TypeScript và build production
npm run build

# Xem trước bản build production
npm run preview
```

---

## 📁 Cấu trúc thư mục

```text
perpetual-calendar/
├── .github/workflows/
│   └── deploy.yml              # CI/CD deploy GitHub Pages
├── docs/superpowers/           # Tài liệu spec & plan tính năng
├── public/                     # Static assets (icon.svg...)
├── src/
│   ├── components/
│   │   ├── auspicious/         # Tab Tìm Ngày Tốt
│   │   ├── calendar/           # Lịch Tháng, Lịch Tuần, DayDetailPanel
│   │   ├── converter/          # Chuyển đổi Âm ↔ Dương & tính ngày/mốc
│   │   ├── events/             # Quản lý sự kiện, modal & export/import
│   │   ├── ui/                 # Component dùng chung (Select, ConfirmDialog)
│   │   ├── Header.tsx
│   │   └── BottomNav.tsx
│   ├── hooks/
│   │   ├── useEvents.ts        # State sự kiện Âm/Dương
│   │   ├── useQuickNotes.ts    # State ghi chú nhanh theo ngày
│   │   ├── useReminders.ts     # Nhắc nhở banner & Web Notifications
│   │   └── useTheme.ts         # Chuyển đổi Sáng / Tối
│   ├── lib/
│   │   ├── backup/             # Đóng gói & parse backup JSON v1/v2
│   │   ├── events/             # Types, storage, resolver, ICS exporter
│   │   ├── lunar/              # Đổi lịch, Can Chi, 12 Trực, 28 Sao, ngày tốt, dateMath
│   │   ├── notes/              # Types & storage ghi chú nhanh
│   │   └── notifications/      # Lọc sự kiện đến hạn & lưu cấu hình nhắc
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── index.html
├── package.json
└── vite.config.ts
```

---

## 💾 Lưu trữ dữ liệu cục bộ

Ứng dụng **không sử dụng backend** và lưu toàn bộ dữ liệu trong `localStorage`:
- Sự kiện Âm/Dương: lưu cục bộ qua module `src/lib/events/storage.ts`.
- Ghi chú nhanh theo ngày: key `lich_van_nien_notes_v1`.
- Cấu hình thông báo trình duyệt: key `lich_van_nien_notify_v1`.

> **Lưu ý:** Để không mất dữ liệu khi đổi thiết bị hoặc xóa cache trình duyệt, hãy thường xuyên dùng nút **Sao lưu JSON** trong tab **Sự Kiện**.

---

## 🌐 Triển khai (Deploy)

Dự án được cấu hình sẵn `base: '/perpetual-calendar/'` trong `vite.config.ts` và workflow tự động tại `.github/workflows/deploy.yml` để triển khai lên **GitHub Pages**.

---

## 📄 Giấy phép

Phát hành theo giấy phép **ISC**.
