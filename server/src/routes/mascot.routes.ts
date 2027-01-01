import { Router } from 'express';
import type { RowDataPacket } from 'mysql2';
import { pool } from '../config/db.js';

const router = Router();

function parseArr(val: unknown): string[] {
  if (Array.isArray(val)) return val as string[];
  if (typeof val === 'string') {
    try {
      return JSON.parse(val) as string[];
    } catch {
      return [];
    }
  }
  return [];
}

// POST /api/mascot/recommend
router.post('/recommend', async (req, res) => {
  try {
    const { recipient, occasion, budget, tone } = req.body as {
      recipient?: string;
      occasion?: string;
      budget?: string;
      tone?: string;
    };

    const [rows] = await pool.query<RowDataPacket[]>('SELECT * FROM products WHERE is_addon = 0');
    const products = rows.map((row) => ({
      ...row,
      price: Number(row.price || 0),
      flash_sale_price: row.flash_sale_price ? Number(row.flash_sale_price) : null,
      color_tone: String(row.color_tone || ''),
      flower_types: parseArr(row.flower_types),
      occasions: parseArr(row.occasions),
      recipient_tags: parseArr(row.recipient_tags),
      is_addon: false,
      is_flash_sale: Boolean(row.is_flash_sale),
    }));

    const inBudget = (price: number): boolean => {
      if (!budget || budget === 'Tất cả') return true;
      if (budget === 'under_400') return price < 400000;
      if (budget === '400_700') return price >= 400000 && price <= 700000;
      if (budget === '700_1200') return price > 700000 && price <= 1200000;
      if (budget === 'over_1200') return price > 1200000;
      return true;
    };

    const scored = products
      .map((p) => {
        let score = 0;
        const reasons: string[] = [];

        if (recipient && p.recipient_tags.includes(recipient)) {
          score += 5;
          reasons.push(`hợp tặng ${recipient.toLowerCase()}`);
        }
        if (occasion && p.occasions.includes(occasion)) {
          score += 5;
          reasons.push(`đúng ý nghĩa dịp ${occasion.toLowerCase()}`);
        }
        const effectivePrice = p.is_flash_sale && p.flash_sale_price ? p.flash_sale_price : p.price;
        if (inBudget(effectivePrice)) {
          score += 4;
          reasons.push('vừa tầm ngân sách');
        }
        if (tone && tone !== 'Ngẫu nhiên' && p.color_tone === tone) {
          score += 3;
          reasons.push(`đúng tông ${tone.toLowerCase()}`);
        }

        return {
          product: p,
          score,
          reason:
            reasons.length > 0
              ? `Gợi ý vì ${reasons.join(', ')}.`
              : 'Mẫu bán chạy dễ tặng trong nhiều dịp tại SaigonBloom.',
        };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);

    // Fetch card message suggestions — strictly match BOTH occasion AND recipient first!
    let [msgRows] = await pool.query<RowDataPacket[]>(
      'SELECT message_text FROM card_templates_messages WHERE occasion = ? AND recipient_type = ? LIMIT 3',
      [occasion || '', recipient || ''],
    );
    if (msgRows.length === 0 && recipient) {
      [msgRows] = await pool.query<RowDataPacket[]>(
        'SELECT message_text FROM card_templates_messages WHERE recipient_type = ? LIMIT 2',
        [recipient],
      );
    }
    const messages =
      msgRows.length > 0
        ? msgRows.map((m) => String(m.message_text))
        : [
            'Gửi đến bạn bó hoa tươi cắt sáng sớm cùng lời chúc một ngày thật bình yên và rạng rỡ!',
            'Mong những cánh hoa này thay lời cảm ơn và yêu thương chân thành nhất.',
          ];

    res.json({ recommendations: scored, cardMessages: messages });
  } catch (err) {
    console.error('[MASCOT recommend]', err);
    res.status(500).json({ message: 'Không thể gợi ý hoa lúc này.' });
  }
});

export default router;
