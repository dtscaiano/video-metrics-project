import { config } from '../config.js';
import { addQuotaUsage, getTodayQuotaUsed } from '../db/queries/quota.js';
import { parseDurationToSeconds } from '../services/metrics-service.js';
import type { ChannelRow, VideoRow, VideoStatsRow } from './types.js';

const BASE_URL = 'https://www.googleapis.com/youtube/v3';

interface YouTubeSearchItem {
  id: { videoId: string };
  snippet: {
    title: string;
    description: string;
    thumbnails: { medium: { url: string }; default: { url: string } };
    publishedAt: string;
    channelId: string;
    channelTitle: string;
  };
}

interface YouTubeVideoItem {
  id: string;
  snippet: {
    title: string;
    description: string;
    thumbnails: { medium: { url: string }; default: { url: string } };
    publishedAt: string;
    channelId: string;
    channelTitle: string;
  };
  contentDetails: { duration: string };
  statistics: {
    viewCount?: string;
    likeCount?: string;
    commentCount?: string;
  };
}

interface YouTubeChannelItem {
  id: string;
  snippet: {
    title: string;
    description: string;
    thumbnails: { default: { url: string } };
  };
  statistics: {
    viewCount?: string;
    subscriberCount?: string;
    videoCount?: string;
  };
}

class QuotaExceededError extends Error {
  constructor() {
    super('YouTube API daily quota exceeded. Try again tomorrow or raise your quota in Google Cloud Console.');
    this.name = 'QuotaExceededError';
  }
}

async function youtubeRequest<T>(path: string, params: Record<string, string>): Promise<T> {
  const quotaLimit = config.quotaLimit;
  const used = getTodayQuotaUsed();

  if (used >= quotaLimit) {
    throw new QuotaExceededError();
  }

  const url = new URL(path, BASE_URL);
  url.searchParams.set('key', config.youtubeApiKey);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }

  const response = await fetch(url.toString());
  const cost = path.includes('/search') ? 100 : 1; // quota costs
  addQuotaUsage(cost);

  if (!response.ok) {
    const body = await response.text();
    if (response.status === 403 || body.includes('quotaExceeded')) {
      throw new QuotaExceededError();
    }
    throw new Error(`YouTube API error (${response.status}): ${body}`);
  }

  return response.json() as Promise<T>;
}

export async function fetchChannelInfo(channelId: string, ttlSeconds: number): Promise<ChannelRow> {
  const data = await youtubeRequest<{ items: YouTubeChannelItem[] }>('/channels', {
    part: 'snippet,statistics',
    id: channelId,
  });

  if (!data.items || data.items.length === 0) {
    throw new Error(`Channel not found: ${channelId}`);
  }

  const item = data.items[0];
  return {
    id: item.id,
    title: item.snippet.title,
    description: item.snippet.description || '',
    thumbnail: item.snippet.thumbnails.default?.url || '',
    view_count: parseInt(item.statistics.viewCount || '0', 10),
    subscriber_count: parseInt(item.statistics.subscriberCount || '0', 10),
    video_count: parseInt(item.statistics.videoCount || '0', 10),
    fetched_at: new Date().toISOString(),
    ttl_seconds: ttlSeconds,
  };
}

/**
 * Fetches all video IDs for a channel using pagination.
 * Handles the YouTube search.list pagination to go beyond 50 results.
 */
async function fetchAllVideoIdsForChannel(channelId: string): Promise<string[]> {
  const allVideoIds: string[] = [];
  let pageToken: string | undefined;

  do {
    const params: Record<string, string> = {
      part: 'id',
      channelId,
      maxResults: '50',
      order: 'date',
      type: 'video',
    };
    if (pageToken) {
      params.pageToken = pageToken;
    }

    const data = await youtubeRequest<{
      items: YouTubeSearchItem[];
      nextPageToken?: string;
    }>('/search', params);

    for (const item of data.items) {
      if (item.id?.videoId) {
        allVideoIds.push(item.id.videoId);
      }
    }
    pageToken = data.nextPageToken;
  } while (pageToken);

  return allVideoIds;
}

/**
 * Batches video ID lookups (max 50 IDs per request to videos.list)
 */
function chunk<T>(arr: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    chunks.push(arr.slice(i, i + size));
  }
  return chunks;
}

async function fetchVideoDetails(videoIds: string[]): Promise<YouTubeVideoItem[]> {
  const batches = chunk(videoIds, 50);
  const results: YouTubeVideoItem[] = [];

  for (const batch of batches) {
    const data = await youtubeRequest<{ items: YouTubeVideoItem[] }>('/videos', {
      part: 'snippet,contentDetails,statistics',
      id: batch.join(','),
    });
    results.push(...(data.items || []));
  }

  return results;
}

export async function fetchAllVideosForChannel(
  channelId: string,
  ttlSeconds: number,
): Promise<{ videos: VideoRow[]; stats: VideoStatsRow[] }> {
  const videoIds = await fetchAllVideoIdsForChannel(channelId);

  if (videoIds.length === 0) {
    return { videos: [], stats: [] };
  }

  const items = await fetchVideoDetails(videoIds);
  const now = new Date().toISOString();
  const videos: VideoRow[] = [];
  const stats: VideoStatsRow[] = [];

  for (const item of items) {
    const durationIso = item.contentDetails?.duration || '';
    videos.push({
      id: item.id,
      channel_id: item.snippet.channelId,
      title: item.snippet.title,
      description: item.snippet.description || '',
      thumbnail: item.snippet.thumbnails.medium?.url || item.snippet.thumbnails.default?.url || '',
      published_at: item.snippet.publishedAt,
      duration_iso: durationIso,
      duration_secs: parseDurationToSeconds(durationIso),
      fetched_at: now,
      ttl_seconds: ttlSeconds,
    });

    stats.push({
      video_id: item.id,
      view_count: parseInt(item.statistics?.viewCount || '0', 10),
      like_count: parseInt(item.statistics?.likeCount || '0', 10),
      comment_count: parseInt(item.statistics?.commentCount || '0', 10),
      fetched_at: now,
      ttl_seconds: ttlSeconds,
    });
  }

  return { videos, stats };
}