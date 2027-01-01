import { Router } from 'express';
import type { ResultSetHeader, RowDataPacket } from 'mysql2';
import { pool } from '../config/db.js';
import { requireAuth, type AuthRequest } from '../middleware/auth.js';

const router = Router();

// GET /api/support/messages (Customer's Live Chat history)
router.get('/support/messages', requireAuth, async (req: AuthRequest, res) => {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM support_messages WHERE user_id = ? ORDER BY created_at ASC, id ASC',
      [req.user!.id],
    );
    res.json({ messages: rows });
  } catch (err) {
    console.error('[SUPPORT list]', err);
    res.status(500).json({ message: 'Không thể tải lịch sử trò chuyện.' });
  }
});

// POST /api/support/messages
router.post('/support/messages', requireAuth, async (req: AuthRequest, res) => {
  try {
    const { content, order_code } = req.body as { content?: string; order_code?: string };
    if (!content?.trim()) {
      res.status(400).json({ message: 'Vui lòng nhập nội dung tin nhắn.' });
      return;
    }

    const [result] = await pool.query<ResultSetHeader>(
      `INSERT INTO support_messages (user_id, order_code, sender_role, content, is_read)
       VALUES (?, ?, 'customer', ?, 0)`,
      [req.user!.id, order_code?.trim() || null, content.trim()],
    );

    res.status(201).json({
      message: {
        id: result.insertId,
        user_id: req.user!.id,
        order_code: order_code?.trim() || null,
        sender_role: 'customer',
        content: content.trim(),
        is_read: false,
        created_at: new Date().toISOString(),
      },
    });
  } catch (err) {
    console.error('[SUPPORT send]', err);
    res.status(500).json({ message: 'Không thể gửi tin nhắn.' });
  }
});

// POST /api/contact (Public contact/corporate bulk/feedback form)
router.post('/contact', async (req, res) => {
  try {
    const { full_name, email, phone, inquiry_type, message } = req.body as Record<string, string>;
    if (!full_name?.trim() || !email?.trim() || !phone?.trim() || !message?.trim()) {
      res.status(400).json({ message: 'Vui lòng điền đầy đủ họ tên, email, số điện thoại và nội dung.' });
      return;
    }
    const validType = ['general', 'corporate_bulk', 'feedback'].includes(inquiry_type) ? inquiry_type : 'general';

    const [result] = await pool.query<ResultSetHeader>(
      `INSERT INTO contact_inquiries (full_name, email, phone, inquiry_type, message, status)
       VALUES (?, ?, ?, ?, ?, 'new')`,
      [full_name.trim(), email.trim(), phone.trim(), validType, message.trim()],
    );

    res.status(201).json({
      id: result.insertId,
      message: 'SaigonBloom đã tiếp nhận thông tin! Nhân viên tư vấn sẽ liên hệ lại với bạn trong 15 phút.',
    });
  } catch (err) {
    console.error('[CONTACT submit]', err);
    res.status(500).json({ message: 'Không thể gửi liên hệ lúc này.' });
  }
});

export default router;
