# ĐẶC TẢ HỆ THỐNG WEBSITE — SAIGONBLOOM

Tài liệu này là bản thiết kế kỹ thuật & nghiệp vụ thống nhất để đội lập trình (**Trường & Nam**) xây dựng website, đảm bảo khớp 100% với mô hình kinh doanh trong [01-mo-hinh-kinh-doanh.md](file:///media/truong/Main%20Storage%20Disk/University/Third_Year/Thuong%20mai%20dien%20tu/docs/01-mo-hinh-kinh-doanh.md).

---

## 1. Kiến trúc & Công nghệ triển khai

* **Mô hình:** Client – Server (REST API), chạy trực tiếp trên máy cục bộ (Localhost) phục vụ demo báo cáo, không bắt buộc deploy.
* **Frontend (`client/`):**
  * **Vite + React + TypeScript + Tailwind CSS**
  * Hỗ trợ **Responsive Mobile-First** + **PWA** (`manifest.json` + icon app cho phép demo tính năng *Thêm vào màn hình chính*).
  * Thư viện gợi ý: `react-router-dom`, `lucide-react`, `qrcode.react` (tạo QR thiệp điện tử), `axios`.
* **Backend (`server/`):**
  * **Node.js + Express + TypeScript** + `mysql2` (kết nối MySQL).
  * Gọi **Gemini API (Vision)** cho tính năng AI nhận diện hoa qua ảnh *(kèm fallback JSON mẫu trong trường hợp demo bị mất mạng/hết quota)*.
  * Upload ảnh cục bộ bằng `multer` lưu vào thư mục `server/uploads/` (dùng cho: ảnh hoa khách tải lên quét AI, ảnh hoa cắm thật Admin gửi duyệt, ảnh minh chứng Share MXH, ảnh khiếu nại).
* **Database (`database/`):**
  * **MySQL** với 2 file dùng chung: `schema.sql` (cấu trúc bảng) và `seed.sql` (dữ liệu 20–25 bó hoa, phụ kiện, voucher, tài khoản mẫu).

---

## 2. Các tác nhân hệ thống (Actors)

| Tác nhân | Mô tả & Quyền hạn |
| :--- | :--- |
| **Khách vãng lai (Guest)** | Xem sản phẩm, lọc tìm kiếm, dùng **AI nhận diện hoa (tối đa 3 lượt/ngày)**, tương tác **Mascot Trợ lý chọn hoa**, xem Flash Sale, đăng ký/đăng nhập. |
| **Khách hàng (Customer)** | Toàn bộ quyền Guest + dùng AI không giới hạn lượt ngày, đặt hàng & thanh toán 100%, **duyệt ảnh hoa thật trước khi giao**, **chat trực tuyến với nhân viên CSKH** (có đính kèm mã đơn), gửi khiếu nại đổi/hoàn tiền, dùng **Sổ nhắc dịp đặc biệt**, nộp minh chứng **Share MXH nhận Voucher** và quản lý Ví Voucher. |
| **Người nhận hoa (Recipient)** | Quét **mã QR trên thiệp đính kèm** để mở trang thiệp điện tử `/card/:orderCode` (xem lời chúc, không thấy giá) và bấm nút tham gia Share ảnh nhận Voucher lần đầu. |
| **Quản trị viên (Admin / Staff)** | Quản lý sản phẩm & bật/tắt Flash Sale cuối ngày; quản lý đơn hàng & **upload ảnh hoa thật gửi khách duyệt**; **trả lời Live Chat trực tuyến & phản hồi Form Liên hệ**; **duyệt 1 click minh chứng Share MXH** để cấp Voucher; xử lý khiếu nại đổi mới/hoàn tiền 100%; xem thống kê cơ bản. |

---

## 3. Sơ đồ trang (Sitemap)

### 3.1. Khu vực Khách hàng (Public & Customer)
1. `/` — **Trang chủ:** Banner chiến dịch, lối tắt nhanh tới *AI Quét ảnh hoa* & *Trợ lý chọn hoa*, cụm **Flash Sale cuối ngày**, danh mục theo dịp (Sinh nhật, Tình yêu, Khai trương, Chúc mừng), cam kết 100% TP.HCM, liên kết Fanpage Facebook.
2. `/products` — **Danh sách sản phẩm:** Tìm kiếm theo từ khóa, lọc theo *Dịp tặng / Loài hoa / Tông màu / Khoảng giá*, sắp xếp.
3. `/products/:slug` — **Chi tiết sản phẩm:** Ảnh hoa, giá, ý nghĩa loài hoa, thông số kích thước, **chọn quà bán kèm** (thiệp cao cấp, gấu bông, socola), cam kết tươi & duyệt ảnh trước khi giao, đánh giá.
4. `/flash-sale` — **Giải cứu hoa tươi cuối ngày:** Đồng hồ đếm ngược khung giờ (17h–20h), hiển thị % giảm (30–40%), thanh tiến độ số lượng còn lại.
5. `/ai-scan` — **AI Nhận diện hoa qua ảnh:** Kéo thả/chụp ảnh hoa → trả về Tên hoa, Ý nghĩa, Dịp phù hợp, Thông điệp gợi ý + Danh sách bó hoa/quà kèm khớp từ DB.
6. `/cart` & `/checkout` — **Giỏ hàng & Thanh toán 100%:** Chọn sản phẩm/quà kèm, áp dụng Voucher, chọn quận/huyện TP.HCM, ngày & khung giờ giao, nhập lời chúc, tick *Ẩn giá* / *Gửi ẩn danh*, hiển thị **mã VietQR thanh toán 100%**.
7. `/orders` & `/orders/:orderCode` — **Theo dõi đơn hàng:** Timeline trạng thái, **khu vực xem & bấm "Duyệt ảnh hoa thật"** (hoặc yêu cầu chỉnh sửa), xem mã QR thiệp của đơn, nút **Gửi yêu cầu Đổi mới / Hoàn tiền 100%**.
8. `/card/:orderCode` — **Thiệp điện tử QR (Public cho người nhận):** Giao diện thiệp đẹp, lời chúc, tên người gửi (hoặc ẩn danh), **tuyệt đối không hiển thị giá**, nút CTA *"Khoe hoa nhận ngay Voucher"*.
9. `/reminders` — **Sổ nhắc dịp đặc biệt:** Thêm/sửa/xóa các ngày kỷ niệm, mối quan hệ, sở thích hoa + nút *"Mô phỏng gửi Email nhắc trước 3 ngày"* (hiển thị preview email đẹp + mã ưu đãi đặt sớm để demo).
10. `/share-voucher` & `/vouchers` — **Share MXH nhận Voucher & Ví Voucher:** Hướng dẫn đăng bài kèm `#SaigonBloom` (không lộ giá), form nộp link/ảnh chụp màn hình, xem trạng thái duyệt và danh sách mã giảm giá đang sở hữu.
11. `/contact` — **Liên hệ, Góp ý & Đặt hoa doanh nghiệp:** Form gửi yêu cầu tư vấn/đặt số lượng lớn/góp ý dịch vụ, bản đồ/địa chỉ cửa hàng tại TP.HCM, nút kết nối nhanh **Messenger Fanpage** và gọi **Hotline (`tel:`)**.
12. `/login` & `/register` — **Đăng nhập / Đăng ký** (hỗ trợ đăng nhập nhanh tài khoản demo 1 click khi thuyết trình).
13. **Thành phần nổi toàn trang — Mascot Trợ lý 2-trong-1:** Nằm ở góc dưới phải trên mọi trang mua sắm, mắt liếc theo trỏ chuột, tự bật bong bóng thoại sau 10–15s lướt trang → mở khung tương tác gồm **Tab 1: Trợ lý chọn hoa 15s (Quiz 4 bước)** và **Tab 2: Chat trực tiếp với Nhân viên CSKH (Live Chat)** có lưu lịch sử & hỗ trợ đính kèm mã đơn hàng.

### 3.2. Khu vực Quản trị (`/admin`)
1. `/admin/dashboard` — **Tổng quan nhanh:** Tổng doanh thu, số đơn trong ngày, tỷ lệ đơn hoàn tất, số tin nhắn CSKH chưa đọc, số minh chứng Share chờ duyệt, số khiếu nại chờ xử lý.
2. `/admin/orders` — **Quản lý đơn hàng & Duyệt ảnh thật:** Lọc đơn theo trạng thái, **upload ảnh bó hoa cắm thật** gửi khách duyệt, cập nhật trạng thái giao hàng hỏa tốc.
3. `/admin/products` — **Quản lý sản phẩm & Flash Sale cuối ngày:** Thêm/sửa/xóa hoa, gạt công tắc đưa sản phẩm vào Flash Sale cuối ngày + nhập giá giảm & số lượng tồn cuối ngày.
4. `/admin/chat` — **Hỗ trợ trực tuyến & Liên hệ:** Trả lời **Live Chat** của khách hàng (hiển thị danh sách hội thoại + mã đơn đính kèm nếu có) và xem/đánh dấu đã xử lý các yêu cầu từ trang `/contact`.
5. `/admin/shares` — **Duyệt minh chứng Share MXH:** Xem link/ảnh bài đăng có `#SaigonBloom` → bấm **"Duyệt & Tự động phát Voucher"** (hoặc Từ chối kèm lý do).
6. `/admin/complaints` — **Xử lý Cam kết 100% (Khiếu nại):** Xem ảnh khách báo hoa lỗi → chọn phương án *"Giao đổi mới trong 2h"* hoặc *"Xác nhận hoàn tiền 100%"*.

---

## 4. Đặc tả chi tiết các Use Case cốt lõi

### UC-01: AI Nhận diện hoa qua ảnh & Gợi ý sản phẩm
* **Tác nhân:** Guest (giới hạn 3 lượt/ngày theo `localStorage`/IP), Customer (không giới hạn).
* **Luồng chính:**
  1. Người dùng vào `/ai-scan`, chọn hoặc chụp 1 ảnh bông hoa.
  2. Backend kiểm tra giới hạn lượt nếu là Guest; nếu vượt 3 lượt → yêu cầu đăng nhập để tiếp tục.
  3. Backend gửi ảnh tới Gemini Vision API kèm prompt yêu cầu trả về JSON chuẩn: `{ flowerName, scientificName, meaning, occasions[], colorTone, searchKeywords[], cardMessageSuggestion }`.
  4. Backend dùng `searchKeywords` / `occasions` truy vấn bảng `products` lấy 3–4 bó hoa liên quan + 2 quà bán kèm.
  5. Frontend hiển thị thẻ thông tin loài hoa + danh sách sản phẩm gợi ý kèm nút *"Thêm vào giỏ ngay"*.

### UC-02: Mascot Trợ lý chọn hoa theo Ngữ cảnh & Ngân sách
* **Tác nhân:** Guest / Customer.
* **Luồng chính:**
  1. Trên Desktop, 2 con ngươi của Mascot SVG xoay theo vị trí chuột (`mousemove`). Trên Mobile, Mascot chớp mắt tự nhiên.
  2. Nếu người dùng ở trang `/products` hoặc `/` trên 12 giây (hoặc cuộn lên xuống nhiều lần) mà chưa thêm vào giỏ → Mascot bật 1 bong bóng thoại (tối đa 1 lần/phiên): *"Phân vân chưa biết chọn hoa gì? Để mình gợi ý trong 15 giây nhé!"*.
  3. Người dùng click vào Mascot (hoặc nút *Trợ lý chọn hoa* trên header) → mở Modal 4 bước:
     * Bước 1: **Tặng cho ai?** (Người yêu / Mẹ / Bạn bè / Sếp & Đối tác / Tự cắm nhà)
     * Bước 2: **Dịp gì?** (Sinh nhật / Tỏ tình–Kỷ niệm / Xin lỗi / Khai trương / Cảm ơn)
     * Bước 3: **Ngân sách?** (< 400k / 400k–700k / 700k–1.2tr / > 1.2tr)
     * Bước 4: **Tông màu yêu thích?** (Đỏ nồng nàn / Hồng pastel / Vàng rực rỡ / Trắng tinh khôi / Ngẫu nhiên)
  4. Hệ thống gọi API chấm điểm & lọc sản phẩm trong bảng `products` → trả về **Top 3 bó hoa phù hợp nhất** kèm *lý do gợi ý* và *2 câu chúc in thiệp* copy nhanh.

### UC-03: Flash Sale "Giải cứu hoa tươi cuối ngày"
* **Tác nhân:** Guest / Customer / Admin.
* **Luồng chính:**
  1. Admin đánh dấu các mẫu hoa cắm nhà cuối ngày (`is_flash_sale = true`, đặt `flash_sale_price` giảm 30–40%, `flash_sale_stock` giới hạn).
  2. Frontend hiển thị đồng hồ đếm ngược khung giờ vàng (17h00 – 20h00; có nút/cờ demo mở khung giờ bất cứ lúc nào khi thuyết trình) và thanh số lượng đã bán.
  3. Khi khách mua, `flash_sale_stock` giảm tương ứng; về 0 thì khóa nút mua.

### UC-04: Đặt hàng TP.HCM & Thanh toán bắt buộc 100%
* **Tác nhân:** Customer.
* **Luồng chính:**
  1. Tại `/checkout`, khách chọn Tỉnh/Thành phố. **Quy tắc bắt buộc:** Nếu chọn khác *TP. Hồ Chí Minh* → hệ thống hiển thị thông báo lịch sự giải thích lý do chỉ giao nội thành TP.HCM để đảm bảo 100% độ tươi và khóa nút đặt hàng.
  2. Khách chọn Quận/Huyện TP.HCM, nhập địa chỉ người nhận, SĐT người nhận, chọn **Ngày giao** & **Khung giờ giao** (Giao nhanh 2h hoặc khung 3 tiếng).
  3. Khách nhập **Lời chúc in thiệp**, chọn tùy chọn: `[x] Ẩn giá trên phiếu giao (mặc định bật)`, `[ ] Gửi ẩn danh`.
  4. Chọn áp dụng Voucher hợp lệ từ Ví Voucher.
  5. Phương thức thanh toán: **Chỉ cho phép Thanh toán trước 100%** (hiển thị hộp giải thích ngắn về *Cam kết 100% chất lượng & Duyệt ảnh thật* để tạo niềm tin; hiển thị ảnh **VietQR động** có sẵn số tiền & mã đơn).
  6. Khách bấm *"Tôi đã hoàn tất thanh toán"* (mô phỏng xác nhận giao dịch thành công) → Đơn hàng tạo với trạng thái `PAID`, đồng thời sinh `card_token` cho Thiệp điện tử QR.

### UC-05: Duyệt ảnh bó hoa thật trước khi giao (Pre-delivery Approval)
* **Tác nhân:** Admin & Customer.
* **Luồng chính:**
  1. Admin mở đơn trạng thái `PAID`, chuyển sang `PREPARING` (Đang cắm hoa).
  2. Cắm xong, Admin tải ảnh chụp bó hoa thật lên đơn → trạng thái chuyển thành `AWAITING_APPROVAL` (Chờ khách duyệt ảnh).
  3. Customer vào chi tiết đơn `/orders/:orderCode`, xem ảnh thật so sánh với mẫu đã đặt:
     * Bấm **"Duyệt & Cho giao ngay"** → trạng thái chuyển `SHIPPING` → Admin cập nhật `DELIVERED` khi giao xong.
     * Hoặc bấm **"Yêu cầu chỉnh sửa"** + nhập ghi chú (ví dụ: *"Thêm giúp mình nơ màu kem"*) → đơn quay lại `PREPARING` để shop sửa và gửi ảnh lại.

### UC-06: Thiệp điện tử QR (Không lộ giá)
* **Tác nhân:** Customer (xem trước/tải QR) & Recipient (quét QR).
* **Luồng chính:**
  1. Mỗi đơn hàng có URL `/card/:orderCode` và mã QR tương ứng.
  2. Khi người nhận quét mã QR, trang hiển thị hiệu ứng mở phong bì thư, nội dung lời chúc, tên người gửi (hoặc *"Một người thương bạn"* nếu chọn ẩn danh) và ảnh bó hoa — **tuyệt đối không hiển thị giá tiền hay hóa đơn**.
  3. Cuối trang thiệp có nút **"Chia sẻ khoảnh khắc nhận hoa — Nhận ngay Voucher 15%"** trỏ về `/share-voucher`.

### UC-07: Chia sẻ MXH kèm Hashtag nhận Voucher
* **Tác nhân:** Customer / Recipient & Admin.
* **Luồng chính:**
  1. Khách đăng bài/ảnh hoa kèm `#SaigonBloom` lên Facebook/Instagram/TikTok (không cần share link sản phẩm tránh lộ giá).
  2. Vào `/share-voucher`, dán link bài viết hoặc upload ảnh chụp màn hình bài đăng → lưu trạng thái `PENDING`.
  3. Admin vào `/admin/shares`, kiểm tra và bấm **"Duyệt"** → hệ thống tự sinh 1 mã Voucher cá nhân (ví dụ: `SHARE-A8K2`, giảm 15% tối đa 100k, HSD 30 ngày) lưu vào bảng `vouchers` gắn với tài khoản khách.

### UC-08: Sổ nhắc dịp đặc biệt (Occasion Reminder)
* **Tác nhân:** Customer.
* **Luồng chính:**
  1. Khách vào `/reminders`, tạo sự kiện: Tên dịp (*Sinh nhật Mẹ*), Người nhận (*Mẹ*), Ngày diễn ra, Tông màu/hoa thích.
  2. Hệ thống tính số ngày đếm ngược tới dịp và gợi ý sẵn 2–3 bó hoa phù hợp.
  3. Có nút **"Xem trước / Mô phỏng Email nhắc trước 3 ngày"** hiển thị mẫu email tự động kèm mã ưu đãi đặt sớm (`EARLY10`) phục vụ demo trực tiếp cho giảng viên.

### UC-09: Khiếu nại & Cam kết Đổi mới 2h / Hoàn tiền 100%
* **Tác nhân:** Customer & Admin.
* **Luồng chính:**
  1. Với đơn trạng thái `DELIVERED`, Customer bấm *"Báo lỗi chất lượng (Cam kết 100%)"*, chọn lý do (*Hoa dập/héo*, *Sai mẫu đã duyệt*, *Giao trễ giờ*), tải ảnh thực tế và chọn mong muốn (*Đổi bó mới trong 2h* hoặc *Hoàn tiền 100%*).
  2. Admin vào `/admin/complaints`, xem bằng chứng và bấm xác nhận xử lý → cập nhật trạng thái khiếu nại & hiển thị minh bạch cho khách.

### UC-10: Hỗ trợ trực tuyến (Live Chat 2-trong-1) & Liên hệ đa kênh
* **Tác nhân:** Guest / Customer & Admin.
* **Luồng chính:**
  1. **Chat trực tiếp qua Mascot (Live Chat):** Customer bấm vào Mascot → chọn tab *"Chat với nhân viên"* (hoặc bấm nút tắt *"Cần hỗ trợ thanh toán? Chat ngay"* tại `/checkout`, *"Trao đổi với shop"* tại `/orders/:orderCode` để tự động gắn `order_code`).
  2. Tin nhắn được lưu vào bảng `support_messages`; giao diện tự động cập nhật tin nhắn mới bằng polling (3 giây/lần) mà không cần tải lại trang.
  3. Admin mở `/admin/chat`, thấy danh sách hội thoại kèm trạng thái chưa đọc & ngữ cảnh mã đơn → nhập phản hồi gửi lại ngay cho khách.
  4. **Liên hệ / Góp ý / Đặt hoa sự kiện (`/contact`):** Bất kỳ khách nào (kể cả Guest) có thể điền form gửi yêu cầu vào bảng `contact_inquiries` (hiển thị tại `/admin/chat`), hoặc bấm nút mở nhanh **Messenger Fanpage SaigonBloom** / gọi **Hotline**.

---

## 5. Đề xuất lược đồ Database MySQL dùng chung (`schema.sql`)

Để Trường và Nam code song song không bị lệch cấu trúc dữ liệu, cả hai dùng chung **12 bảng cốt lõi** sau:

1. `users` (`id`, `full_name`, `email`, `password_hash`, `phone`, `role` [`customer`|`admin`], `created_at`)
2. `products` (`id`, `name`, `slug`, `price`, `original_price`, `description`, `flower_types` [JSON/text], `meaning`, `occasions` [JSON/text], `color_tone`, `recipient_tags` [JSON/text], `image_url`, `is_addon` [boolean: quà bán kèm], `is_flash_sale` [boolean], `flash_sale_price`, `flash_sale_stock`, `stock`, `created_at`)
3. `orders` (`id`, `order_code`, `user_id`, `subtotal`, `discount_amount`, `shipping_fee`, `total_amount`, `voucher_code`, `payment_method` [`vietqr`|`vnpay`|`momo`], `payment_status` [`paid`], `order_status` [`paid`|`preparing`|`awaiting_approval`|`shipping`|`delivered`|`cancelled`], `receiver_name`, `receiver_phone`, `district_hcm`, `delivery_address`, `delivery_date`, `delivery_slot`, `card_message`, `hide_price` [boolean], `is_anonymous` [boolean], `real_photo_url`, `approval_note`, `created_at`)
4. `order_items` (`id`, `order_id`, `product_id`, `product_name`, `unit_price`, `quantity`)
5. `vouchers` (`id`, `code`, `user_id` [nullable: null = mã chung, có id = mã cá nhân], `discount_type` [`percent`|`fixed`], `discount_value`, `max_discount`, `min_order_value`, `source` [`system`|`social_share`|`early_bird`], `is_used`, `expires_at`, `created_at`)
6. `social_shares` (`id`, `user_id`, `order_code` [nullable], `platform` [`facebook`|`instagram`|`tiktok`], `post_url`, `screenshot_url`, `status` [`pending`|`approved`|`rejected`], `issued_voucher_code`, `admin_note`, `created_at`)
7. `occasion_reminders` (`id`, `user_id`, `title`, `recipient_type`, `occasion_date`, `preferred_tone`, `note`, `created_at`)
8. `complaints` (`id`, `order_id`, `user_id`, `reason`, `description`, `evidence_photo_url`, `resolution_choice` [`replace_2h`|`refund_100`], `status` [`pending`|`processing`|`resolved`], `admin_response`, `created_at`)
9. `ai_scan_logs` (`id`, `user_id` [nullable], `guest_identifier`, `detected_flower`, `meaning`, `created_at`) *(dùng để giới hạn 3 lượt/ngày cho khách vãng lai)*
10. `card_templates_messages` (`id`, `occasion`, `recipient_type`, `message_text`) *(kho câu chúc mẫu cho Mascot & Checkout)*
11. `support_messages` (`id`, `user_id`, `order_code` [nullable], `sender_role` [`customer`|`admin`], `content`, `is_read`, `created_at`) *(lưu lịch sử Live Chat CSKH)*
12. `contact_inquiries` (`id`, `full_name`, `email`, `phone`, `inquiry_type` [`general`|`corporate_bulk`|`feedback`], `message`, `status` [`new`|`replied`], `created_at`) *(lưu Form Liên hệ / Đặt hoa doanh nghiệp / Góp ý)*

---

## 6. Bộ quy tắc nghiệp vụ bắt buộc (Business Rules)

1. **BR-01 (Giới hạn địa lý):** Chỉ cho phép checkout với địa chỉ thuộc **TP. Hồ Chí Minh**.
2. **BR-02 (Thanh toán 100%):** Không cung cấp tùy chọn COD; mọi đơn tạo thành công đều phải qua bước xác nhận thanh toán trước 100%.
3. **BR-03 (Chống lộ giá):** Trang Thiệp QR `/card/:orderCode` tuyệt đối không trả về hay hiển thị bất kỳ thông tin giá tiền nào từ API.
4. **BR-04 (Duyệt ảnh trước khi giao):** Trong luồng demo chuẩn, đơn hàng cần có bước Admin upload `real_photo_url` và Customer bấm duyệt trước khi chuyển trạng thái `shipping`.
5. **BR-05 (Kiểm soát chi phí AI):** Khách chưa đăng nhập chỉ được quét ảnh hoa tối đa **3 lần/ngày**; từ lần thứ 4 yêu cầu đăng nhập.
6. **BR-06 (Không làm phiền UX):** Mascot chỉ tự bật bong bóng thoại **1 lần duy nhất mỗi phiên truy cập** (lưu cờ `sessionStorage`).
7. **BR-07 (CSKH tại điểm chạm nhạy cảm):** Trang Thanh toán 100% (`/checkout`) và Trang Duyệt ảnh thật (`/orders/:orderCode`) bắt buộc có nút mở nhanh khung Live Chat tự động gắn ngữ cảnh/mã đơn để hỗ trợ khách kịp thời.
