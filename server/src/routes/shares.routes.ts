import { Router } from 'express';
import type { ResultSetHeader, RowDataPacket } from 'mysql2';
import { pool } from '../config/db.js';
import { optionalAuth, requireAuth, type AuthRequest } from '../middleware/auth.js';
import { uploadImage } from '../middleware/upload.js';

const router = Router();

// GET /api/shares/mine
router.get('/shares/mine', requireAuth, async (req: AuthRequest, res) => {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM social_shares WHERE user_id = ? ORDER BY created_at DESC',
      [req.user!.id],
    );
    res.json({ shares: rows });
  } catch (err) {
    console.error('[SHARES mine]', err);
    res.status(500).json({ message: 'Không thể tải lịch sử chia sẻ.' });
  }
});

// POST /api/shares
router.post('/shares', requireAuth, uploadImage.single('screenshot'), async (req: AuthRequest, res) => {
  try {
    const { order_code, platform, post_url } = req.body as Record<string, string>;
    const screenshotUrl = req.file ? `/uploads/${req.file.filename}` : null;

    if (!post_url?.trim() && !screenshotUrl) {
      res.status(400).json({ message: 'Vui lòng dán link bài viết hoặc tải ảnh chụp màn hình bài đăng có #SaigonBloom.' });
      return;
    }

    const validPlatform = ['facebook', 'instagram', 'tiktok'].includes(platform) ? platform : 'facebook';
    const [result] = await pool.query<ResultSetHeader>(
      `INSERT INTO social_shares (user_id, order_code, platform, post_url, screenshot_url, status)
       VALUES (?, ?, ?, ?, ?, 'pending')`,
      [req.user!.id, order_code?.trim() || null, validPlatform, post_url?.trim() || null, screenshotUrl],
    );

    res.status(201).json({
      id: result.insertId,
      message: 'Đã gửi minh chứng chia sẻ #SaigonBloom! Admin sẽ duyệt và gửi Voucher 15% vào ví của bạn.',
    });
  } catch (err) {
    console.error('[SHARES submit]', err);
    res.status(500).json({ message: 'Không thể gửi minh chứng lúc này.' });
  }
});

// GET /api/vouchers
router.get('/vouchers', optionalAuth, async (req: AuthRequest, res) => {
  try {
    if (req.user) {
      const [rows] = await pool.query<RowDataPacket[]>(
        `SELECT * FROM vouchers
         WHERE (user_id IS NULL OR user_id = ?) AND expires_at > NOW()
         ORDER BY is_used ASC, created_at DESC`,
        [req.user.id],
      );
      res.json({ vouchers: rows.map((r) => ({ ...r, is_used: Boolean(r.is_used) })) });
    } else {
      const [rows] = await pool.query<RowDataPacket[]>(
        'SELECT * FROM vouchers WHERE user_id IS NULL AND expires_at > NOW() ORDER BY created_at DESC',
      );
      res.json({ vouchers: rows.map((r) => ({ ...r, is_used: Boolean(r.is_used) })) });
    }
  } catch (err) {
    console.error('[VOUCHERS list]', err);
    res.status(500).json({ message: 'Không thể tải ví voucher.' });
  }
});

// POST /api/vouchers/validate
router.post('/vouchers/validate', optionalAuth, async (req: AuthRequest, res) => {
  try {
    const { code, subtotal } = req.body as { code?: string; subtotal?: number };
    if (!code?.trim()) {
      res.status(400).json({ message: 'Vui lòng nhập mã Voucher.' });
      return;
    }
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM vouchers WHERE code = ? AND expires_at > NOW() LIMIT 1',
      [code.trim().toUpperCase()],
    );
    const v = rows[0];
    if (!v) {
      res.status(404).json({ message: 'Mã Voucher không tồn tại hoặc đã hết hạn.' });
      return;
    }
    if (v.user_id && (!req.user || v.user_id !== req.user.id)) {
      res.status(403).json({ message: 'Mã Voucher này thuộc về tài khoản khác.' });
      return;
    }
    if (v.is_used) {
      res.status(400).json({ message: 'Mã Voucher này đã được sử dụng.' });
      return;
    }
    const orderSubtotal = Number(subtotal || 0);
    if (orderSubtotal < Number(v.min_order_value || 0)) {
      res.status(400).json({
        message: `Đơn tối thiểu ${Number(v.min_order_value).toLocaleString('vi-VN')}đ để dùng mã này.`,
      });
      return;
    }

    let discount =
      v.discount_type === 'percent'
        ? Math.round((orderSubtotal * Number(v.discount_value)) / 100)
        : Number(v.discount_value);
    if (v.max_discount) discount = Math.min(discount, Number(v.max_discount));
    discount = Math.min(discount, orderSubtotal);

    res.json({ voucher: v, discountAmount: discount });
  } catch (err) {
    console.error('[VOUCHERS validate]', err);
    res.status(500).json({ message: 'Không thể kiểm tra mã Voucher.' });
  }
});

export default router;
