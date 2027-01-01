# CHECKLIST TIẾN ĐỘ DỰ ÁN WEB — SAIGONBLOOM

File này theo dõi trạng thái thực tế của toàn bộ dự án Web để **Trường**, **Nam**, **Hiền** và **Phú** nắm rõ tiến độ.

> **Trạng thái hiện tại:** Toàn bộ chức năng lõi Web (cả cụm Trường lẫn cụm Nam) đã được xây dựng hoàn chỉnh theo phong cách **Vintage Nghệ Thuật — Tươi sáng — Tự nhiên** với 18 ảnh hoa tươi tải sẵn local tại `client/public/images/flowers/`.

---

## 1. Nền tảng dùng chung (Foundation) — HOÀN THÀNH

- [x] Cấu trúc Monorepo & Scripts gốc (`package.json`, `.gitignore`, `README.md`)
- [x] Database MySQL 12 bảng thống nhất (`database/schema.sql`)
- [x] Dữ liệu mẫu 16 sản phẩm (12 bó hoa + 4 quà kèm + 4 mẫu Flash Sale), voucher, đơn demo, sổ nhắc dịp, tin nhắn CSKH (`database/seed.sql`) + 18 ảnh hoa local (`client/public/images/flowers/`)
- [x] Script khởi tạo DB 1 lệnh (`npm run db:init` → `server/src/scripts/initDb.ts`)
- [x] Khung Backend Express + TypeScript (`server/src/index.ts`, `config/db.ts`, `middleware/auth.ts`, `middleware/upload.ts`)
- [x] API Auth hoàn chỉnh (`register`, `login`, `demo-login` 1-click, `me`)
- [x] Hệ thống giao diện Vintage Botanical Editorial (`client/index.html`, `src/index.css`, `Layout.tsx`, `AdminLayout.tsx`, `HomePage.tsx`, `AuthPage.tsx`) + PWA (`manifest.json`, `icon.svg`)

---

## 2. Cụm Thông minh, Mascot 2-trong-1, CSKH & Marketing Web — HOÀN THÀNH

- [x] **UC-01 — AI Nhận diện hoa qua ảnh (`/ai-scan`)**
  - [x] Backend `server/src/routes/aiScan.routes.ts` (giới hạn 3 lượt/ngày cho Guest lưu vào `ai_scan_logs`, hỗ trợ Gemini Vision API + fallback demo, gợi ý bó hoa + quà kèm từ MySQL)
  - [x] Frontend `client/src/pages/AiScanPage.tsx` (tải ảnh + 4 ảnh hoa mẫu thử nhanh 1 click + kết quả thẻ thực vật học Vintage)
- [x] **UC-02 & UC-10 — Mascot Trợ lý 2-trong-1 (`MascotWidget.tsx`)**
  - [x] Backend `server/src/routes/mascot.routes.ts` (`POST /api/mascot/recommend`) & `support.routes.ts` (Live Chat `support_messages`)
  - [x] Frontend `client/src/components/MascotWidget.tsx` (nhân vật Bé Cúc vẽ nét vintage SVG liếc mắt theo chuột, tự hiện lời hỏi giúp 1 lần/phiên sau 12s, Tab 1 Quiz 4 bước 15s + câu chúc copy nhanh, Tab 2 Live Chat polling 3s hỗ trợ mở kèm `order_code` từ Checkout & Duyệt ảnh)
- [x] **UC-08 — Sổ nhắc dịp đặc biệt (`/reminders`)**
  - [x] Backend `server/src/routes/reminders.routes.ts` (CRUD + tính đếm ngược + gợi ý hoa)
  - [x] Frontend `client/src/pages/RemindersPage.tsx` (kèm Modal mô phỏng Email nhắc trước 3 ngày với mã `EARLY10`)
- [x] **UC-07 — Share `#SaigonBloom` nhận Voucher & Ví Voucher (`/share-voucher`, `/vouchers`)**
  - [x] Backend `server/src/routes/shares.routes.ts` (nộp link/ảnh chụp màn hình + kiểm tra & validate Voucher)
  - [x] Frontend `client/src/pages/ShareVoucherPage.tsx` & `VouchersPage.tsx`
- [x] **UC-10 — Trang Liên hệ, Góp ý & Đặt hoa doanh nghiệp (`/contact`)**
  - [x] Backend `POST /api/contact` trong `support.routes.ts`
  - [x] Frontend `client/src/pages/ContactPage.tsx` (form lưu DB + kết nối Live Chat, Messenger Fanpage, Hotline `tel:`)

---

## 3. Cụm Bán hàng, Thanh toán 100%, Thiệp QR & Quản trị Admin — HOÀN THÀNH

- [x] **Cửa hàng & Sản phẩm:** `ProductsPage.tsx` (tìm kiếm, lọc dịp/tông màu/giá), `ProductDetailPage.tsx` (chi tiết + chọn nhanh quà bán kèm cross-sell)
- [x] **UC-03 — Flash Sale Giải cứu hoa cuối ngày:** `FlashSalePage.tsx` (đếm ngược 17h–20h, nút bật khung giờ demo, thanh tồn kho giới hạn)
- [x] **UC-04 — Giỏ hàng & Checkout 100% TP.HCM:** `server/src/routes/orders.routes.ts`, `CartPage.tsx`, `CheckoutPage.tsx` (khóa giao ngoài TP.HCM BR-01, thanh toán 100% VietQR/VNPay/MoMo BR-02, ẩn giá/ẩn danh, áp dụng Voucher, nút Chat hỗ trợ thanh toán BR-07)
- [x] **UC-05 & UC-09 — Theo dõi đơn, Duyệt ảnh thật & Khiếu nại 100%:** `OrdersPage.tsx`, `OrderDetailPage.tsx` (timeline trạng thái, xem & bấm Duyệt ảnh thật / Yêu cầu sửa, nút Chat gắn mã đơn BR-07, form khiếu nại Đổi mới 2h / Hoàn tiền 100%)
- [x] **UC-06 — Thiệp điện tử QR Ẩn giá:** `server/src/routes/cards.routes.ts` (tuyệt đối không trả giá BR-03), `QrCardPage.tsx` (hiệu ứng mở phong bì thư cổ điển + nút Share `#SaigonBloom` nhận Voucher 15%)
- [x] **6 trang Quản trị Admin:** `server/src/routes/admin.routes.ts` + `client/src/pages/admin/` (`AdminDashboardPage`, `AdminOrdersPage` tải ảnh hoa thật, `AdminProductsPage` bật/tắt Flash Sale, `AdminChatPage` trả lời Live Chat & Liên hệ, `AdminSharesPage` duyệt 1-click phát Voucher 15%, `AdminComplaintsPage` xử lý Cam kết 100%)

---

## 4. Việc cần làm tiếp trước ngày bảo vệ (Nam, Hiền, Phú, Trường)

- [ ] Cấu hình `server/.env` trên máy demo, chạy `npm run db:init` và kiểm thử toàn bộ luồng end-to-end trên trình duyệt (Desktop + Mobile Responsive).
- [ ] Thay link Fanpage Facebook thật (do **Phú** tạo) vào `Layout.tsx` & `ContactPage.tsx` (hiện đang trỏ tạm `https://facebook.com` và `https://m.me/saigonbloom`).
- [ ] Chụp trọn bộ ảnh màn hình (Desktop + Mobile PWA + Admin) gửi **Hiền** chèn vào Báo cáo & **Phú** chèn vào Slide.
- [ ] (Tùy chọn) Thêm thêm ảnh hoa thật / sản phẩm bổ sung vào `database/seed.sql` nếu muốn bộ sưu tập dài hơn.
