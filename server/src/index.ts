import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { testDbConnection } from './config/db.js';
import { UPLOADS_DIR } from './middleware/upload.js';
import authRoutes from './routes/auth.routes.js';
import productsRoutes from './routes/products.routes.js';
import aiScanRoutes from './routes/aiScan.routes.js';
import mascotRoutes from './routes/mascot.routes.js';
import remindersRoutes from './routes/reminders.routes.js';
import sharesRoutes from './routes/shares.routes.js';
import supportRoutes from './routes/support.routes.js';
import ordersRoutes from './routes/orders.routes.js';
import cardsRoutes from './routes/cards.routes.js';
import adminRoutes from './routes/admin.routes.js';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 5000);

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  }),
);
app.use(express.json({ limit: '10mb' }));
app.use('/uploads', express.static(UPLOADS_DIR));

// Health check
app.get('/api/health', async (_req, res) => {
  const dbConnected = await testDbConnection();
  res.json({
    service: 'SaigonBloom API',
    status: 'ok',
    dbConnected,
    timestamp: new Date().toISOString(),
  });
});

// Core & Feature Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productsRoutes);
app.use('/api/ai-scan', aiScanRoutes);
app.use('/api/mascot', mascotRoutes);
app.use('/api/reminders', remindersRoutes);
app.use('/api', sharesRoutes); // /api/shares/* & /api/vouchers/*
app.use('/api', supportRoutes); // /api/support/* & /api/contact
app.use('/api/orders', ordersRoutes);
app.use('/api/cards', cardsRoutes);
app.use('/api/admin', adminRoutes);

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('[API Error]', err.message);
  res.status(400).json({ message: err.message || 'Yêu cầu không hợp lệ.' });
});

app.listen(PORT, async () => {
  const dbOk = await testDbConnection();
  console.log(`SaigonBloom API chạy tại http://localhost:${PORT} (MySQL: ${dbOk ? 'OK' : 'CHƯA KẾT NỐI'})`);
});
