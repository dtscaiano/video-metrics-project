import { Router, type Request, type Response, type NextFunction } from 'express';
import { validateBody, channelIdsSchema } from '../middleware/validate.js';
import { refreshChannelMetrics } from '../services/channel-service.js';
import { config } from '../config.js';

const router = Router();

/**
 * POST /api/refresh
 * Body: { channelIds: string[] }
 * Force-refreshes channel data from YouTube, ignoring cache TTL.
 */
router.post(
  '/refresh',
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
        channelIds.map((id: string) => refreshChannelMetrics(id)),
      );

      res.json({
        data: results.map((r) => r.metrics),
        refreshed: channelIds.length,
      });
    } catch (err) {
      next(err);
    }
  },
);

export default router;