import { getDb } from '../connection.js';
import type { VideoStatsRow } from '../../youtube/types.js';

export function getLatestStatsForVideo(videoId: string): VideoStatsRow | null {
  const db = getDb();
  const row = db.prepare(`
    SELECT * FROM video_stats
    WHERE video_id = ?
    ORDER BY fetched_at DESC
    LIMIT 1
  `).get(videoId) as VideoStatsRow | undefined;
  return row ?? null;
}

export function getLatestStatsForVideos(videoIds: string[]): Map<string, VideoStatsRow> {
  if (videoIds.length === 0) return new Map();

  const db = getDb();
  const placeholders = videoIds.map(() => '?').join(',');
  const rows = db.prepare(`
    SELECT vs.* FROM video_stats vs
    INNER JOIN (
      SELECT video_id, MAX(fetched_at) as max_fetched
      FROM video_stats
      WHERE video_id IN (${placeholders})
      GROUP BY video_id
    ) latest ON vs.video_id = latest.video_id AND vs.fetched_at = latest.max_fetched
  `).all(...videoIds) as VideoStatsRow[];

  const map = new Map<string, VideoStatsRow>();
  for (const row of rows) {
    map.set(row.video_id, row);
  }
  return map;
}

export function insertVideoStats(stats: VideoStatsRow[]): void {
  if (stats.length === 0) return;

  const db = getDb();
  const insert = db.prepare(`
    INSERT INTO video_stats (video_id, view_count, like_count, comment_count, fetched_at, ttl_seconds)
    VALUES (@video_id, @view_count, @like_count, @comment_count, @fetched_at, @ttl_seconds)
  `);

  const transaction = db.transaction((rows: VideoStatsRow[]) => {
    for (const row of rows) {
      insert.run(row);
    }
  });

  transaction(stats);
}

export function getCachedStatsForVideos(videoIds: string[], ttlSeconds: number): Map<string, VideoStatsRow> {
  if (videoIds.length === 0) return new Map();

  const db = getDb();
  const placeholders = videoIds.map(() => '?').join(',');
  const rows = db.prepare(`
    SELECT vs.* FROM video_stats vs
    INNER JOIN (
      SELECT video_id, MAX(fetched_at) as max_fetched
      FROM video_stats
      WHERE video_id IN (${placeholders})
        AND (unixepoch('now') - unixepoch(fetched_at)) < ?
      GROUP BY video_id
    ) latest ON vs.video_id = latest.video_id AND vs.fetched_at = latest.max_fetched
  `).all(...videoIds, ttlSeconds) as VideoStatsRow[];

  const map = new Map<string, VideoStatsRow>();
  for (const row of rows) {
    map.set(row.video_id, row);
  }
  return map;
}