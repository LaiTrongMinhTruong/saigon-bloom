-- =============================================================
-- SAIGONBLOOM - SAMPLE SEED DATA (Vietnamese Flower Store)
-- Local curated photography under /images/flowers/
-- Demo password for both accounts: 123456
-- =============================================================

USE saigon_bloom;

SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE support_messages;
TRUNCATE TABLE contact_inquiries;
TRUNCATE TABLE card_templates_messages;
TRUNCATE TABLE ai_scan_logs;
TRUNCATE TABLE complaints;
TRUNCATE TABLE occasion_reminders;
TRUNCATE TABLE social_shares;
TRUNCATE TABLE vouchers;
TRUNCATE TABLE order_items;
TRUNCATE TABLE orders;
TRUNCATE TABLE products;
TRUNCATE TABLE users;
SET FOREIGN_KEY_CHECKS = 1;

-- 1. Users (Demo Customer & Admin, password: "123456")
INSERT INTO users (id, full_name, email, password_hash, phone, role) VALUES
(1, 'Nguyễn Minh Trường', 'khachhang@saigonbloom.vn', '$2b$10$8K1p/a0dL1LXMIgoEDFrwOfMQbM5q4F1pX6R9b7J2N5vW1m0O3eQe', '0909123456', 'customer'),
(2, 'Quản trị SaigonBloom', 'admin@saigonbloom.vn', '$2b$10$8K1p/a0dL1LXMIgoEDFrwOfMQbM5q4F1pX6R9b7J2N5vW1m0O3eQe', '0909888999', 'admin');

-- 2. Products (12 Bouquets + 4 Add-on Gifts; 4 items active in Flash Sale End-of-Day)
INSERT INTO products (
  id, name, slug, price, original_price, description,
  flower_types, meaning, occasions, color_tone, recipient_tags,
  image_url, is_addon, is_flash_sale, flash_sale_price, flash_sale_stock, stock
) VALUES
(1, 'Bó Hồng Đỏ Nồng Nàn — Red Velvet', 'bo-hong-do-nong-nan-red-velvet', 650000, 750000,
 'Bó 15 bông hoa hồng đỏ Ecuador Đà Lạt phối baby trắng nhập khẩu, gói giấy lụa đen viền vàng cổ điển.',
 '["Hoa hồng đỏ", "Hoa baby trắng"]',
 'Biểu tượng của tình yêu nồng cháy, sự chung thủy và lời khẳng định trái tim chân thành.',
 '["Tỏ tình–Kỷ niệm", "Sinh nhật"]', 'Đỏ nồng nàn', '["Người yêu"]',
 '/images/flowers/p01-red-rose.jpg',
 0, 0, NULL, 0, 25),

(2, 'Nắng Ban Mai — Hướng Dương Rực Rỡ', 'nang-ban-mai-huong-duong-ruc-ro', 480000, 550000,
 '7 bông hướng dương tươi cắt sáng sớm kết hợp cúc tana và lá bạc, gói giấy kraft mộc mang năng lượng tích cực.',
 '["Hoa hướng dương", "Cúc tana"]',
 'Tượng trưng cho niềm tin, khát vọng vươn lên và lời chúc thành công rực rỡ.',
 '["Sinh nhật", "Khai trương", "Cảm ơn"]', 'Vàng rực rỡ', '["Bạn bè", "Sếp & Đối tác", "Mẹ"]',
 '/images/flowers/p02-sunflower.jpg',
 0, 1, 320000, 6, 18),

(3, 'Ký Ức Ngọt Ngào — Hồng Pastel & Cát Tường', 'ky-uc-ngot-ngao-hong-pastel-cat-tuong', 540000, 620000,
 'Sự hòa quyện dịu dàng giữa hồng kem dâu, cát tường hồng và lá khuynh diệp thơm nhẹ theo phong cách thơ mộng.',
 '["Hoa hồng pastel", "Hoa cát tường"]',
 'Mang thông điệp yêu thương nhẹ nhàng, trân trọng và lời chúc bình an, may mắn.',
 '["Sinh nhật", "Tỏ tình–Kỷ niệm", "Cảm ơn"]', 'Hồng pastel', '["Người yêu", "Mẹ", "Bạn bè"]',
 '/images/flowers/p03-pastel-rose.jpg',
 0, 0, NULL, 0, 22),

(4, 'Tulip Hà Lan Tinh Khôi', 'tulip-ha-lan-tinh-khoi', 890000, 990000,
 '10 cành hoa Tulip trắng kem nhập khẩu tươi giòn, gói giấy linen mộc tối giản thanh lịch.',
 '["Hoa tulip", "Hoa baby trắng"]',
 'Đại diện cho sự thuần khiết, lời xin lỗi chân thành và khởi đầu mới trọn vẹn.',
 '["Tỏ tình–Kỷ niệm", "Xin lỗi", "Sinh nhật"]', 'Trắng tinh khôi', '["Người yêu", "Bạn bè"]',
 '/images/flowers/p04-tulip.jpg',
 0, 0, NULL, 0, 12),

(5, 'Giỏ Hoa Tri Ân — Cẩm Chướng & Hồng Kem', 'gio-hoa-tri-an-cam-chuong-hong-kem', 720000, 800000,
 'Giỏ mây đan thủ công cắm đầy hoa cẩm chướng hồng, hồng kem Đà Lạt và lan tường thanh nhã.',
 '["Hoa cẩm chướng", "Hoa hồng kem"]',
 'Bày tỏ lòng biết ơn sâu sắc, sự kính trọng và chúc sức khỏe đến mẹ hoặc người lớn tuổi.',
 '["Sinh nhật", "Cảm ơn"]', 'Hồng pastel', '["Mẹ", "Sếp & Đối tác"]',
 '/images/flowers/p05-carnation-basket.jpg',
 0, 0, NULL, 0, 15),

(6, 'Kệ Hoa Khai Trương Hồng Phát', 'ke-hoa-khai-truong-hong-phat', 1450000, 1650000,
 'Kệ hoa 2 tầng rực rỡ phối đồng tiền đỏ, hướng dương, hồng môn và lan mokara vàng cao cấp.',
 '["Hoa hướng dương", "Hoa đồng tiền", "Hoa lan"]',
 'Lời chúc khai trương hồng phát, tài lộc dồi dào và hợp tác bền vững.',
 '["Khai trương"]', 'Đỏ nồng nàn', '["Sếp & Đối tác"]',
 '/images/flowers/p06-grand-opening.jpg',
 0, 0, NULL, 0, 10),

(7, 'Bó Baby Trắng Mây Ngàn', 'bo-baby-trang-may-ngan', 360000, 420000,
 'Bó hoa baby trắng nhập khẩu xòe tròn bồng bềnh như đám mây, gói giấy kraft cổ điển thắt nơ vải bố.',
 '["Hoa baby trắng"]',
 'Tình cảm trong sáng, chân thành và lời xin lỗi nhẹ nhàng dễ chạm trái tim.',
 '["Xin lỗi", "Sinh nhật", "Tỏ tình–Kỷ niệm"]', 'Trắng tinh khôi', '["Người yêu", "Bạn bè"]',
 '/images/flowers/p07-baby-breath.jpg',
 0, 1, 240000, 5, 20),

(8, 'Cẩm Tú Cầu Xanh Mơ Màng', 'cam-tu-cau-xanh-mo-mang', 590000, 650000,
 '3 bông cẩm tú cầu Đà Lạt size đại kết hợp hồng trắng và lá bạc khuynh diệp thơm mát.',
 '["Hoa cẩm tú cầu", "Hoa hồng trắng"]',
 'Biểu tượng của lòng biết ơn, sự thấu hiểu chân thành và lời xin lỗi sâu sắc.',
 '["Xin lỗi", "Cảm ơn", "Sinh nhật"]', 'Trắng tinh khôi', '["Người yêu", "Mẹ", "Bạn bè"]',
 '/images/flowers/p08-hydrangea.jpg',
 0, 0, NULL, 0, 14),

(9, 'Hộp Hoa Mẫu Đơn Sang Trọng', 'hop-hoa-mau-don-sang-trong', 1290000, 1450000,
 'Hộp tròn phong cách Pháp phối mẫu đơn hồng phấn, hồng Ohara thơm ngát và lá bạc nhập.',
 '["Hoa mẫu đơn", "Hoa hồng pastel"]',
 'Tượng trưng cho sự phú quý, duyên dáng và lời chúc thịnh vượng viên mãn.',
 '["Tỏ tình–Kỷ niệm", "Sinh nhật", "Khai trương"]', 'Hồng pastel', '["Người yêu", "Sếp & Đối tác", "Mẹ"]',
 '/images/flowers/p09-peony-box.jpg',
 0, 0, NULL, 0, 8),

(10, 'Cúc Tana Đồng Nội — Bình Yên', 'cuc-tana-dong-noi-binh-yen', 340000, 390000,
 'Bó cúc tana nhỏ xinh rực sáng, gói giấy báo vintage mộc mạc — cực hợp tặng bạn thân hoặc cắm bàn.',
 '["Cúc tana"]',
 'Sự gắn kết giản dị, niềm vui bé nhỏ mỗi ngày và lời động viên ấm áp.',
 '["Sinh nhật", "Cảm ơn"]', 'Vàng rực rỡ', '["Bạn bè", "Tự cắm nhà"]',
 '/images/flowers/p10-daisy-tana.jpg',
 0, 1, 210000, 8, 30),

(11, 'Lan Hồ Điệp Vàng Quý Phái (3 Cành)', 'lan-ho-diep-vang-quy-phai', 1350000, 1500000,
 'Chậu gốm sứ trắng men mộc trồng 3 cành lan hồ điệp vàng Đà Lạt tươi bền 3–4 tuần.',
 '["Hoa lan", "Lan hồ điệp"]',
 'Biểu trưng cho tài lộc, đẳng cấp và sự trân trọng đặc biệt dành cho đối tác hoặc bậc sinh thành.',
 '["Khai trương", "Cảm ơn", "Sinh nhật"]', 'Vàng rực rỡ', '["Sếp & Đối tác", "Mẹ"]',
 '/images/flowers/p11-orchid.jpg',
 0, 0, NULL, 0, 9),

(12, 'Bó Hoa Cắm Nhà — Mix Mùa Xuân', 'bo-hoa-cam-nha-mix-mua-xuan', 350000, 350000,
 'Bó hoa tươi cắt trong ngày gồm hồng Đà Lạt, cát tường và lá xanh — gói giấy kraft tối giản chuyên cắm bình trang trí phòng khách.',
 '["Hoa hồng pastel", "Hoa cát tường", "Cúc tana"]',
 'Mang hơi thở thiên nhiên tươi mới vào góc nhà, tiết kiệm và giảm lãng phí hoa tươi.',
 '["Cảm ơn", "Sinh nhật"]', 'Hồng pastel', '["Tự cắm nhà", "Bạn bè"]',
 '/images/flowers/p12-home-mix.jpg',
 0, 1, 199000, 7, 15),

-- Add-on Gifts (Quà bán kèm - Cross-sell)
(13, 'Thiệp Chúc Mừng Mỹ Thuật Ép Kim', 'thiep-chuc-mung-my-thuat-ep-kim', 35000, 45000,
 'Thiệp giấy mỹ thuật dày 300gsm ép kim cổ điển, in sẵn lời chúc & mã QR thiệp điện tử SaigonBloom.',
 '["Phụ kiện"]', 'Lưu giữ lời nhắn chân thành bên cạnh bó hoa tươi.',
 '["Sinh nhật", "Tỏ tình–Kỷ niệm", "Cảm ơn", "Xin lỗi"]', 'Ngẫu nhiên', '["Người yêu", "Mẹ", "Bạn bè", "Sếp & Đối tác"]',
 '/images/flowers/p13-card.jpg',
 1, 0, NULL, 0, 100),

(14, 'Gấu Bông Teddy Mini 25cm', 'gau-bong-teddy-mini-25cm', 145000, 180000,
 'Gấu bông Teddy lông xoắn mềm mịn thắt nơ vải lanh, kết hợp dịu dàng cùng bó hoa tặng người thương.',
 '["Phụ kiện"]', 'Món quà lưu niệm ấm áp ở bên người thương lâu dài sau khi hoa tàn.',
 '["Sinh nhật", "Tỏ tình–Kỷ niệm", "Xin lỗi"]', 'Ngẫu nhiên', '["Người yêu", "Bạn bè"]',
 '/images/flowers/p14-teddy.jpg',
 1, 0, NULL, 0, 50),

(15, 'Hộp Socola Nama Tươi Thủ Công (12 viên)', 'hop-socola-nama-tuoi-thu-cong', 195000, 230000,
 'Socola tươi vị cacao Bỉ tan chảy kèm túi giữ lạnh mini, tăng độ ngọt ngào cho món quà.',
 '["Phụ kiện"]', 'Ngọt ngào, tinh tế và dễ tạo bất ngờ trong các dịp kỷ niệm hoặc tỏ tình.',
 '["Tỏ tình–Kỷ niệm", "Sinh nhật", "Xin lỗi"]', 'Ngẫu nhiên', '["Người yêu", "Bạn bè"]',
 '/images/flowers/p15-chocolate.jpg',
 1, 0, NULL, 0, 40),

(16, 'Bình Thủy Tinh Cổ Cao Tối Giản', 'binh-thuy-tinh-co-cao-toi-gian', 120000, 150000,
 'Bình thủy tinh dáng trụ cao 24cm phong cách Bắc Âu, rất hợp mua kèm hoa Giải cứu cuối ngày về cắm bàn.',
 '["Phụ kiện"]', 'Giúp giữ hoa tươi lâu hơn và tô điểm góc làm việc tinh tế.',
 '["Cảm ơn", "Sinh nhật"]', 'Ngẫu nhiên', '["Tự cắm nhà", "Mẹ", "Bạn bè"]',
 '/images/flowers/p16-vase.jpg',
 1, 0, NULL, 0, 35);

-- 3. Vouchers
INSERT INTO vouchers (code, user_id, discount_type, discount_value, max_discount, min_order_value, source, is_used, expires_at) VALUES
('WELCOME10', NULL, 'percent', 10, 80000, 300000, 'system', 0, DATE_ADD(NOW(), INTERVAL 90 DAY)),
('SAIGON50K', NULL, 'fixed', 50000, 50000, 500000, 'system', 0, DATE_ADD(NOW(), INTERVAL 90 DAY)),
('EARLY10', 1, 'percent', 10, 100000, 350000, 'early_bird', 0, DATE_ADD(NOW(), INTERVAL 60 DAY)),
('SHARE-BLOOM15', 1, 'percent', 15, 100000, 300000, 'social_share', 0, DATE_ADD(NOW(), INTERVAL 30 DAY));

-- 4. Demo Orders
INSERT INTO orders (
  id, order_code, user_id, subtotal, discount_amount, shipping_fee, total_amount,
  voucher_code, payment_method, payment_status, order_status,
  receiver_name, receiver_phone, district_hcm, delivery_address,
  delivery_date, delivery_slot, card_message, hide_price, is_anonymous,
  real_photo_url
) VALUES
(1, 'SB-2026-0001', 1, 685000, 68500, 0, 616500,
 'WELCOME10', 'vietqr', 'paid', 'awaiting_approval',
 'Trần Thảo Vy', '0908555666', 'TP. Thủ Đức', '45 Hoàng Diệu 2, Phường Linh Trung',
 CURDATE(), 'Chiều 14h00 - 17h00',
 'Chúc mừng sinh nhật em! Mong mọi điều dịu dàng và rực rỡ nhất luôn ở bên em mỗi ngày.',
 1, 0,
 '/images/flowers/p01-red-rose.jpg'),

(2, 'SB-2026-0002', 1, 720000, 0, 0, 720000,
 NULL, 'vietqr', 'paid', 'delivered',
 'Cô Nguyễn Thị Lan', '0912333444', 'Quận 1', '88 Nguyễn Huệ, Phường Bến Nghé',
 DATE_SUB(CURDATE(), INTERVAL 2 DAY), 'Sáng 08h00 - 11h00',
 'Con cảm ơn Mẹ đã luôn là điểm tựa bình yên nhất của gia đình. Chúc Mẹ luôn khỏe mạnh và thật nhiều niềm vui!',
 1, 0,
 '/images/flowers/p05-carnation-basket.jpg');

INSERT INTO order_items (order_id, product_id, product_name, unit_price, quantity) VALUES
(1, 1, 'Bó Hồng Đỏ Nồng Nàn — Red Velvet', 650000, 1),
(1, 13, 'Thiệp Chúc Mừng Mỹ Thuật Ép Kim', 35000, 1),
(2, 5, 'Giỏ Hoa Tri Ân — Cẩm Chướng & Hồng Kem', 720000, 1);

-- 5. Sample Social Share submission (1 pending for Admin review)
INSERT INTO social_shares (user_id, order_code, platform, post_url, status) VALUES
(1, 'SB-2026-0002', 'facebook', 'https://facebook.com/saigonbloom.vn/posts/saigonbloom-01', 'pending');

-- 6. Demo Occasion Reminders
INSERT INTO occasion_reminders (user_id, title, recipient_type, occasion_date, preferred_tone, note) VALUES
(1, 'Sinh nhật Mẹ', 'Mẹ', DATE_ADD(CURDATE(), INTERVAL 5 DAY), 'Hồng pastel', 'Mẹ thích hoa cẩm chướng và tông nhẹ nhàng'),
(1, 'Kỷ niệm 2 năm yêu nhau', 'Người yêu', DATE_ADD(CURDATE(), INTERVAL 18 DAY), 'Đỏ nồng nàn', 'Gửi kèm socola nama và ẩn giá');

-- 7. Card Template Messages
INSERT INTO card_templates_messages (occasion, recipient_type, message_text) VALUES
('Sinh nhật', 'Người yêu', 'Chúc mừng sinh nhật người thương! Cảm ơn em đã đến và làm mỗi ngày của anh đều rực rỡ như bó hoa này.'),
('Sinh nhật', 'Người yêu', 'Tuổi mới luôn dịu dàng, hạnh phúc và mãi rạng rỡ bên anh em nhé. Happy Birthday!'),
('Sinh nhật', 'Mẹ', 'Chúc mừng sinh nhật Mẹ yêu! Con cầu mong Mẹ luôn mạnh khỏe, an vui và trẻ mãi bên gia đình mình.'),
('Sinh nhật', 'Mẹ', 'Mừng ngày sinh của Mẹ — người phụ nữ tuyệt vời nhất đời con. Chúc Mẹ luôn bình an và thật nhiều nụ cười!'),
('Sinh nhật', 'Bạn bè', 'Tuổi mới thật nhiều niềm vui, tiền đầy túi, tim đầy tình và lúc nào cũng tươi tắn như hoa nhé!'),
('Sinh nhật', 'Sếp & Đối tác', 'Kính chúc Anh/Chị tuổi mới sức khỏe dồi dào, vạn sự hanh thông và gặt hái thật nhiều thành công rực rỡ!'),
('Tỏ tình–Kỷ niệm', 'Người yêu', 'Mỗi bông hoa ở đây thay lời anh muốn nói: cảm ơn em vì đã luôn đồng hành. Yêu em thật nhiều!'),
('Tỏ tình–Kỷ niệm', 'Người yêu', 'Chúc mừng kỷ niệm của đôi mình — mong những ngày tháng phía trước vẫn luôn ngọt ngào như thuở ban đầu.'),
('Xin lỗi', 'Người yêu', 'Anh biết mình đã sai và làm em buồn. Mong bó hoa nhỏ này thay lời xin lỗi chân thành nhất từ anh.'),
('Xin lỗi', 'Bạn bè', 'Cho mình gửi lời xin lỗi chân thành nhất. Mong bó hoa nhỏ này mang lại nụ cười cho bạn hôm nay!'),
('Khai trương', 'Sếp & Đối tác', 'Kính chúc Quý công ty khai trương hồng phát, vạn sự hanh thông và gặt hái thật nhiều thành công rực rỡ!'),
('Khai trương', 'Bạn bè', 'Chúc mừng khai trương hồng phát! Chúc tiệm luôn đông khách, buôn may bán đắt mỗi ngày nhé!'),
('Cảm ơn', 'Mẹ', 'Cảm ơn Mẹ vì tất cả những hy sinh thầm lặng. Chúc Mẹ mỗi ngày đều ngập tràn bình an và nụ cười.'),
('Cảm ơn', 'Sếp & Đối tác', 'Xin gửi lời cảm ơn chân thành đến Anh/Chị vì sự hỗ trợ quý báu. Chúc Anh/Chị thật nhiều sức khỏe và thành công!'),
('Cảm ơn', 'Bạn bè', 'Cảm ơn bạn vì đã luôn ở bên khi mình cần. Chúc bạn một ngày thật nhẹ nhàng và tươi vui!');

-- 8. Demo Support Messages (Live Chat)
INSERT INTO support_messages (user_id, order_code, sender_role, content, is_read) VALUES
(1, 'SB-2026-0001', 'customer', 'Chào shop, mình vừa đặt đơn SB-2026-0001, shop nhớ ẩn giá trên phiếu giao giúp mình nhé!', 1),
(1, 'SB-2026-0001', 'admin', 'Dạ SaigonBloom đã ghi nhận ạ! Tất cả đơn quà tặng đều mặc định ẩn giá, shop cũng vừa gửi ảnh bó hoa thật để anh duyệt trước khi giao ạ.', 0);
