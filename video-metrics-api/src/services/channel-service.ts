import { config } from '../config.js';
import { getCachedChannel, upsertChannel, getChannelById } from '../db/queries/channels.js';
import { getCachedVideosForChannel, upsertVideos, getAllVideosForChannel } from '../db/queries/videos.js';
import { getCachedStatsForVideos, insertVideoStats, getLatestStatsForVideos } from '../db/queries/stats.js';
import { fetchChannelInfo, fetchAllVideosForChannel } from '../youtube/client.js';
import { buildChannelMetrics } from './metrics-service.js';
import type { ChannelMetrics, VideoStatsRow } from '../youtube/types.js';

export interface FetchResult {
  metrics: ChannelMetrics;
  fromCache: boolean;
  quotaUsed: number;
}

/**
 * Gets channel metrics, using cache if available, otherwise fetching from YouTube.
 */
export async function getOrFetchChannelMetrics(channelId: string): Promise<FetchResult> {
  let fromCache = true;

  // Check channel cache
  let channel = getCachedChannel(channelId);
  if (!channel) {
    fromCache = false;
    channel = await fetchChannelInfo(channelId, config.cacheTtl.channels);
    upsertChannel(channel);
  }

  // Check video cache
  let videoRows = getCachedVideosForChannel(channelId, config.cacheTtl.videos);
  let videoStatsMap: Map<string, VideoStatsRow>;

  if (videoRows.length > 0) {
    // Videos are cached — check if stats are fresh too
    const videoIds = videoRows.map((v) => v.id);
    videoStatsMap = getCachedStatsForVideos(videoIds, config.cacheTtl.videoStats);

    // If any videos are missing stats in cache, fall back to latest available
    if (videoStatsMap.size < videoIds.length) {
      const remaining = getLatestStatsForVideos(
        videoIds.filter((id) => !videoStatsMap.has(id)),
      );
      for (const [id, stats] of remaining) {
        videoStatsMap.set(id, stats);
      }
    }
  } else {
    fromCache = false;
    const { videos, stats } = await fetchAllVideosForChannel(channelId, config.cacheTtl.videos);
    upsertVideos(videos);
    insertVideoStats(stats);
    videoRows = videos;
    videoStatsMap = new Map(stats.map((s) => [s.video_id, s]));
  }

  const metrics = buildChannelMetrics(channel, videoRows, videoStatsMap);

  return { metrics, fromCache, quotaUsed: 0 }; // quota tracked internally in client.ts
}

/**
 * Force-refresh channel data, ignoring cache.
 */
export async function refreshChannelMetrics(channelId: string): Promise<FetchResult> {
  // Fetch channel fresh
  const channel = await fetchChannelInfo(channelId, config.cacheTtl.channels);
  upsertChannel(channel);

  // Fetch all videos fresh
  const { videos, stats } = await fetchAllVideosForChannel(channelId, config.cacheTtl.videos);
  upsertVideos(videos);
  insertVideoStats(stats);

  const statsMap = new Map(stats.map((s) => [s.video_id, s]));
  const metrics = buildChannelMetrics(channel, videos, statsMap);

  return { metrics, fromCache: false, quotaUsed: 0 };
}