import { Router } from 'express';
import type { ResultSetHeader, RowDataPacket } from 'mysql2';
import { pool } from '../config/db.js';
import { requireAdmin } from '../middleware/auth.js';
import { uploadImage } from '../middleware/upload.js';

const router = Router();
router.use(requireAdmin);

// GET /api/admin/dashboard
router.get('/dashboard', async (_req, res) => {
  try {
    const [[rev]] = await pool.query<RowDataPacket[]>(
      `SELECT COALESCE(SUM(total_amount), 0) AS total_revenue,
              COUNT(*) AS total_orders,
              SUM(CASE WHEN order_status = 'awaiting_approval' THEN 1 ELSE 0 END) AS awaiting_approval,
              SUM(CASE WHEN order_status = 'delivered' THEN 1 ELSE 0 END) AS delivered_orders
       FROM orders WHERE order_status != 'cancelled'`,
    );
    const [[shares]] = await pool.query<RowDataPacket[]>(
      `SELECT COUNT(*) AS pending_shares FROM social_shares WHERE status = 'pending'`,
    );
    const [[complaints]] = await pool.query<RowDataPacket[]>(
      `SELECT COUNT(*) AS pending_complaints FROM complaints WHERE status != 'resolved'`,
    );
    const [[chats]] = await pool.query<RowDataPacket[]>(
      `SELECT COUNT(*) AS unread_chats FROM support_messages WHERE sender_role = 'customer' AND is_read = 0`,
    );
    const [[contacts]] = await pool.query<RowDataPacket[]>(
      `SELECT COUNT(*) AS new_contacts FROM contact_inquiries WHERE status = 'new'`,
    );
    const [[flash]] = await pool.query<RowDataPacket[]>(
      `SELECT COUNT(*) AS active_flash, COALESCE(SUM(flash_sale_stock), 0) AS flash_stock
       FROM products WHERE is_flash_sale = 1 AND flash_sale_stock > 0`,
    );

    res.json({
      stats: {
        totalRevenue: Number(rev?.total_revenue || 0),
        totalOrders: Number(rev?.total_orders || 0),
        awaitingApproval: Number(rev?.awaiting_approval || 0),
        deliveredOrders: Number(rev?.delivered_orders || 0),
        pendingShares: Number(shares?.pending_shares || 0),
        pendingComplaints: Number(complaints?.pending_complaints || 0),
        unreadChats: Number(chats?.unread_chats || 0),
        newContacts: Number(contacts?.new_contacts || 0),
        activeFlash: Number(flash?.active_flash || 0),
        flashStock: Number(flash?.flash_stock || 0),
      },
    });
  } catch (err) {
    console.error('[ADMIN dashboard]', err);
    res.status(500).json({ message: 'Không thể tải thống kê.' });
  }
});

// ==================== ORDERS & REAL PHOTO APPROVAL ====================
router.get('/orders', async (_req, res) => {
  try {
    const [orders] = await pool.query<RowDataPacket[]>(
      `SELECT o.*, u.full_name AS customer_name, u.email AS customer_email
       FROM orders o JOIN users u ON u.id = o.user_id
       ORDER BY o.created_at DESC`,
    );
    const [items] = await pool.query<RowDataPacket[]>('SELECT * FROM order_items');
    res.json({
      orders: orders.map((o) => ({
        ...o,
        hide_price: Boolean(o.hide_price),
        is_anonymous: Boolean(o.is_anonymous),
        items: items.filter((i) => i.order_id === o.id),
      })),
    });
  } catch (err) {
    console.error('[ADMIN orders]', err);
    res.status(500).json({ message: 'Không thể tải danh sách đơn hàng.' });
  }
});

router.patch('/orders/:id/status', async (req, res) => {
  try {
    const { order_status } = req.body as { order_status?: string };
    const allowed = ['paid', 'preparing', 'awaiting_approval', 'shipping', 'delivered', 'cancelled'];
    if (!order_status || !allowed.includes(order_status)) {
      res.status(400).json({ message: 'Trạng thái đơn không hợp lệ.' });
      return;
    }
    await pool.query('UPDATE orders SET order_status = ? WHERE id = ?', [order_status, req.params.id]);
    res.json({ message: 'Đã cập nhật trạng thái đơn hàng.' });
  } catch (err) {
    console.error('[ADMIN order status]', err);
    res.status(500).json({ message: 'Lỗi cập nhật trạng thái.' });
  }
});

router.post('/orders/:id/real-photo', uploadImage.single('photo'), async (req, res) => {
  try {
    const photoUrl = req.file
      ? `/uploads/${req.file.filename}`
      : (req.body?.photo_url as string | undefined)?.trim();

    if (!photoUrl) {
      res.status(400).json({ message: 'Vui lòng tải ảnh bó hoa thật hoặc chọn ảnh mẫu.' });
      return;
    }
    await pool.query(
      'UPDATE orders SET real_photo_url = ?, order_status = "awaiting_approval" WHERE id = ?',
      [photoUrl, req.params.id],
    );
    res.json({
      real_photo_url: photoUrl,
      message: 'Đã gửi ảnh bó hoa cắm thật cho khách duyệt trước khi giao!',
    });
  } catch (err) {
    console.error('[ADMIN real-photo]', err);
    res.status(500).json({ message: 'Không thể tải ảnh bó hoa thật.' });
  }
});

// ==================== PRODUCTS & FLASH SALE ====================
router.get('/products', async (_req, res) => {
  try {
    const [rows] = await pool.query<RowDataPacket[]>('SELECT * FROM products ORDER BY id ASC');
    res.json({
      products: rows.map((r) => ({
        ...r,
        is_addon: Boolean(r.is_addon),
        is_flash_sale: Boolean(r.is_flash_sale),
      })),
    });
  } catch (err) {
    console.error('[ADMIN products]', err);
    res.status(500).json({ message: 'Không thể tải sản phẩm.' });
  }
});

router.patch('/products/:id', async (req, res) => {
  try {
    const { price, stock, is_flash_sale, flash_sale_price, flash_sale_stock } = req.body as {
      price?: number;
      stock?: number;
      is_flash_sale?: boolean;
      flash_sale_price?: number | null;
      flash_sale_stock?: number;
    };
    await pool.query(
      `UPDATE products
       SET price = COALESCE(?, price),
           stock = COALESCE(?, stock),
           is_flash_sale = COALESCE(?, is_flash_sale),
           flash_sale_price = ?,
           flash_sale_stock = COALESCE(?, flash_sale_stock)
       WHERE id = ?`,
      [
        price ?? null,
        stock ?? null,
        typeof is_flash_sale === 'boolean' ? (is_flash_sale ? 1 : 0) : null,
        flash_sale_price ?? null,
        flash_sale_stock ?? null,
        req.params.id,
      ],
    );
    res.json({ message: 'Đã cập nhật sản phẩm & cấu hình Flash Sale.' });
  } catch (err) {
    console.error('[ADMIN product update]', err);
    res.status(500).json({ message: 'Lỗi cập nhật sản phẩm.' });
  }
});

// ==================== SOCIAL SHARES -> AUTO VOUCHER ====================
router.get('/shares', async (_req, res) => {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT s.*, u.full_name AS customer_name, u.email AS customer_email
       FROM social_shares s JOIN users u ON u.id = s.user_id
       ORDER BY FIELD(s.status, 'pending', 'approved', 'rejected'), s.created_at DESC`,
    );
    res.json({ shares: rows });
  } catch (err) {
    console.error('[ADMIN shares]', err);
    res.status(500).json({ message: 'Không thể tải minh chứng chia sẻ.' });
  }
});

router.post('/shares/:id/review', async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const { decision, admin_note } = req.body as { decision?: 'approved' | 'rejected'; admin_note?: string };
    const [rows] = await conn.query<RowDataPacket[]>('SELECT * FROM social_shares WHERE id = ? LIMIT 1', [
      req.params.id,
    ]);
    const share = rows[0];
    if (!share) {
      res.status(404).json({ message: 'Không tìm thấy yêu cầu chia sẻ.' });
      return;
    }

    await conn.beginTransaction();

    if (decision === 'approved') {
      const voucherCode = `SHARE-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
      await conn.query(
        `INSERT INTO vouchers (code, user_id, discount_type, discount_value, max_discount, min_order_value, source, is_used, expires_at)
         VALUES (?, ?, 'percent', 15, 100000, 300000, 'social_share', 0, DATE_ADD(NOW(), INTERVAL 30 DAY))`,
        [voucherCode, share.user_id],
      );
      await conn.query(
        'UPDATE social_shares SET status = "approved", issued_voucher_code = ?, admin_note = ? WHERE id = ?',
        [voucherCode, admin_note?.trim() || 'Cảm ơn bạn đã lan tỏa #SaigonBloom!', share.id],
      );
      await conn.commit();
      res.json({ voucherCode, message: `Đã duyệt & tự động phát mã ${voucherCode} (giảm 15%) vào ví khách!` });
    } else {
      await conn.query(
        'UPDATE social_shares SET status = "rejected", admin_note = ? WHERE id = ?',
        [admin_note?.trim() || 'Bài đăng chưa thấy hashtag #SaigonBloom công khai.', share.id],
      );
      await conn.commit();
      res.json({ message: 'Đã từ chối yêu cầu chia sẻ.' });
    }
  } catch (err) {
    await conn.rollback();
    console.error('[ADMIN share review]', err);
    res.status(500).json({ message: 'Không thể duyệt minh chứng.' });
  } finally {
    conn.release();
  }
});

// ==================== COMPLAINTS (100% GUARANTEE) ====================
router.get('/complaints', async (_req, res) => {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT c.*, o.order_code, o.total_amount, u.full_name AS customer_name, u.phone AS customer_phone
       FROM complaints c
       JOIN orders o ON o.id = c.order_id
       JOIN users u ON u.id = c.user_id
       ORDER BY FIELD(c.status, 'pending', 'processing', 'resolved'), c.created_at DESC`,
    );
    res.json({ complaints: rows });
  } catch (err) {
    console.error('[ADMIN complaints]', err);
    res.status(500).json({ message: 'Không thể tải danh sách khiếu nại.' });
  }
});

router.patch('/complaints/:id', async (req, res) => {
  try {
    const { status, admin_response } = req.body as { status?: string; admin_response?: string };
    const allowed = ['pending', 'processing', 'resolved'];
    if (!status || !allowed.includes(status)) {
      res.status(400).json({ message: 'Trạng thái không hợp lệ.' });
      return;
    }
    await pool.query('UPDATE complaints SET status = ?, admin_response = ? WHERE id = ?', [
      status,
      admin_response?.trim() || null,
      req.params.id,
    ]);
    res.json({ message: 'Đã cập nhật xử lý cam kết chất lượng 100%.' });
  } catch (err) {
    console.error('[ADMIN complaint update]', err);
    res.status(500).json({ message: 'Không thể cập nhật khiếu nại.' });
  }
});

// ==================== LIVE CHAT & CONTACT INQUIRIES ====================
router.get('/chat/threads', async (_req, res) => {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT u.id AS user_id, u.full_name, u.email,
              MAX(m.created_at) AS last_message_at,
              SUM(CASE WHEN m.sender_role = 'customer' AND m.is_read = 0 THEN 1 ELSE 0 END) AS unread_count,
              (SELECT content FROM support_messages sm WHERE sm.user_id = u.id ORDER BY sm.id DESC LIMIT 1) AS last_content,
              (SELECT order_code FROM support_messages sm WHERE sm.user_id = u.id AND sm.order_code IS NOT NULL ORDER BY sm.id DESC LIMIT 1) AS latest_order_code
       FROM support_messages m
       JOIN users u ON u.id = m.user_id
       GROUP BY u.id, u.full_name, u.email
       ORDER BY last_message_at DESC`,
    );
    res.json({ threads: rows });
  } catch (err) {
    console.error('[ADMIN chat threads]', err);
    res.status(500).json({ message: 'Không thể tải danh sách hội thoại.' });
  }
});

router.get('/chat/messages/:userId', async (req, res) => {
  try {
    await pool.query(
      'UPDATE support_messages SET is_read = 1 WHERE user_id = ? AND sender_role = "customer"',
      [req.params.userId],
    );
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM support_messages WHERE user_id = ? ORDER BY created_at ASC, id ASC',
      [req.params.userId],
    );
    res.json({ messages: rows });
  } catch (err) {
    console.error('[ADMIN chat messages]', err);
    res.status(500).json({ message: 'Không thể tải tin nhắn.' });
  }
});

router.post('/chat/messages/:userId', async (req, res) => {
  try {
    const { content, order_code } = req.body as { content?: string; order_code?: string };
    if (!content?.trim()) {
      res.status(400).json({ message: 'Vui lòng nhập nội dung phản hồi.' });
      return;
    }
    const [result] = await pool.query<ResultSetHeader>(
      `INSERT INTO support_messages (user_id, order_code, sender_role, content, is_read)
       VALUES (?, ?, 'admin', ?, 1)`,
      [req.params.userId, order_code || null, content.trim()],
    );
    res.status(201).json({
      message: {
        id: result.insertId,
        user_id: Number(req.params.userId),
        order_code: order_code || null,
        sender_role: 'admin',
        content: content.trim(),
        is_read: true,
        created_at: new Date().toISOString(),
      },
    });
  } catch (err) {
    console.error('[ADMIN chat reply]', err);
    res.status(500).json({ message: 'Không thể gửi phản hồi.' });
  }
});

router.get('/contacts', async (_req, res) => {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM contact_inquiries ORDER BY FIELD(status, "new", "replied"), created_at DESC',
    );
    res.json({ contacts: rows });
  } catch (err) {
    console.error('[ADMIN contacts]', err);
    res.status(500).json({ message: 'Không thể tải yêu cầu liên hệ.' });
  }
});

router.patch('/contacts/:id', async (req, res) => {
  try {
    await pool.query('UPDATE contact_inquiries SET status = "replied" WHERE id = ?', [req.params.id]);
    res.json({ message: 'Đã đánh dấu đã phản hồi.' });
  } catch (err) {
    console.error('[ADMIN contact update]', err);
    res.status(500).json({ message: 'Lỗi cập nhật liên hệ.' });
  }
});

export default router;
