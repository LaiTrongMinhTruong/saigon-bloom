import { Router } from 'express';
import type { ResultSetHeader, RowDataPacket } from 'mysql2';
import { pool } from '../config/db.js';
import { requireAuth, type AuthRequest } from '../middleware/auth.js';
import { uploadImage } from '../middleware/upload.js';

const router = Router();

const HCM_DISTRICTS = [
  'Quận 1', 'Quận 3', 'Quận 4', 'Quận 5', 'Quận 6', 'Quận 7', 'Quận 8', 'Quận 10', 'Quận 11', 'Quận 12',
  'Quận Bình Thạnh', 'Quận Gò Vấp', 'Quận Phú Nhuận', 'Quận Tân Bình', 'Quận Tân Phú', 'Quận Bình Tân',
  'TP. Thủ Đức', 'Huyện Bình Chánh', 'Huyện Hóc Môn', 'Huyện Nhà Bè', 'Huyện Củ Chi', 'Huyện Cần Giờ',
];

// POST /api/orders (100% Prepaid + TP.HCM only)
router.post('/', requireAuth, async (req: AuthRequest, res) => {
  const conn = await pool.getConnection();
  try {
    const {
      items,
      city,
      district_hcm,
      receiver_name,
      receiver_phone,
      delivery_address,
      delivery_date,
      delivery_slot,
      card_message,
      hide_price,
      is_anonymous,
      voucher_code,
      payment_method,
    } = req.body as {
      items?: Array<{ product_id: number; quantity: number; use_flash_price?: boolean }>;
      city?: string;
      district_hcm?: string;
      receiver_name?: string;
      receiver_phone?: string;
      delivery_address?: string;
      delivery_date?: string;
      delivery_slot?: string;
      card_message?: string;
      hide_price?: boolean;
      is_anonymous?: boolean;
      voucher_code?: string;
      payment_method?: 'vietqr' | 'vnpay' | 'momo';
    };

    // BR-01: TP.HCM only
    if (city && city !== 'TP. Hồ Chí Minh') {
      res.status(400).json({
        message: 'SaigonBloom chỉ giao hoa trong khu vực TP. Hồ Chí Minh để cam kết 100% độ tươi hỏa tốc 2–4 giờ.',
      });
      return;
    }
    if (!district_hcm || !HCM_DISTRICTS.includes(district_hcm)) {
      res.status(400).json({ message: 'Vui lòng chọn Quận/Huyện thuộc TP. Hồ Chí Minh.' });
      return;
    }
    if (!items || items.length === 0) {
      res.status(400).json({ message: 'Giỏ hoa đang trống.' });
      return;
    }
    if (!receiver_name?.trim() || !receiver_phone?.trim() || !delivery_address?.trim() || !delivery_date || !delivery_slot) {
      res.status(400).json({ message: 'Vui lòng điền đầy đủ thông tin người nhận và lịch giao hoa.' });
      return;
    }

    await conn.beginTransaction();

    let subtotal = 0;
    const resolvedItems: Array<{ product_id: number; name: string; unit_price: number; quantity: number; isFlash: boolean }> = [];

    for (const item of items) {
      const [pRows] = await conn.query<RowDataPacket[]>('SELECT * FROM products WHERE id = ? FOR UPDATE', [item.product_id]);
      const p = pRows[0];
      if (!p) throw new Error('Một sản phẩm trong giỏ không còn tồn tại.');

      const qty = Math.max(1, Number(item.quantity || 1));
      const isFlash = Boolean(item.use_flash_price && p.is_flash_sale && p.flash_sale_price && p.flash_sale_stock >= qty);
      const unitPrice = isFlash ? Number(p.flash_sale_price) : Number(p.price);

      subtotal += unitPrice * qty;
      resolvedItems.push({ product_id: p.id, name: p.name, unit_price: unitPrice, quantity: qty, isFlash });

      if (isFlash) {
        await conn.query('UPDATE products SET flash_sale_stock = GREATEST(0, flash_sale_stock - ?) WHERE id = ?', [qty, p.id]);
      } else {
        await conn.query('UPDATE products SET stock = GREATEST(0, stock - ?) WHERE id = ?', [qty, p.id]);
      }
    }

    // Voucher calculation
    let discountAmount = 0;
    let appliedVoucherCode: string | null = null;
    if (voucher_code?.trim()) {
      const [vRows] = await conn.query<RowDataPacket[]>(
        'SELECT * FROM vouchers WHERE code = ? AND expires_at > NOW() AND is_used = 0 LIMIT 1 FOR UPDATE',
        [voucher_code.trim().toUpperCase()],
      );
      const v = vRows[0];
      if (v && (!v.user_id || v.user_id === req.user!.id) && subtotal >= Number(v.min_order_value || 0)) {
        discountAmount =
          v.discount_type === 'percent'
            ? Math.round((subtotal * Number(v.discount_value)) / 100)
            : Number(v.discount_value);
        if (v.max_discount) discountAmount = Math.min(discountAmount, Number(v.max_discount));
        discountAmount = Math.min(discountAmount, subtotal);
        appliedVoucherCode = v.code;

        if (v.user_id) {
          await conn.query('UPDATE vouchers SET is_used = 1 WHERE id = ?', [v.id]);
        }
      }
    }

    const shippingFee = subtotal >= 500000 ? 0 : 30000;
    const totalAmount = Math.max(0, subtotal - discountAmount + shippingFee);
    const orderCode = `SB-${new Date().getFullYear()}-${String(Math.floor(1000 + Math.random() * 9000))}`;
    const validPay = ['vietqr', 'vnpay', 'momo'].includes(payment_method || '') ? payment_method : 'vietqr';

    const [orderRes] = await conn.query<ResultSetHeader>(
      `INSERT INTO orders (
        order_code, user_id, subtotal, discount_amount, shipping_fee, total_amount,
        voucher_code, payment_method, payment_status, order_status,
        receiver_name, receiver_phone, district_hcm, delivery_address,
        delivery_date, delivery_slot, card_message, hide_price, is_anonymous
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'paid', 'paid', ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        orderCode,
        req.user!.id,
        subtotal,
        discountAmount,
        shippingFee,
        totalAmount,
        appliedVoucherCode,
        validPay,
        receiver_name.trim(),
        receiver_phone.trim(),
        district_hcm,
        delivery_address.trim(),
        delivery_date,
        delivery_slot,
        card_message?.trim() || null,
        hide_price === false ? 0 : 1,
        is_anonymous ? 1 : 0,
      ],
    );

    const orderId = orderRes.insertId;
    for (const ri of resolvedItems) {
      await conn.query(
        'INSERT INTO order_items (order_id, product_id, product_name, unit_price, quantity) VALUES (?, ?, ?, ?, ?)',
        [orderId, ri.product_id, ri.name, ri.unit_price, ri.quantity],
      );
    }

    await conn.commit();
    res.status(201).json({
      order_code: orderCode,
      order_id: orderId,
      total_amount: totalAmount,
      message: 'Thanh toán 100% thành công! Tiệm sẽ bắt đầu cắm hoa và gửi ảnh thật để bạn duyệt trước khi giao.',
    });
  } catch (err) {
    await conn.rollback();
    console.error('[ORDERS create]', err);
    res.status(500).json({ message: (err as Error).message || 'Không thể tạo đơn hàng.' });
  } finally {
    conn.release();
  }
});

// GET /api/orders/mine
router.get('/mine', requireAuth, async (req: AuthRequest, res) => {
  try {
    const [orders] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC',
      [req.user!.id],
    );
    const [items] = await pool.query<RowDataPacket[]>(
      `SELECT oi.*, p.image_url FROM order_items oi
       LEFT JOIN products p ON p.id = oi.product_id
       WHERE oi.order_id IN (SELECT id FROM orders WHERE user_id = ?)`,
      [req.user!.id],
    );

    const enriched = orders.map((o) => ({
      ...o,
      hide_price: Boolean(o.hide_price),
      is_anonymous: Boolean(o.is_anonymous),
      items: items.filter((i) => i.order_id === o.id),
    }));

    res.json({ orders: enriched });
  } catch (err) {
    console.error('[ORDERS mine]', err);
    res.status(500).json({ message: 'Không thể tải danh sách đơn hàng.' });
  }
});

// GET /api/orders/:orderCode
router.get('/:orderCode', requireAuth, async (req: AuthRequest, res) => {
  try {
    const [orders] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM orders WHERE order_code = ? AND (user_id = ? OR ? = "admin") LIMIT 1',
      [req.params.orderCode, req.user!.id, req.user!.role],
    );
    const order = orders[0];
    if (!order) {
      res.status(404).json({ message: 'Không tìm thấy đơn hàng.' });
      return;
    }

    const [items] = await pool.query<RowDataPacket[]>(
      'SELECT oi.*, p.image_url, p.slug FROM order_items oi LEFT JOIN products p ON p.id = oi.product_id WHERE oi.order_id = ?',
      [order.id],
    );
    const [complaints] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM complaints WHERE order_id = ? ORDER BY created_at DESC',
      [order.id],
    );

    res.json({
      order: {
        ...order,
        hide_price: Boolean(order.hide_price),
        is_anonymous: Boolean(order.is_anonymous),
        items,
        complaints,
      },
    });
  } catch (err) {
    console.error('[ORDERS detail]', err);
    res.status(500).json({ message: 'Không thể tải chi tiết đơn hàng.' });
  }
});

// POST /api/orders/:orderCode/approve-photo (UC-05 Pre-delivery photo approval)
router.post('/:orderCode/approve-photo', requireAuth, async (req: AuthRequest, res) => {
  try {
    const { action, note } = req.body as { action?: 'approve' | 'revise'; note?: string };
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM orders WHERE order_code = ? AND user_id = ? LIMIT 1',
      [req.params.orderCode, req.user!.id],
    );
    const order = rows[0];
    if (!order) {
      res.status(404).json({ message: 'Không tìm thấy đơn hàng.' });
      return;
    }

    if (action === 'approve') {
      await pool.query(
        'UPDATE orders SET order_status = "shipping", approval_note = ? WHERE id = ?',
        [note?.trim() || 'Khách hàng đã duyệt ảnh hoa thật', order.id],
      );
      res.json({ message: 'Đã xác nhận duyệt ảnh! Shipper SaigonBloom đang lên đường giao hỏa tốc.' });
    } else {
      await pool.query(
        'UPDATE orders SET order_status = "preparing", approval_note = ? WHERE id = ?',
        [note?.trim() || 'Khách hàng yêu cầu chỉnh sửa lại bó hoa', order.id],
      );
      res.json({ message: 'Đã gửi yêu cầu chỉnh sửa tới thợ cắm hoa. Tiệm sẽ gửi ảnh mới trong ít phút!' });
    }
  } catch (err) {
    console.error('[ORDERS approve-photo]', err);
    res.status(500).json({ message: 'Không thể cập nhật trạng thái duyệt ảnh.' });
  }
});

// POST /api/orders/:orderCode/complaints (UC-09 100% Quality Guarantee)
router.post('/:orderCode/complaints', requireAuth, uploadImage.single('evidence'), async (req: AuthRequest, res) => {
  try {
    const { reason, description, resolution_choice } = req.body as Record<string, string>;
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT id FROM orders WHERE order_code = ? AND user_id = ? LIMIT 1',
      [req.params.orderCode, req.user!.id],
    );
    if (!rows[0]) {
      res.status(404).json({ message: 'Không tìm thấy đơn hàng.' });
      return;
    }
    if (!reason?.trim() || !description?.trim()) {
      res.status(400).json({ message: 'Vui lòng chọn lý do và mô tả tình trạng hoa.' });
      return;
    }

    const choice = resolution_choice === 'refund_100' ? 'refund_100' : 'replace_2h';
    const evidenceUrl = req.file ? `/uploads/${req.file.filename}` : null;

    await pool.query(
      `INSERT INTO complaints (order_id, user_id, reason, description, evidence_photo_url, resolution_choice, status)
       VALUES (?, ?, ?, ?, ?, ?, 'pending')`,
      [rows[0].id, req.user!.id, reason.trim(), description.trim(), evidenceUrl, choice],
    );

    res.status(201).json({
      message:
        choice === 'refund_100'
          ? 'Đã tiếp nhận yêu cầu Hoàn tiền 100%. Bộ phận CSKH đang ưu tiên xử lý ngay!'
          : 'Đã tiếp nhận yêu cầu Đổi bó hoa mới miễn phí trong 2 giờ!',
    });
  } catch (err) {
    console.error('[COMPLAINTS create]', err);
    res.status(500).json({ message: 'Không thể gửi yêu cầu bảo hành chất lượng.' });
  }
});

export default router;
