import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '../../..');

async function initDb() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true,
    charset: 'utf8mb4',
  });

  try {
    const schemaSql = fs.readFileSync(path.join(rootDir, 'database/schema.sql'), 'utf8');
    const seedSql = fs.readFileSync(path.join(rootDir, 'database/seed.sql'), 'utf8');

    console.log('[DB:INIT] Đang tạo database và 12 bảng...');
    await connection.query(schemaSql);

    console.log('[DB:INIT] Đang nạp dữ liệu mẫu SaigonBloom...');
    await connection.query(seedSql);

    // Ensure valid bcrypt hash for demo password "123456"
    const demoHash = await bcrypt.hash('123456', 10);
    await connection.query('UPDATE saigon_bloom.users SET password_hash = ? WHERE email IN (?, ?)', [
      demoHash,
      'khachhang@saigonbloom.vn',
      'admin@saigonbloom.vn',
    ]);

    console.log('[DB:INIT] Thành công! Tài khoản demo (mật khẩu: 123456):');
    console.log('  - Customer: khachhang@saigonbloom.vn');
    console.log('  - Admin:    admin@saigonbloom.vn');
  } finally {
    await connection.end();
  }
}

initDb().catch((err) => {
  console.error('[DB:INIT] Lỗi khởi tạo DB:', err.message);
  process.exit(1);
});
