import { Router } from 'express';
import type { RowDataPacket } from 'mysql2';
import { pool } from '../config/db.js';

const router = Router();

// GET /api/cards/:orderCode (Public QR Greeting Card — BR-03: STRICTLY NO PRICE FIELDS!)
router.get('/:orderCode', async (req, res) => {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT o.id, o.order_code, o.receiver_name, o.delivery_date, o.card_message,
              o.is_anonymous, o.real_photo_url, u.full_name AS sender_full_name
       FROM orders o
       JOIN users u ON u.id = o.user_id
       WHERE o.order_code = ?
       LIMIT 1`,
      [req.params.orderCode],
    );
    const card = rows[0];
    if (!card) {
      res.status(404).json({ message: 'Không tìm thấy thiệp điện tử cho mã đơn hàng này.' });
      return;
    }

    const [items] = await pool.query<RowDataPacket[]>(
      `SELECT oi.product_name, p.image_url, p.meaning
       FROM order_items oi
       LEFT JOIN products p ON p.id = oi.product_id
       WHERE oi.order_id = ?`,
      [card.id],
    );

    // Strictly omit any financial / pricing fields
    res.json({
      card: {
        order_code: card.order_code,
        receiver_name: card.receiver_name,
        sender_name: card.is_anonymous ? 'Một người thương bạn' : card.sender_full_name,
        is_anonymous: Boolean(card.is_anonymous),
        card_message:
          card.card_message ||
          'Gửi đến bạn bó hoa tươi cắt sáng sớm cùng những lời chúc bình an và rực rỡ nhất!',
        delivery_date: card.delivery_date,
        photo_url: card.real_photo_url || items[0]?.image_url || '/images/flowers/hero-main.jpg',
        bouquets: items.map((i) => ({ name: i.product_name, meaning: i.meaning })),
      },
    });
  } catch (err) {
    console.error('[CARDS get]', err);
    res.status(500).json({ message: 'Không thể mở thiệp điện tử lúc này.' });
  }
});

export default router;
