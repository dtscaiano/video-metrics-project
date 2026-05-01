import { getDb } from '../connection.js';
import type { ChannelRow } from '../../youtube/types.js';

export function getCachedChannel(channelId: string): ChannelRow | null {
  const db = getDb();
  const row = db.prepare(`
    SELECT * FROM channels
    WHERE id = ?
      AND (unixepoch('now') - unixepoch(fetched_at)) < ttl_seconds
  `).get(channelId) as ChannelRow | undefined;

  return row ?? null;
}

export function upsertChannel(channel: ChannelRow): void {
  const db = getDb();
  db.prepare(`
    INSERT INTO channels (id, title, description, thumbnail, view_count, subscriber_count, video_count, fetched_at, ttl_seconds)
    VALUES (@id, @title, @description, @thumbnail, @view_count, @subscriber_count, @video_count, @fetched_at, @ttl_seconds)
    ON CONFLICT(id) DO UPDATE SET
      title = excluded.title,
      description = excluded.description,
      thumbnail = excluded.thumbnail,
      view_count = excluded.view_count,
      subscriber_count = excluded.subscriber_count,
      video_count = excluded.video_count,
      fetched_at = excluded.fetched_at,
      ttl_seconds = excluded.ttl_seconds
  `).run(channel);
}

export function getChannelById(channelId: string): ChannelRow | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM channels WHERE id = ?')
    .get(channelId) as ChannelRow | undefined;
  return row ?? null;
}