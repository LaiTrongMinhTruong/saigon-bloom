# PHÂN CÔNG CÔNG VIỆC NHÓM — ĐỀ TÀI WEBSITE BÁN HOA SAIGONBLOOM

Tài liệu phân chia nhiệm vụ cho 4 thành viên theo đúng thế mạnh và đảm bảo tỷ lệ đóng góp đồng đều **25% / người** (dùng để điền trực tiếp vào Bảng phân chia nhiệm vụ đầu báo cáo).

> **Nguyên tắc phối hợp:**
> * **Trường & Nam** tự chia theo **cụm nghiệp vụ độc lập (Fullstack FE + BE)** và tự chuẩn bị bộ dữ liệu + ảnh sản phẩm mẫu để chủ động tốc độ.
> * **Phú** tập trung hoàn toàn vào **Fanpage Facebook**, **nội dung Truyền thông Xã hội** và **Slide + Kịch bản Demo**.
> * **Hiền** phụ trách **Báo cáo tổng thể** chuẩn theo cấu trúc 2 bài mẫu của TS. Nguyễn Thanh Tuấn.

---

## 1. Bảng tổng hợp phân công & tỷ lệ đóng góp

| STT | Thành viên | Vai trò chính | Phạm vi phụ trách | Tỷ lệ đóng góp |
| :---: | :--- | :--- | :--- | :---: |
| 1 | **Trường** | Lập trình Web (Cụm Thông minh, CSKH & Marketing) | Khung layout + PWA, Auth, AI nhận diện hoa, Mascot 2-trong-1 (Trợ lý chọn hoa + Live Chat phía khách), Trang Liên hệ `/contact`, Sổ nhắc dịp, Share MXH nhận Voucher, Chuẩn bị 50% dữ liệu/ảnh hoa | **25%** |
| 2 | **Nam** | Lập trình Web (Cụm Bán hàng, Thanh toán & Admin) | Database `schema.sql` (12 bảng), Trang chủ/Sản phẩm, Flash Sale cuối ngày, Giỏ hàng & Checkout 100% TP.HCM, Thiệp QR, Trang Admin (duyệt ảnh thật/Live Chat/Liên hệ/share/khiếu nại), Chuẩn bị 50% dữ liệu/ảnh hoa | **25%** |
| 3 | **Hiền** | Trưởng nhóm Báo cáo | Soạn thảo toàn bộ nội dung Báo cáo chính (Chương 1, 2, 3, 4, 5, 6), phân tích thị trường/đối thủ/SWOT/Canvas, quy trình & hệ thống chính sách, biên tập & định dạng nộp bản cuối | **25%** |
| 4 | **Phú** | Truyền thông Fanpage & Thuyết trình | Xây dựng Fanpage Facebook hoàn chỉnh, viết mục Truyền thông MXH gửi Hiền ghép báo cáo, thiết kế Slide thuyết trình & soạn kịch bản Demo bảo vệ | **25%** |

---

## 2. Chi tiết đầu việc từng thành viên

### A. Trường — Cụm Web Thông minh, Khách hàng & Marketing
Tham chiếu đặc tả kỹ thuật tại [02-dac-ta-he-thong-web.md](file:///media/truong/Main%20Storage%20Disk/University/Third_Year/Thuong%20mai%20dien%20tu/docs/02-dac-ta-he-thong-web.md):
- [ ] **Khởi tạo khung chung & Mobile PWA:** Thiết lập cấu trúc Vite + React + TS + Tailwind, Header/Footer, Responsive Mobile-First và file `manifest.json` (PWA Thêm vào màn hình chính).
- [ ] **Đăng ký / Đăng nhập / Tài khoản:** Hoàn thiện luồng Auth + nút đăng nhập nhanh tài khoản Demo (1 tài khoản Customer, 1 tài khoản Admin).
- [ ] **Tính năng AI Nhận diện hoa qua ảnh (`/ai-scan`):** Upload ảnh → gọi Gemini Vision API (kèm dữ liệu fallback dự phòng) → hiển thị tên, ý nghĩa, dịp tặng + gợi ý sản phẩm/quà kèm từ MySQL; giới hạn 3 lượt/ngày cho khách chưa đăng nhập.
- [ ] **Mascot Trợ lý 2-trong-1 (Chọn hoa + Live Chat phía khách):** Thiết kế nhân vật SVG liếc mắt theo chuột, tự bật bong bóng thoại khi khách lướt lâu chưa mua (1 lần/phiên) → mở khung 2 tab: **Tab 1** Quiz 4 bước (*Tặng ai – Dịp gì – Ngân sách – Tông màu*) trả về Top 3 mẫu hoa + câu chúc mẫu; **Tab 2** Chat trực tiếp với Nhân viên CSKH (polling 3s, hỗ trợ đính kèm mã đơn từ nút tắt ở Checkout/Duyệt ảnh).
- [ ] **Trang Liên hệ & Góp ý (`/contact`):** Form gửi yêu cầu tư vấn/đặt hoa doanh nghiệp/góp ý (lưu bảng `contact_inquiries`), địa chỉ shop TP.HCM, nút kết nối nhanh **Messenger Fanpage** của Phú & gọi **Hotline (`tel:`)**.
- [ ] **Sổ nhắc dịp đặc biệt (`/reminders`):** CRUD ngày kỷ niệm + hiển thị số ngày đếm ngược + nút mô phỏng xem trước Email nhắc lịch trước 3 ngày kèm voucher đặt sớm.
- [ ] **Nộp minh chứng Share MXH & Ví Voucher (`/share-voucher`, `/vouchers`):** Form gửi link/ảnh bài đăng có `#SaigonBloom` + màn hình xem danh sách mã giảm giá đã được duyệt.
- [ ] **Dữ liệu & Ảnh sản phẩm (phần 1):** Cùng Nam chuẩn bị bộ ảnh hoa & câu chúc mẫu nạp vào `seed.sql`; chụp ảnh màn hình các tính năng mình phụ trách gửi Hiền & Phú.

### B. Nam — Cụm Lõi Bán hàng, Dòng tiền 100%, Thiệp QR & Admin
Tham chiếu đặc tả kỹ thuật tại [02-dac-ta-he-thong-web.md](file:///media/truong/Main%20Storage%20Disk/University/Third_Year/Thuong%20mai%20dien%20tu/docs/02-dac-ta-he-thong-web.md):
- [ ] **Database & Backend nền:** Tạo `database/schema.sql` (**12 bảng** thống nhất, gồm cả `support_messages` và `contact_inquiries`) và `database/seed.sql` (20–25 bó hoa, phụ kiện bán kèm, voucher, tài khoản mẫu) + khởi tạo server Express kết nối MySQL.
- [ ] **Trang chủ, Danh sách & Chi tiết sản phẩm (`/`, `/products`, `/products/:slug`):** Lọc đa tiêu chí (dịp, loài hoa, tông màu, giá), chọn quà bán kèm (gấu/socola/thiệp).
- [ ] **Flash Sale "Giải cứu hoa tươi cuối ngày" (`/flash-sale`):** Đồng hồ đếm ngược (có nút demo mở khung giờ nhanh), giá giảm 30–40%, thanh tồn kho giới hạn.
- [ ] **Giỏ hàng & Checkout chuẩn ngành hoa (`/cart`, `/checkout`):**
  * Khóa khu vực chỉ cho giao **TP. Hồ Chí Minh** (báo lỗi thân thiện nếu chọn tỉnh khác).
  * Chọn ngày & khung giờ giao 2–4h, nhập lời chúc, tick **Ẩn giá** / **Gửi ẩn danh**, áp dụng Voucher.
  * **Bắt buộc thanh toán trước 100%** kèm mã VietQR động & nút mô phỏng xác nhận thanh toán thành công.
- [ ] **Theo dõi đơn hàng & Duyệt ảnh thật (`/orders/:orderCode`):** Hiển thị timeline trạng thái, màn hình xem ảnh bó hoa cắm thật để khách bấm *"Duyệt giao"* hoặc *"Yêu cầu chỉnh sửa"*, kèm form gửi khiếu nại **Cam kết 100%** (Đổi mới 2h / Hoàn tiền 100%).
- [ ] **Thiệp điện tử QR (`/card/:orderCode`):** Sinh mã QR cho mỗi đơn + trang thiệp điện tử cho người nhận quét (không lộ giá, có nút dẫn sang Share nhận Voucher).
- [ ] **Trang Quản trị Admin (`/admin/*`):** Quản lý sản phẩm & bật/tắt Flash Sale; quản lý đơn hàng & **upload ảnh hoa thật gửi khách duyệt**; **trả lời Live Chat trực tuyến & xử lý Form Liên hệ (`/admin/chat`)**; duyệt 1 click minh chứng Share MXH tự động cấp Voucher; xử lý khiếu nại 100%.
- [ ] **Dữ liệu & Ảnh sản phẩm (phần 2):** Cùng Trường chuẩn bị ảnh & nạp `seed.sql`; chụp ảnh màn hình các tính năng mình phụ trách gửi Hiền & Phú.

### C. Hiền — Báo cáo chính (Nghiệp vụ Thương mại Điện tử)
Tham chiếu nội dung nền tại [01-mo-hinh-kinh-doanh.md](file:///media/truong/Main%20Storage%20Disk/University/Third_Year/Thuong%20mai%20dien%20tu/docs/01-mo-hinh-kinh-doanh.md) và cấu trúc từ 2 báo cáo mẫu ([BaoCaoTMDT1.pdf](file:///media/truong/Main%20Storage%20Disk/University/Third_Year/Thuong%20mai%20dien%20tu/BaoCaoTMDT1.pdf), [BAOCAO_TMĐT2.pdf](file:///media/truong/Main%20Storage%20Disk/University/Third_Year/Thuong%20mai%20dien%20tu/BAOCAO_TMĐT2.pdf)):
- [ ] **Phần mở đầu & Bảng biểu:** Trang bìa chuẩn HCMUTE (GVHD: TS. Nguyễn Thanh Tuấn), Lời cảm ơn, Bảng phân chia nhiệm vụ (25%/người), Mục lục, Danh mục hình ảnh/bảng biểu.
- [ ] **Chương 1 — Tổng quan & Mục tiêu đề tài:** Thực trạng TMĐT ngành hoa tươi tại TP.HCM, đặc thù hàng tươi sống & quà tặng, mục tiêu xây dựng SaigonBloom.
- [ ] **Chương 2 — Phân tích thị trường, Đối thủ & Mô hình kinh doanh:** Chân dung khách hàng, so sánh đối thủ (*Dalat Hasfarm, Hoa Yêu Thương, Flowercorner*), phân tích SWOT, mô hình B2C + O2O nội thành TP.HCM, Business Model Canvas.
- [ ] **Chương 3 — Giới thiệu Website & Phân tích 7 Nghiệp vụ đặc biệt + CSKH:** Chèn ảnh chụp màn hình từ Trường & Nam, giải thích rõ **Lợi ích cho khách hàng** và **Lợi ích cho doanh nghiệp** của từng nghiệp vụ và dịch vụ **CSKH trực tuyến** (Mascot 2-trong-1, Live Chat gắn điểm chạm thanh toán/duyệt ảnh, liên hệ đa kênh).
- [ ] **Chương 4 — Quy trình bán hàng, Thanh toán 100% & Giao nhận TP.HCM:** Vẽ/mô tả sơ đồ quy trình từ lúc đặt hàng → thanh toán 100% → cắm hoa & duyệt ảnh thật → giao hỏa tốc 2–4h → xử lý hoa tồn cuối ngày → hậu mãi.
- [ ] **Chương 5 — Chiến lược Marketing Đa kênh & Giữ chân khách hàng:** Tổng hợp chiến lược phễu (AI kéo khách, Mascot chốt đơn, Flash Sale, Sổ nhắc dịp, Thiệp QR & Share ẩn giá nhận Voucher) + **ghép phần Fanpage Facebook do Phú cung cấp**.
- [ ] **Chương 6 — Hệ thống Chính sách & Kết luận:** Trình bày chặt chẽ Chính sách thanh toán trước 100%, Chính sách Cam kết chất lượng & Đổi mới 2h/Hoàn tiền 100%, Chính sách giao hàng TP.HCM, Chính sách hủy đơn, Chính sách bảo mật & ẩn giá; Tổng kết ưu/nhược điểm & Hướng phát triển.
- [ ] **Hoàn thiện bản nộp:** Rà soát thống nhất tên thương hiệu, đánh số hình ảnh, xuất file Word & PDF chuẩn chỉnh.

### D. Phú — Fanpage Facebook, Truyền thông Xã hội & Slide/Demo
- [ ] **Lập Fanpage Facebook thật cho SaigonBloom:**
  * Thiết lập Avatar (logo đơn giản), Ảnh bìa, phần Giới thiệu (địa chỉ TP.HCM, cam kết 100% chất lượng, link website, nút CTA *"Đặt hoa ngay"*).
  * Đăng **6–8 bài viết chất lượng** phủ đủ các góc độ kinh doanh:
    1. Bài ra mắt thương hiệu & cam kết giao hỏa tốc nội thành TP.HCM.
    2. Bài giới thiệu công cụ **AI Quét ảnh hoa miễn phí** (kèm link kéo về `/ai-scan`).
    3. Bài giới thiệu **Mascot Trợ lý chọn hoa 15 giây** cho người không rành hoa.
    4. Bài công bố **Cam kết 100% chất lượng — Duyệt ảnh thật trước khi giao** (giải thích lợi ích thanh toán trước).
    5. Bài thông báo khung giờ vàng **Flash Sale Giải cứu hoa tươi cuối ngày (17h–20h)**.
    6. Bài phát động minigame **Chia sẻ khoảnh khắc nhận hoa kèm `#SaigonBloom` nhận Voucher 15%** (nhấn mạnh tinh tế, không lộ giá).
    7. Bài chia sẻ kiến thức ý nghĩa loài hoa & câu chuyện Thiệp điện tử QR.
- [ ] **Viết mục Truyền thông Xã hội & Giải pháp Mobile (gửi Hiền ghép Chương 5):** Chụp ảnh toàn bộ Fanpage + các bài đăng tiêu biểu; viết nội dung giải thích chiến lược dùng Facebook giải quyết thói quen lướt điện thoại của khách hàng và kéo traffic về Website PWA chốt đơn.
- [ ] **Thiết kế Slide thuyết trình:** Cô đọng, trực quan, tập trung vào **Bài toán kinh doanh – 7 Nghiệp vụ đổi mới – Quy trình vận hành & Chính sách – Hiệu quả Marketing** (hạn chế chữ dày, ưu tiên sơ đồ và ảnh chụp web/Fanpage).
- [ ] **Soạn kịch bản Demo 7–10 phút:** Sắp xếp luồng demo liền mạch từ A→Z (Facebook kéo vào Web → AI quét ảnh → Mascot gợi ý → Đặt hàng TP.HCM thanh toán 100% VietQR → Admin gửi ảnh thật & Khách duyệt → Quét Thiệp QR không lộ giá → Share nhận Voucher & Admin duyệt 1 click → Sổ nhắc dịp & Flash Sale cuối ngày).

---

## 3. Checklist bàn giao chéo giữa các thành viên

Để không ai phải chờ đợi nhau quá lâu, các đầu mối bàn giao cần rõ ràng như sau:

| Người gửi | Bàn giao nội dung | Người nhận |
| :--- | :--- | :--- |
| **Nam → Trường** | File `schema.sql` & `seed.sql` chốt cấu trúc 12 bảng MySQL | Trường (để code chung DB, không lệch tên cột) |
| **Phú → Trường** | Link Fanpage Facebook & Messenger Fanpage SaigonBloom | Trường (gắn vào nút liên hệ nhanh trên Footer & `/contact`) |
| **Trường & Nam → Hiền, Phú** | Bộ ảnh chụp màn hình đầy đủ tất cả chức năng Web (cả giao diện Desktop & Mobile/PWA) + tài khoản Demo | Hiền (chèn Chương 3, 4, 5) & Phú (chèn Slide + gắn minh họa Fanpage) |
| **Phú → Hiền** | Ảnh chụp Fanpage Facebook, bài đăng mẫu & đoạn viết mục Truyền thông Xã hội (Omnichannel Mobile) | Hiền (ghép trực tiếp vào Chương 5 Báo cáo) |
| **Hiền → Phú** | Số liệu/nội dung tóm tắt SWOT, Đối thủ, Chính sách & Mô hình Canvas | Phú (đồng bộ số liệu vào Slide thuyết trình) |
| **Cả 4 thành viên** | Chốt tên thương hiệu **SaigonBloom** (hoặc tên khác nếu đổi) ngay từ đầu | Toàn nhóm (tránh lệch tên giữa Web, Fanpage và Báo cáo) |
