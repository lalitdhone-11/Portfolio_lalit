import { Router } from 'express';
import { getDatabaseStatus } from '../config/database.js';
import { env } from '../config/env.js';

const router = Router();

router.get('/health', (_req, res) => {
  const payload = {
    status: 'ok',
    appName: env.APP_NAME,
    timestamp: new Date().toISOString(),
  };

  if (env.NODE_ENV !== 'production') {
    payload.environment = env.NODE_ENV;
  }

  res.status(200).json(payload);
});

router.get('/ready', (_req, res) => {
  const db = getDatabaseStatus();
  const isReady = db.ready;

  res.status(isReady ? 200 : 503).json({
    status: isReady ? 'ready' : 'not_ready',
    database: {
      status: db.state,
    },
    timestamp: new Date().toISOString(),
  });
});

export default router;
