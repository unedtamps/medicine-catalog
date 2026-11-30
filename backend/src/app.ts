import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import swaggerUi from 'swagger-ui-express';
import swaggerSpec from './config/swagger';
import obatRoutes from './routes/obatRoutes';
import { AppError, errorHandler, notFoundHandler } from './middleware/errorHandler';

const app = express();

const DEFAULT_CORS_ORIGINS = [
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:4000',
];

const rawOrigins = process.env.CORS_ORIGINS;
const allowedOrigins = rawOrigins
  ? rawOrigins
      .split(',')
      .map((o) => o.trim())
      .filter(Boolean)
  : DEFAULT_CORS_ORIGINS;

app.use(
  helmet({
    contentSecurityPolicy: false,
  })
);
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow same-origin / server-to-server / curl / Postman / Nginx proxy requests without Origin header
      if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(new AppError(`Origin "${origin}" tidak diizinkan oleh kebijakan CORS.`, 403));
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'rsud-syamrabu-drug-catalog-api',
    timestamp: new Date().toISOString(),
  });
});

app.get('/api-docs.json', (_req, res) => {
  res.json(swaggerSpec);
});

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use('/api/obat', obatRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
