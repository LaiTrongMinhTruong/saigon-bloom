import { Router } from 'express';
import type { ResultSetHeader, RowDataPacket } from 'mysql2';
import { pool } from '../config/db.js';
import { requireAuth, type AuthRequest } from '../middleware/auth.js';

const router = Router();

// GET /api/reminders
router.get('/', requireAuth, async (req: AuthRequest, res) => {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM occasion_reminders WHERE user_id = ? ORDER BY occasion_date ASC',
      [req.user!.id],
    );
    const [products] = await pool.query<RowDataPacket[]>(
      'SELECT id, name, slug, price, color_tone, image_url, recipient_tags FROM products WHERE is_addon = 0',
    );

    const enriched = rows.map((r) => {
      const target = new Date(r.occasion_date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const diffDays = Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

      const suggested = products
        .filter((p) => p.color_tone === r.preferred_tone || String(p.recipient_tags).includes(String(r.recipient_type)))
        .slice(0, 2);

      return {
        ...r,
        days_until: diffDays,
        suggested_products: suggested.length > 0 ? suggested : products.slice(0, 2),
      };
    });

    res.json({ reminders: enriched });
  } catch (err) {
    console.error('[REMINDERS list]', err);
    res.status(500).json({ message: 'Không thể tải sổ nhắc dịp.' });
  }
});

// POST /api/reminders
router.post('/', requireAuth, async (req: AuthRequest, res) => {
  try {
    const { title, recipient_type, occasion_date, preferred_tone, note } = req.body as Record<string, string>;
    if (!title?.trim() || !recipient_type?.trim() || !occasion_date) {
      res.status(400).json({ message: 'Vui lòng nhập tên dịp, người nhận và ngày diễn ra.' });
      return;
    }

    const [result] = await pool.query<ResultSetHeader>(
      `INSERT INTO occasion_reminders (user_id, title, recipient_type, occasion_date, preferred_tone, note)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [req.user!.id, title.trim(), recipient_type.trim(), occasion_date, preferred_tone || 'Ngẫu nhiên', note?.trim() || null],
    );

    res.status(201).json({ id: result.insertId, message: 'Đã lưu vào Sổ nhắc dịp đặc biệt!' });
  } catch (err) {
    console.error('[REMINDERS create]', err);
    res.status(500).json({ message: 'Không thể lưu dịp mới.' });
  }
});

// DELETE /api/reminders/:id
router.delete('/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    await pool.query('DELETE FROM occasion_reminders WHERE id = ? AND user_id = ?', [req.params.id, req.user!.id]);
    res.json({ message: 'Đã xóa dịp nhắc nhở.' });
  } catch (err) {
    console.error('[REMINDERS delete]', err);
    res.status(500).json({ message: 'Không thể xóa dịp nhắc nhở.' });
  }
});

export default router;
