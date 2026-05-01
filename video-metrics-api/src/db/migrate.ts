import { getDb, closeDb } from './connection.js';

function migrate(): void {
  const db = getDb();

  db.exec(`
    CREATE TABLE IF NOT EXISTS channels (
      id               TEXT PRIMARY KEY,
      title            TEXT NOT NULL,
      description      TEXT NOT NULL DEFAULT '',
      thumbnail        TEXT NOT NULL DEFAULT '',
      view_count       INTEGER NOT NULL DEFAULT 0,
      subscriber_count INTEGER NOT NULL DEFAULT 0,
      video_count      INTEGER NOT NULL DEFAULT 0,
      fetched_at       TEXT NOT NULL DEFAULT (datetime('now')),
      ttl_seconds      INTEGER NOT NULL DEFAULT 3600
    );

    CREATE TABLE IF NOT EXISTS videos (
      id            TEXT PRIMARY KEY,
      channel_id    TEXT NOT NULL REFERENCES channels(id) ON DELETE CASCADE,
      title         TEXT NOT NULL,
      description   TEXT NOT NULL DEFAULT '',
      thumbnail     TEXT NOT NULL DEFAULT '',
      published_at  TEXT NOT NULL,
      duration_iso  TEXT NOT NULL DEFAULT '',
      duration_secs INTEGER NOT NULL DEFAULT 0,
      fetched_at    TEXT NOT NULL DEFAULT (datetime('now')),
      ttl_seconds   INTEGER NOT NULL DEFAULT 7200
    );

    CREATE INDEX IF NOT EXISTS idx_videos_channel_id ON videos(channel_id);
    CREATE INDEX IF NOT EXISTS idx_videos_published_at ON videos(published_at);

    CREATE TABLE IF NOT EXISTS video_stats (
      video_id      TEXT NOT NULL REFERENCES videos(id) ON DELETE CASCADE,
      view_count    INTEGER NOT NULL DEFAULT 0,
      like_count    INTEGER NOT NULL DEFAULT 0,
      comment_count INTEGER NOT NULL DEFAULT 0,
      fetched_at    TEXT NOT NULL DEFAULT (datetime('now')),
      ttl_seconds   INTEGER NOT NULL DEFAULT 1800,
      PRIMARY KEY (video_id, fetched_at)
    );

    CREATE INDEX IF NOT EXISTS idx_video_stats_video_id ON video_stats(video_id);

    -- Track YouTube API quota usage per day
    CREATE TABLE IF NOT EXISTS quota_usage (
      date       TEXT NOT NULL PRIMARY KEY,  -- YYYY-MM-DD
      units_used INTEGER NOT NULL DEFAULT 0
    );
  `);

  console.log('Database migration completed successfully.');
}

// Allow running directly: npx tsx src/db/migrate.ts
const isMain = process.argv[1]?.includes('migrate');
if (isMain) {
  try {
    migrate();
    closeDb();
    process.exit(0);
  } catch (err) {
    console.error('Migration failed:', err);
    closeDb();
    process.exit(1);
  }
}

export { migrate };