# SaigonBloom — Website Thương Mại Điện Tử Bán Hoa Tươi TP.HCM

Đồ án môn **Thương mại Điện tử** (HCMUTE).

## Cấu trúc thư mục
* `docs/` — Tài liệu dự án:
  * [01-mo-hinh-kinh-doanh.md](docs/01-mo-hinh-kinh-doanh.md) — Mô hình kinh doanh, vận hành A–Z & chính sách
  * [02-dac-ta-he-thong-web.md](docs/02-dac-ta-he-thong-web.md) — Đặc tả hệ thống, Use Cases & 12 bảng MySQL
  * [03-phan-cong-cong-viec.md](docs/03-phan-cong-cong-viec.md) — Phân công công việc 4 thành viên
  * [04-tien-do-du-an.md](docs/04-tien-do-du-an.md) — Checklist tiến độ Web cho Trường & Nam
* `database/` — `schema.sql` (12 bảng MySQL) và `seed.sql` (dữ liệu mẫu)
* `server/` — Backend Node.js + Express + TypeScript + MySQL2
* `client/` — Frontend Vite + React + TypeScript + Tailwind CSS v4 + PWA

## Hướng dẫn chạy nhanh trên máy cục bộ

### Bước 1: Cài đặt thư viện
```bash
npm run install:all
```

### Bước 2: Cấu hình biến môi trường Backend
```bash
cp server/.env.example server/.env
```
Mở `server/.env` và điền thông tin MySQL (`DB_USER`, `DB_PASSWORD`) cùng `GEMINI_API_KEY` (nếu muốn chạy AI Vision thật; để trống sẽ tự dùng chế độ demo fallback).

### Bước 3: Khởi tạo Database & dữ liệu mẫu
Đảm bảo dịch vụ MySQL đang chạy, sau đó chạy:
```bash
npm run db:init
```
Tài khoản demo (mật khẩu chung: `123456`, hoặc bấm nút **Đăng nhập nhanh 1-click** trên giao diện):
* Khách hàng: `khachhang@saigonbloom.vn`
* Quản trị viên: `admin@saigonbloom.vn`

### Bước 4: Chạy đồng thời API + Web
```bash
npm run dev
```
* Website: `http://localhost:5173`
* API Server: `http://localhost:5000/api/health`
