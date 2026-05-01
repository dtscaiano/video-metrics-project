import cron from 'node-cron';
import { getDb } from '../db/connection.js';
import { refreshChannelMetrics } from '../services/channel-service.js';

let job: cron.ScheduledTask | null = null;

/**
 * Starts a cron job that periodically refreshes all cached channels.
 * Runs every 30 minutes by default — keeps data fresh for frequent dashboard users.
 */
export function startRefreshScheduler(): void {
  if (job) {
    console.log('Scheduler already running');
    return;
  }

  job = cron.schedule('*/30 * * * *', async () => {
    console.log('[Scheduler] Starting background refresh...');
    const db = getDb();

    const channels = db
      .prepare('SELECT id, title FROM channels ORDER BY title')
      .all() as { id: string; title: string }[];

    if (channels.length === 0) {
      console.log('[Scheduler] No channels to refresh');
      return;
    }

    console.log(`[Scheduler] Refreshing ${channels.length} channel(s): ${channels.map((c) => c.title).join(', ')}`);

    for (const channel of channels) {
      try {
        await refreshChannelMetrics(channel.id);
        console.log(`[Scheduler] ✓ Refreshed: ${channel.title}`);
      } catch (err) {
        console.error(`[Scheduler] ✗ Failed to refresh ${channel.title}:`, err);
      }
    }

    console.log('[Scheduler] Background refresh complete');
  });

  console.log('Scheduler started — refreshing cached channels every 30 minutes');
}

export function stopRefreshScheduler(): void {
  if (job) {
    job.stop();
    job = null;
    console.log('Scheduler stopped');
  }
}