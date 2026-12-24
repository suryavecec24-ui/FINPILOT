
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { fileURLToPath } from 'url';

import { pool } from './src/config/db.js';
import authRoutes from './src/routes/auth.js';
import financeRoutes from './src/routes/finance.js';

const app = express();

app.use(
  helmet({
    crossOriginResourcePolicy: {
      policy: 'cross-origin'
    }
  })
);

app.use(cors({
  origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173'
}));

app.use(express.json({ limit: '1mb' }));

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(
  '/uploads',
  express.static(path.join(__dirname, 'uploads'))
);

app.use('/api/auth', rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100
}), authRoutes);

app.use('/api', financeRoutes);

app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch (e) {
    res.status(503).json({
      status: 'error',
      database: 'unavailable'
    });
  }
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({
    message: err.message || 'Unexpected server error'
  });
});

const port = Number(process.env.PORT) || 5000;

app.listen(port, () => {
  console.log(`Finance API running at http://localhost:${port}`);
});
