import type { Request, Response, NextFunction } from 'express';
import { z, ZodSchema } from 'zod';

export function validateBody<T>(schema: ZodSchema<T>) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      res.status(400).json({
        error: 'Validation failed',
        details: result.error.issues.map((i) => ({
          path: i.path.join('.'),
          message: i.message,
        })),
      });
      return;
    }
    req.body = result.data;
    next();
  };
}

// Common schemas
export const channelIdSchema = z.object({
  channelId: z.string().min(1, 'channelId is required'),
});

export const channelIdsSchema = z.object({
  channelIds: z
    .array(z.string().min(1))
    .min(1, 'At least one channel ID is required')
    .max(10, 'Maximum 10 channel IDs allowed'),
});

export const batchChannelIdsSchema = z.object({
  channelIds: z
    .array(z.string().min(1))
    .min(1, 'At least one channel ID is required')
    .max(10, 'Maximum 10 channel IDs allowed'),
});