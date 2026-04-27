import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';

// Route imports
import authRoutes from './routes/auth.routes.js';
import contentRoutes from './routes/content.routes.js';
import approvalRoutes from './routes/approval.routes.js';
import broadcastRoutes from './routes/broadcast.routes.js';

import { sendError } from './utils/response.util.js';
import { AppError } from './utils/errors.util.js';
import swaggerUi from 'swagger-ui-express';
import swaggerSpec from './config/swagger.js';

// ─── Express app ────────────────────────────────────────
const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ─── Global middleware — MUST come before routes ────────
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files statically
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// ─── Health check — index route ─────────────────────────
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'CBS API is running',
    routes: {
      auth: '/api/auth/register | /api/auth/login',
      content: '/api/content/upload | /api/content/my',
      approval: '/api/approval/:id/approve | /api/approval/:id/reject',
      broadcast: '/api/broadcast/live/:teacherId'
    }
  });
});

// ─── Mount routes — /api prefix on all ──────────────────
app.use('/api/auth', authRoutes);
app.use('/api/content', contentRoutes);
app.use('/api/approval', approvalRoutes);
app.use('/api/broadcast', broadcastRoutes);

// ─── Swagger Documentation ──────────────────────────────
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customSiteTitle: 'CBS API Docs',
  swaggerOptions: {
    persistAuthorization: true,
  },
}));

// ─── 404 handler — MUST be last ─────────────────────────
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'NOT_FOUND',
    message: `Route ${req.method} ${req.url} not found`
  });
});

// ─── Global error handler ───────────────────────────────
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  // Log in development
  if (process.env.NODE_ENV !== 'production') {
    console.error('❌ Error:', err.message);
    if (err.stack) console.error(err.stack);
  }

  // Known application errors
  if (err instanceof AppError) {
    return sendError(res, err.message, err.errorCode, err.statusCode);
  }

  // Prisma known errors
  if (err.code === 'P2002') {
    return sendError(res, 'A record with this value already exists', 'CONFLICT', 409);
  }
  if (err.code === 'P2025') {
    return sendError(res, 'Record not found', 'NOT_FOUND', 404);
  }

  // Unexpected errors
  return sendError(res, 'An unexpected error occurred', 'INTERNAL_ERROR', 500);
});

export default app;
