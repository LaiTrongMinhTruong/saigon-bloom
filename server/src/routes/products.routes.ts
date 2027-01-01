import { Router } from 'express';
import type { RowDataPacket } from 'mysql2';
import { pool } from '../config/db.js';

const router = Router();

function parseJsonField<T>(val: unknown, fallback: T): T {
  if (Array.isArray(val)) return val as T;
  if (typeof val === 'string') {
    try {
      return JSON.parse(val) as T;
    } catch {
      return fallback;
    }
  }
  return fallback;
}

function normalizeProduct(row: RowDataPacket) {
  return {
    ...row,
    flower_types: parseJsonField<string[]>(row.flower_types, []),
    occasions: parseJsonField<string[]>(row.occasions, []),
    recipient_tags: parseJsonField<string[]>(row.recipient_tags, []),
    is_addon: Boolean(row.is_addon),
    is_flash_sale: Boolean(row.is_flash_sale),
  };
}

// GET /api/products?q=&occasion=&tone=&addon=0|1&flashSale=1
router.get('/', async (req, res) => {
  try {
    const { q, occasion, tone, addon, flashSale } = req.query as Record<string, string | undefined>;
    const conditions: string[] = [];
    const params: unknown[] = [];

    if (addon === '1' || addon === 'true') {
      conditions.push('is_addon = 1');
    } else if (addon === '0' || addon === 'false') {
      conditions.push('is_addon = 0');
    }

    if (flashSale === '1' || flashSale === 'true') {
      conditions.push('is_flash_sale = 1 AND flash_sale_stock > 0');
    }

    if (tone && tone !== 'Tất cả' && tone !== 'Ngẫu nhiên') {
      conditions.push('color_tone = ?');
      params.push(tone);
    }

    if (q?.trim()) {
      conditions.push('(name LIKE ? OR description LIKE ? OR meaning LIKE ? OR CAST(flower_types AS CHAR) LIKE ?)');
      const like = `%${q.trim()}%`;
      params.push(like, like, like, like);
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const [rows] = await pool.query<RowDataPacket[]>(`SELECT * FROM products ${where} ORDER BY id ASC`, params);

    let items = rows.map(normalizeProduct);
    if (occasion && occasion !== 'Tất cả') {
      items = items.filter((p) => p.occasions.includes(occasion));
    }

    res.json({ products: items });
  } catch (err) {
    console.error('[PRODUCTS list]', err);
    res.status(500).json({ message: 'Không thể tải danh sách sản phẩm.' });
  }
});

// GET /api/products/:slug
router.get('/:slug', async (req, res) => {
  try {
    const [rows] = await pool.query<RowDataPacket[]>('SELECT * FROM products WHERE slug = ? LIMIT 1', [
      req.params.slug,
    ]);
    if (!rows[0]) {
      res.status(404).json({ message: 'Không tìm thấy sản phẩm.' });
      return;
    }
    const [addons] = await pool.query<RowDataPacket[]>('SELECT * FROM products WHERE is_addon = 1 ORDER BY price ASC');
    res.json({
      product: normalizeProduct(rows[0]),
      addons: addons.map(normalizeProduct),
    });
  } catch (err) {
    console.error('[PRODUCTS detail]', err);
    res.status(500).json({ message: 'Không thể tải chi tiết sản phẩm.' });
  }
});

export default router;
