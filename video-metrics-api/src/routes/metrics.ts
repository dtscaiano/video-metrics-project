import { Router, type Request, type Response, type NextFunction } from 'express';
import { validateBody, channelIdsSchema } from '../middleware/validate.js';
import { getOrFetchChannelMetrics } from '../services/channel-service.js';
import { config } from '../config.js';

const router = Router();

/**
 * POST /api/metrics/combined
 * Body: { channelIds: string[] }
 * Returns ChannelMetrics[] — direct replacement for frontend's combinedMetrics()
 */
router.post(
  '/metrics/combined',
  validateBody(channelIdsSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { channelIds } = req.body as { channelIds: string[] };

      if (channelIds.length > config.maxChannelsPerRequest) {
        res.status(400).json({
          error: `Maximum ${config.maxChannelsPerRequest} channels allowed per request`,
        });
        return;
      }

      const results = await Promise.all(
        channelIds.map((id: string) => getOrFetchChannelMetrics(id)),
      );

      const metrics = results.map((r) => r.metrics);
      const allFromCache = results.every((r) => r.fromCache);

      res.json({ data: metrics, fromCache: allFromCache, quotaUsed: 0 });
    } catch (err) {
      next(err);
    }
  },
);

/**
 * GET /api/channels/:channelId/metrics
 * Returns a single channel's ChannelMetrics
 */
router.get('/channels/:channelId/metrics', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const channelId = req.params.channelId as string;
    const result = await getOrFetchChannelMetrics(channelId);
    res.json({ data: result.metrics, fromCache: result.fromCache, quotaUsed: 0 });
  } catch (err) {
    next(err);
  }
});

export default router;