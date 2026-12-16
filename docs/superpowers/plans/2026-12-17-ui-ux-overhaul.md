# UI/UX Pro Max Overhaul Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Nâng cấp toàn diện typography (font chữ tiếng Việt hiện đại + phân cấp rõ), hệ thống motion/animations mượt mà, custom dropdown & form inputs đồng bộ thẩm mỹ, và khắc phục các lỗi A11y/Contrast/Touch-target trên toàn bộ ứng dụng Lịch Vạn Niên.

**Architecture:** Chuẩn hóa design tokens & animation keyframes trong `src/index.css` (Tailwind v4 `@theme` + CSS custom properties), tách các UI primitives tái sử dụng (`src/components/ui/Select.tsx`, `src/components/ui/ConfirmDialog.tsx`), và áp dụng đồng bộ lên toàn bộ views (`Header`, `BottomNav`, `MonthCalendar`, `DayDetailPanel`, `DateConverterView`, `EventsView`, `EventFormModal`).

**Tech Stack:** React 19, TypeScript, Tailwind CSS v4 (`@tailwindcss/vite`), Lucide React, Vitest.

---

## File Map (Created / Modified)

- Modify: `index.html` — đổi cặp font sang `Plus Jakarta Sans` + `Lora`, thêm `viewport-fit=cover` cho iOS safe-area.
- Modify: `src/index.css` — thêm design tokens (`--accent-bronze-text` đạt WCAG AA >= 4.5:1), font variables, keyframe animations (`fade-in`, `slide-up`, `modal-pop`, `dropdown-pop`), ẩn spinner mặc định của `input[type=number]`, và `color-scheme: dark` cho `.dark`.
- Create: `src/components/ui/Select.tsx` — custom accessible dropdown (`role="listbox"`, keyboard nav, Escape/click-outside, animation mượt, dark mode chuẩn).
- Create: `src/components/ui/ConfirmDialog.tsx` — hộp thoại xác nhận xóa sự kiện chuẩn A11y (`role="alertdialog"`).
- Modify: `src/App.tsx` — thêm skip link, tab transition wrapper (`key={activeTab}`), và smooth theme transition.
- Modify: `src/components/Header.tsx` — thêm `aria-current="page"`, press feedback `active:scale-[0.97]`, chỉnh cỡ chữ & spacing.
- Modify: `src/components/BottomNav.tsx` — neo badge theo icon container, thêm `aria-current="page"`, nâng cỡ chữ nhãn lên `12px`.
- Modify: `src/components/calendar/MonthCalendar.tsx` — thay `<select>` tháng bằng `<Select />`, cải thiện input năm (stepper/valid input), `useMemo` cho lưới ngày trong tháng, thêm `aria-label` + `aria-pressed` + `active:scale-[0.96]`, animation chuyển tháng.
- Modify: `src/components/calendar/DayDetailPanel.tsx` — nâng contrast nhãn `--accent-bronze-text`, tinh chỉnh số ngày lớn `Lora`, animation crossfade nhẹ khi đổi ngày.
- Modify: `src/components/converter/DateConverterView.tsx` — chuẩn hóa input (`min-h-[44px]`, focus ring, `accent-[var(--accent-vermilion)]` cho checkbox, `dark:[color-scheme:dark]` cho `input[type=date]`), hiển thị lỗi validation rõ ràng, thêm `transition-colors` cho segmented toggle.
- Modify: `src/components/events/EventsView.tsx` — nâng toàn bộ button/chip/icon-button lên `>= 44px`, tích hợp `<ConfirmDialog />` khi xóa, thêm `aria-live="polite"` và nút đóng/auto-dismiss cho `statusMsg`.
- Modify: `src/components/events/EventFormModal.tsx` — thêm `role="dialog"`, `aria-modal="true"`, `Escape` & click-outside close, backdrop/dialog animation, thay `<select>` bằng `<Select />` + segmented toggle cho `Âm lịch` / `Dương lịch`, chuẩn hóa input/textarea/checkbox.

---

### Task 1: Cập nhật Fonts, Viewport & CSS Design Tokens + Animations

**Files:**
- Modify: `index.html:1-19`
- Modify: `src/index.css:1-60`

- [ ] **Step 1: Cập nhật `index.html` với `viewport-fit=cover` và cặp font `Plus Jakarta Sans` + `Lora`**

```html
<!doctype html>
<html lang="vi">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <title>Lịch Vạn Niên Việt Nam</title>
    <link rel="icon" type="image/svg+xml" href="/icon.svg" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,500;0,600;0,700;1,500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
      rel="stylesheet"
    />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 2: Cập nhật `src/index.css` với tokens đạt chuẩn WCAG AA, font stack, form input base, và keyframe animations**

```css
@import "tailwindcss";

@custom-variant dark (&:where(.dark, .dark *));

@layer base {
  :root {
    --bg-paper: #f7f2e8;
    --bg-card: #fffdf9;
    --bg-muted: #efe6d7;
    --text-primary: #221915;
    --text-secondary: #5f5046;
    --border-subtle: #e2d4c0;
    --accent-vermilion: #9e2a2b;
    --accent-bronze: #b07d3c;
    --accent-bronze-text: #835821;
    --good-day: #226045;
    --bad-day: #855226;
    color-scheme: light;
  }

  .dark {
    --bg-paper: #130f0d;
    --bg-card: #1d1714;
    --bg-muted: #2a211d;
    --text-primary: #f5ede2;
    --text-secondary: #c0b0a2;
    --border-subtle: #3b302a;
    --accent-vermilion: #e45d5d;
    --accent-bronze: #dba974;
    --accent-bronze-text: #e2b583;
    --good-day: #58c090;
    --bad-day: #d6965f;
    color-scheme: dark;
  }

  body {
    background-color: var(--bg-paper);
    color: var(--text-primary);
    font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    transition: background-color 200ms ease, color 200ms ease;
  }

  .font-serif-display {
    font-family: 'Lora', Georgia, serif;
    font-feature-settings: "kern" 1, "liga" 1;
  }

  /* Hide native number input spinners for cleaner numeric fields */
  input[type='number']::-webkit-inner-spin-button,
  input[type='number']::-webkit-outer-spin-button {
    -webkit-appearance: none;
    margin: 0;
  }
  input[type='number'] {
    -moz-appearance: textfield;
  }

  button:focus-visible,
  a:focus-visible,
  input:focus-visible,
  select:focus-visible,
  textarea:focus-visible {
    outline: 2px solid var(--accent-vermilion);
    outline-offset: 2px;
  }

  @media (prefers-reduced-motion: reduce) {
    *,
    *::before,
    *::after {
      animation-duration: 0.01ms !important;
      transition-duration: 0.01ms !important;
    }
  }
}

@keyframes ui-fade-in {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes ui-modal-pop {
  from {
    opacity: 0;
    transform: translateY(8px) scale(0.97);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes ui-dropdown-pop {
  from {
    opacity: 0;
    transform: translateY(-4px) scale(0.98);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes ui-backdrop-fade {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.animate-ui-fade {
  animation: ui-fade-in 220ms cubic-bezier(0.22, 1, 0.36, 1) both;
}

.animate-ui-modal {
  animation: ui-modal-pop 220ms cubic-bezier(0.22, 1, 0.36, 1) both;
}

.animate-ui-dropdown {
  animation: ui-dropdown-pop 150ms cubic-bezier(0.22, 1, 0.36, 1) both;
}

.animate-ui-backdrop {
  animation: ui-backdrop-fade 180ms ease-out both;
}
```

- [ ] **Step 3: Chạy build kiểm tra CSS & HTML hợp lệ**

Run: `npm run build`
Expected: PASS (exit code 0).

---

### Task 2: Tạo Custom Accessible `<Select />` & `<ConfirmDialog />`

**Files:**
- Create: `src/components/ui/Select.tsx`
- Create: `src/components/ui/ConfirmDialog.tsx`

- [ ] **Step 1: Tạo `src/components/ui/Select.tsx`**
  - Hỗ trợ generic `value: T`, `options: { value: T; label: string }[]`, `onChange`, `ariaLabel`, `className`, `triggerClassName`.
  - Mở/đóng mượt với `.animate-ui-dropdown`, xoay `ChevronDown` 180° (`transition-transform duration-150`).
  - Hỗ trợ `Escape`, click outside (`mousedown`), phím `ArrowDown` / `ArrowUp` / `Enter` khi đang mở.
  - Touch target `min-h-[44px]`, option item `min-h-[40px]`, đánh dấu lựa chọn hiện tại bằng icon `Check`.

- [ ] **Step 2: Tạo `src/components/ui/ConfirmDialog.tsx`**
  - Props: `open: boolean`, `title: string`, `description: string`, `confirmLabel?: string`, `cancelLabel?: string`, `onConfirm: () => void`, `onCancel: () => void`.
  - Dùng `role="alertdialog"`, `aria-modal="true"`, hỗ trợ phím `Escape` và click backdrop.
  - Nút hành động `min-h-[44px]`, nút xác nhận dùng màu `--accent-vermilion`, nút hủy dùng viền `--border-subtle`.

- [ ] **Step 3: Chạy typecheck/build**

Run: `npm run build`
Expected: PASS (exit code 0).

---

### Task 3: Nâng cấp `App.tsx`, `Header.tsx`, `BottomNav.tsx`

**Files:**
- Modify: `src/App.tsx:60-124`
- Modify: `src/components/Header.tsx:19-79`
- Modify: `src/components/BottomNav.tsx:10-42`

- [ ] **Step 1: Cập nhật `src/App.tsx`**
  - Thêm skip-to-content link (`sr-only focus:not-sr-only ...`) trỏ tới `#main-content`.
  - Bọc nội dung tab đang active bằng `<div key={activeTab} className="animate-ui-fade">` để chuyển tab có crossfade + slide nhẹ.

- [ ] **Step 2: Cập nhật `src/components/Header.tsx`**
  - Thêm `aria-current={active ? 'page' : undefined}` cho mỗi tab button.
  - Thêm `active:scale-[0.97] transition-[background-color,color,transform] duration-150`.
  - Đổi badge `eventCount` tối thiểu `text-xs` (`12px`), không dùng chữ nhỏ hơn `12px`.

- [ ] **Step 3: Cập nhật `src/components/BottomNav.tsx`**
  - Bọc `<Icon>` trong `<span className="relative">` và neo badge `eventCount` vào `-top-1.5 -right-2.5` thay vì `right-[26%]`.
  - Thêm `aria-current={active ? 'page' : undefined}` và `active:scale-95 transition-[color,transform] duration-150`.

---

### Task 4: Nâng cấp `MonthCalendar.tsx` & `DayDetailPanel.tsx`

**Files:**
- Modify: `src/components/calendar/MonthCalendar.tsx:1-192`
- Modify: `src/components/calendar/DayDetailPanel.tsx:1-159`

- [ ] **Step 1: Cập nhật `MonthCalendar.tsx`**
  - Thay `<select>` tháng bằng `<Select />` (bỏ `font-serif-display` khỏi control nhập liệu để font thống nhất với danh sách xổ xuống).
  - Cải thiện input năm: giữ `type="number"` (đã ẩn spinner trong CSS) kết hợp `inputMode="numeric"`, `focus:outline-none focus:ring-2 focus:ring-[var(--accent-vermilion)]/25`, cho phép gõ tự nhiên và clamp `1900–2100` khi blur/Enter.
  - Dùng `useMemo` tính mảng ngày (`cells` + `getDayDetails`) theo `(viewYear, viewMonth)` để không tính lại 35–42 ngày mỗi lần user bấm chọn ngày trong cùng tháng.
  - Bọc lưới ngày với `key={`${viewYear}-${viewMonth}`}` + `animate-ui-fade` để chuyển tháng có hiệu ứng mượt.
  - Nút ngày: thay `transition-all` bằng `transition-[transform,background-color,border-color,box-shadow] duration-150 active:scale-[0.96]`, thêm `aria-label` mô tả đầy đủ ngày Dương/Âm/Hoàng Đạo và `aria-pressed={isSelected}`, `aria-current={isToday ? 'date' : undefined}`.
  - Nâng cỡ chữ ngày Âm từ `text-[11px]` lên `text-xs` (`12px`) cho dễ đọc.

- [ ] **Step 2: Cập nhật `DayDetailPanel.tsx`**
  - Bọc nội dung chính với `key={solar.iso}` + `animate-ui-fade` để khi chọn ngày khác, bảng chi tiết chuyển tiếp êm mắt.
  - Đổi các nhãn `text-[var(--accent-bronze)]` thành `text-[var(--accent-bronze-text)]` để đạt WCAG AA >= 4.5:1.
  - Nâng nhãn giờ Hoàng Đạo từ `text-[11px]` lên `text-xs`.

---

### Task 5: Chuẩn hóa Form Inputs ở `DateConverterView.tsx`, `EventsView.tsx`, `EventFormModal.tsx`

**Files:**
- Modify: `src/components/converter/DateConverterView.tsx:57-236`
- Modify: `src/components/events/EventsView.tsx:82-235`
- Modify: `src/components/events/EventFormModal.tsx:18-186`

- [ ] **Step 1: Cập nhật `DateConverterView.tsx`**
  - Segmented toggle `Dương → Âm` / `Âm → Dương`: thêm `min-h-[44px]`, `transition-[background-color,color,box-shadow] duration-150 active:scale-[0.98]`, `aria-pressed`.
  - Tất cả `<input>` (`number` và `date`): thống nhất class `min-h-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-paper)] px-3 py-2 text-base sm:text-sm text-[var(--text-primary)] transition-[border-color,box-shadow] duration-150 focus:border-[var(--accent-vermilion)] focus:ring-2 focus:ring-[var(--accent-vermilion)]/20 focus:outline-none`.
  - Thêm `accent-[var(--accent-vermilion)] h-4 w-4 rounded cursor-pointer` cho checkbox tháng nhuận + `min-h-[44px]` hit area.
  - Hiển thị thông báo lỗi rõ ràng nếu ngày nhập không hợp lệ (ví dụ: ngày 30 tháng 2 hoặc năm ngoài 1900–2100).

- [ ] **Step 2: Cập nhật `EventsView.tsx`**
  - Nâng toàn bộ nút action (`Thêm sự kiện`, `Xuất .ICS`, `JSON`, `Khôi phục`), filter chips, và nút `Sửa`/`Xóa` lên `min-h-[44px]` (`h-11 w-11` cho icon buttons), thêm `active:scale-[0.97] transition-[transform,background-color,border-color,color] duration-150`.
  - Tích hợp `<ConfirmDialog />` khi bấm nút Xóa sự kiện thay vì xóa ngay lập tức.
  - Thêm `role="status"` + `aria-live="polite"` + nút đóng cho `statusMsg` (và auto-dismiss sau 4.5s).

- [ ] **Step 3: Cập nhật `EventFormModal.tsx`**
  - Thêm `role="dialog"`, `aria-modal="true"`, `aria-labelledby="event-modal-title"`, xử lý `Escape` và click backdrop để đóng.
  - Thêm `.animate-ui-backdrop` cho overlay và `.animate-ui-modal` cho dialog card.
  - Thay `<select>` `Phân loại` và `Nhắc trước` bằng `<Select />`; thay `<select>` `Loại lịch` bằng segmented toggle `Âm lịch` | `Dương lịch` (`min-h-[44px]`).
  - Chuẩn hóa focus ring, `tabular-nums` cho input Ngày/Tháng, `accent-[var(--accent-vermilion)]` cho checkbox tháng nhuận, và `min-h-[44px]` cho tất cả controls.

---

### Task 6: Verification (Build + Tests + Audit Check)

- [ ] **Step 1: Chạy toàn bộ unit tests**

Run: `npm test`
Expected: Tất cả test hiện có PASS.

- [ ] **Step 2: Chạy production build (TypeScript + Vite)**

Run: `npm run build`
Expected: Exit code 0, không có lỗi TS hoặc CSS.

- [ ] **Step 3: Kiểm tra lại `git diff --stat` để đảm bảo sạch sẽ, đúng phạm vi**

Run: `git status -s`
Expected: Chỉ các file UI/UX trong plan được thay đổi.
