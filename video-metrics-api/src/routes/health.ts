import { Router } from 'express';
import { getTodayQuotaUsed } from '../db/queries/quota.js';
import { config } from '../config.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    quota: {
      used: getTodayQuotaUsed(),
      limit: config.quotaLimit,
      remaining: Math.max(0, config.quotaLimit - getTodayQuotaUsed()),
    },
  });
});

export default router;