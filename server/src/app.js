import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import { createApiRouter } from './routes/index.js';
import sitemapRoutes from './routes/sitemap.routes.js';
import {
  apiRateLimiter,
  loginRateLimiter as defaultLoginLimiter,
  contactRateLimiter as defaultContactLimiter,
  analyticsRateLimiter as defaultAnalyticsLimiter,
} from './middlewares/rateLimit.middleware.js';
import { notFoundMiddleware } from './middlewares/notFound.middleware.js';
import { errorMiddleware } from './middlewares/error.middleware.js';

export function createApp({
  allowedOrigins = env.CLIENT_URL,
  rateLimiter = apiRateLimiter,
  loginLimiter = defaultLoginLimiter,
  contactLimiter = defaultContactLimiter,
  analyticsLimiter = defaultAnalyticsLimiter,
} = {}) {
  const app = express();

  app.disable('x-powered-by');
  app.use(helmet());

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin) return callback(null, true);
        if (allowedOrigins.includes(origin)) return callback(null, true);
        return callback(new Error('Origin not allowed by CORS'));
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  app.use(express.json({ limit: '100kb' }));
  app.use(express.urlencoded({ extended: true, limit: '100kb' }));
  app.use(cookieParser());
app.get('/', (_req, res) => {
  res.json({ success: true, message: 'Portfolio API is running' });
});
  app.use('/', sitemapRoutes);
  app.use(
    '/api',
    rateLimiter,
    createApiRouter({ loginLimiter, contactLimiter, analyticsLimiter })
  );

  app.use(notFoundMiddleware);
  app.use(errorMiddleware);

  return app;
}

const app = createApp();
export default app;
