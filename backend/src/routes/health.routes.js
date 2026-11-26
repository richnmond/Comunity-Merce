import { Router } from 'express';
import { getDatabaseStatus } from '../config/database.js';

const router = Router();

router.get('/', (_request, response) => {
  response.status(200).json({
    success: true,
    message: 'Comunity Merce API is healthy.',
    server: 'up',
    database: getDatabaseStatus(),
    timestamp: new Date().toISOString(),
  });
});

router.get('/live', (_request, response) => {
  response.status(200).json({
    success: true,
    server: 'up',
    timestamp: new Date().toISOString(),
  });
});

router.get('/ready', (_request, response) => {
  const database = getDatabaseStatus();
  const isReady = database === 'connected';

  response.status(isReady ? 200 : 503).json({
    success: isReady,
    server: 'up',
    database,
    timestamp: new Date().toISOString(),
  });
});

export default router;
