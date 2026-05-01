import { getDb } from '../connection.js';
import type { VideoRow } from '../../youtube/types.js';

export function getCachedVideosForChannel(channelId: string, ttlSeconds: number): VideoRow[] {
  const db = getDb();
  return db.prepare(`
    SELECT * FROM videos
    WHERE channel_id = ?
      AND (unixepoch('now') - unixepoch(fetched_at)) < ?
    ORDER BY published_at DESC
  `).all(channelId, ttlSeconds) as VideoRow[];
}

export function getVideoById(videoId: string): VideoRow | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM videos WHERE id = ?')
    .get(videoId) as VideoRow | undefined;
  return row ?? null;
}

export function upsertVideos(videos: VideoRow[]): void {
  if (videos.length === 0) return;

  const db = getDb();
  const insert = db.prepare(`
    INSERT INTO videos (id, channel_id, title, description, thumbnail, published_at, duration_iso, duration_secs, fetched_at, ttl_seconds)
    VALUES (@id, @channel_id, @title, @description, @thumbnail, @published_at, @duration_iso, @duration_secs, @fetched_at, @ttl_seconds)
    ON CONFLICT(id) DO UPDATE SET
      title = excluded.title,
      description = excluded.description,
      thumbnail = excluded.thumbnail,
      published_at = excluded.published_at,
      duration_iso = excluded.duration_iso,
      duration_secs = excluded.duration_secs,
      fetched_at = excluded.fetched_at,
      ttl_seconds = excluded.ttl_seconds
  `);

  const transaction = db.transaction((rows: VideoRow[]) => {
    for (const row of rows) {
      insert.run(row);
    }
  });

  transaction(videos);
}

/**
 * Gets all videos for a channel, regardless of cache freshness.
 * Used as a fallback when cache is stale but we want to return what we have.
 */
export function getAllVideosForChannel(channelId: string): VideoRow[] {
  const db = getDb();
  return db.prepare(`
    SELECT * FROM videos
    WHERE channel_id = ?
    ORDER BY published_at DESC
  `).all(channelId) as VideoRow[];
}