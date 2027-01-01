-- =============================================================
-- SAIGONBLOOM - DATABASE SCHEMA (MySQL 8+)
-- 12 core tables aligned with docs/02-dac-ta-he-thong-web.md
-- =============================================================

CREATE DATABASE IF NOT EXISTS saigon_bloom
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE saigon_bloom;

-- 1. Users
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  phone VARCHAR(20) DEFAULT NULL,
  role ENUM('customer', 'admin') NOT NULL DEFAULT 'customer',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Products (Bouquets + Add-on Gifts + Flash Sale End-of-Day)
CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(180) NOT NULL,
  slug VARCHAR(200) NOT NULL UNIQUE,
  price INT NOT NULL,
  original_price INT DEFAULT NULL,
  description TEXT NOT NULL,
  flower_types JSON NOT NULL,
  meaning TEXT NOT NULL,
  occasions JSON NOT NULL,
  color_tone VARCHAR(60) NOT NULL,
  recipient_tags JSON NOT NULL,
  image_url VARCHAR(500) NOT NULL,
  is_addon TINYINT(1) NOT NULL DEFAULT 0,
  is_flash_sale TINYINT(1) NOT NULL DEFAULT 0,
  flash_sale_price INT DEFAULT NULL,
  flash_sale_stock INT NOT NULL DEFAULT 0,
  stock INT NOT NULL DEFAULT 20,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_products_flash (is_flash_sale),
  INDEX idx_products_addon (is_addon),
  INDEX idx_products_tone (color_tone)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Orders (Prepaid 100% + TP.HCM only + Pre-delivery Photo Approval + QR Card)
CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_code VARCHAR(32) NOT NULL UNIQUE,
  user_id INT NOT NULL,
  subtotal INT NOT NULL,
  discount_amount INT NOT NULL DEFAULT 0,
  shipping_fee INT NOT NULL DEFAULT 0,
  total_amount INT NOT NULL,
  voucher_code VARCHAR(50) DEFAULT NULL,
  payment_method ENUM('vietqr', 'vnpay', 'momo') NOT NULL DEFAULT 'vietqr',
  payment_status ENUM('paid') NOT NULL DEFAULT 'paid',
  order_status ENUM('paid', 'preparing', 'awaiting_approval', 'shipping', 'delivered', 'cancelled') NOT NULL DEFAULT 'paid',
  receiver_name VARCHAR(120) NOT NULL,
  receiver_phone VARCHAR(20) NOT NULL,
  district_hcm VARCHAR(80) NOT NULL,
  delivery_address VARCHAR(300) NOT NULL,
  delivery_date DATE NOT NULL,
  delivery_slot VARCHAR(60) NOT NULL,
  card_message TEXT DEFAULT NULL,
  hide_price TINYINT(1) NOT NULL DEFAULT 1,
  is_anonymous TINYINT(1) NOT NULL DEFAULT 0,
  real_photo_url VARCHAR(500) DEFAULT NULL,
  approval_note TEXT DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_orders_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_orders_user (user_id),
  INDEX idx_orders_status (order_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Order Items
CREATE TABLE IF NOT EXISTS order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  product_name VARCHAR(180) NOT NULL,
  unit_price INT NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  CONSTRAINT fk_order_items_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Vouchers (System / Social Share / Early-Bird)
CREATE TABLE IF NOT EXISTS vouchers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(50) NOT NULL UNIQUE,
  user_id INT DEFAULT NULL,
  discount_type ENUM('percent', 'fixed') NOT NULL DEFAULT 'percent',
  discount_value INT NOT NULL,
  max_discount INT DEFAULT NULL,
  min_order_value INT NOT NULL DEFAULT 0,
  source ENUM('system', 'social_share', 'early_bird') NOT NULL DEFAULT 'system',
  is_used TINYINT(1) NOT NULL DEFAULT 0,
  expires_at DATETIME NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_vouchers_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_vouchers_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Social Shares (Hashtag #SaigonBloom proof -> Voucher)
CREATE TABLE IF NOT EXISTS social_shares (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  order_code VARCHAR(32) DEFAULT NULL,
  platform ENUM('facebook', 'instagram', 'tiktok') NOT NULL DEFAULT 'facebook',
  post_url VARCHAR(500) DEFAULT NULL,
  screenshot_url VARCHAR(500) DEFAULT NULL,
  status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
  issued_voucher_code VARCHAR(50) DEFAULT NULL,
  admin_note VARCHAR(300) DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_social_shares_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_social_shares_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Occasion Reminders (Retention & Early-bird)
CREATE TABLE IF NOT EXISTS occasion_reminders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  title VARCHAR(160) NOT NULL,
  recipient_type VARCHAR(80) NOT NULL,
  occasion_date DATE NOT NULL,
  preferred_tone VARCHAR(60) DEFAULT 'Ngẫu nhiên',
  note TEXT DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_reminders_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_reminders_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Complaints (100% Quality Guarantee: Replace in 2h / Refund 100%)
CREATE TABLE IF NOT EXISTS complaints (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  user_id INT NOT NULL,
  reason VARCHAR(160) NOT NULL,
  description TEXT NOT NULL,
  evidence_photo_url VARCHAR(500) DEFAULT NULL,
  resolution_choice ENUM('replace_2h', 'refund_100') NOT NULL DEFAULT 'replace_2h',
  status ENUM('pending', 'processing', 'resolved') NOT NULL DEFAULT 'pending',
  admin_response TEXT DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_complaints_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  CONSTRAINT fk_complaints_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_complaints_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. AI Scan Logs (Enforce 3 free scans/day for Guest)
CREATE TABLE IF NOT EXISTS ai_scan_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT DEFAULT NULL,
  guest_identifier VARCHAR(120) DEFAULT NULL,
  detected_flower VARCHAR(160) NOT NULL,
  meaning TEXT DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_ai_logs_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_ai_logs_guest_date (guest_identifier, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. Card Template Messages (For Mascot & Checkout)
CREATE TABLE IF NOT EXISTS card_templates_messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  occasion VARCHAR(80) NOT NULL,
  recipient_type VARCHAR(80) NOT NULL,
  message_text TEXT NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. Support Messages (2-in-1 Mascot Live Chat + Sensitive Touchpoints)
CREATE TABLE IF NOT EXISTS support_messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  order_code VARCHAR(32) DEFAULT NULL,
  sender_role ENUM('customer', 'admin') NOT NULL,
  content TEXT NOT NULL,
  is_read TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_support_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_support_user_created (user_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 12. Contact Inquiries (Contact Page / Corporate Bulk Orders / Feedback)
CREATE TABLE IF NOT EXISTS contact_inquiries (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  inquiry_type ENUM('general', 'corporate_bulk', 'feedback') NOT NULL DEFAULT 'general',
  message TEXT NOT NULL,
  status ENUM('new', 'replied') NOT NULL DEFAULT 'new',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_contact_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
