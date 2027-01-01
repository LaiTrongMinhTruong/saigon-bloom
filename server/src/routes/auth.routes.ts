import { Router } from 'express';
import bcrypt from 'bcryptjs';
import type { RowDataPacket, ResultSetHeader } from 'mysql2';
import { pool } from '../config/db.js';
import { requireAuth, signToken, type AuthRequest } from '../middleware/auth.js';

const router = Router();

interface UserRow extends RowDataPacket {
  id: number;
  full_name: string;
  email: string;
  password_hash: string;
  phone: string | null;
  role: 'customer' | 'admin';
}

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { full_name, email, password, phone } = req.body as {
      full_name?: string;
      email?: string;
      password?: string;
      phone?: string;
    };

    if (!full_name?.trim() || !email?.trim() || !password || password.length < 6) {
      res.status(400).json({ message: 'Vui lòng nhập đầy đủ họ tên, email và mật khẩu (>= 6 ký tự).' });
      return;
    }

    const [existing] = await pool.query<UserRow[]>('SELECT id FROM users WHERE email = ?', [email.trim().toLowerCase()]);
    if (existing.length > 0) {
      res.status(409).json({ message: 'Email này đã được đăng ký.' });
      return;
    }

    const password_hash = await bcrypt.hash(password, 10);
    const [result] = await pool.query<ResultSetHeader>(
      'INSERT INTO users (full_name, email, password_hash, phone, role) VALUES (?, ?, ?, ?, ?)',
      [full_name.trim(), email.trim().toLowerCase(), password_hash, phone?.trim() || null, 'customer'],
    );

    const user = {
      id: result.insertId,
      full_name: full_name.trim(),
      email: email.trim().toLowerCase(),
      role: 'customer' as const,
    };

    res.status(201).json({ token: signToken(user), user });
  } catch (err) {
    console.error('[AUTH register]', err);
    res.status(500).json({ message: 'Không thể đăng ký tài khoản lúc này.' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body as { email?: string; password?: string };
    if (!email?.trim() || !password) {
      res.status(400).json({ message: 'Vui lòng nhập email và mật khẩu.' });
      return;
    }

    const [rows] = await pool.query<UserRow[]>('SELECT * FROM users WHERE email = ?', [email.trim().toLowerCase()]);
    const userRow = rows[0];
    if (!userRow) {
      res.status(401).json({ message: 'Email hoặc mật khẩu không đúng.' });
      return;
    }

    const ok = await bcrypt.compare(password, userRow.password_hash);
    if (!ok) {
      res.status(401).json({ message: 'Email hoặc mật khẩu không đúng.' });
      return;
    }

    const user = {
      id: userRow.id,
      full_name: userRow.full_name,
      email: userRow.email,
      phone: userRow.phone,
      role: userRow.role,
    };

    res.json({ token: signToken(user), user });
  } catch (err) {
    console.error('[AUTH login]', err);
    res.status(500).json({ message: 'Lỗi máy chủ khi đăng nhập.' });
  }
});

// POST /api/auth/demo-login (1-click demo login for presentation)
router.post('/demo-login', async (req, res) => {
  try {
    const role = req.body?.role === 'admin' ? 'admin' : 'customer';
    const targetEmail = role === 'admin' ? 'admin@saigonbloom.vn' : 'khachhang@saigonbloom.vn';
    const [rows] = await pool.query<UserRow[]>('SELECT * FROM users WHERE email = ?', [targetEmail]);
    const userRow = rows[0];

    if (!userRow) {
      res.status(404).json({ message: 'Chưa khởi tạo dữ liệu mẫu (hãy chạy npm run db:init).' });
      return;
    }

    const user = {
      id: userRow.id,
      full_name: userRow.full_name,
      email: userRow.email,
      phone: userRow.phone,
      role: userRow.role,
    };

    res.json({ token: signToken(user), user });
  } catch (err) {
    console.error('[AUTH demo-login]', err);
    res.status(500).json({ message: 'Không thể đăng nhập nhanh (kiểm tra kết nối MySQL).' });
  }
});

// GET /api/auth/me
router.get('/me', requireAuth, async (req: AuthRequest, res) => {
  try {
    const [rows] = await pool.query<UserRow[]>(
      'SELECT id, full_name, email, phone, role, created_at FROM users WHERE id = ?',
      [req.user!.id],
    );
    if (!rows[0]) {
      res.status(404).json({ message: 'Không tìm thấy tài khoản.' });
      return;
    }
    res.json({ user: rows[0] });
  } catch (err) {
    console.error('[AUTH me]', err);
    res.status(500).json({ message: 'Lỗi khi tải thông tin tài khoản.' });
  }
});

export default router;
