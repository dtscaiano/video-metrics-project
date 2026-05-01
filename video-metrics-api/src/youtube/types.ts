/** Shared types that mirror the frontend's interfaces in youtube.service.ts */

export interface Channel {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  viewCount: number;
  subscriberCount: number;
  videoCount: number;
}

export interface Video {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  publishedAt: string;
  viewCount: number;
  likeCount: number;
  commentCount: number;
  duration: string;
  channelId: string;
  channelTitle: string;
}

export interface ChannelMetrics {
  channel: Channel;
  videos: Video[];
  totalViews: number;
  averageViews: number;
  mostViewed: Video | null;
  leastViewed: Video | null;
  mostRecent: Video | null;
  longest: Video | null;
  shortest: Video | null;
}

/** Raw rows stored in SQLite */

export interface ChannelRow {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  view_count: number;
  subscriber_count: number;
  video_count: number;
  fetched_at: string;
  ttl_seconds: number;
}

export interface VideoRow {
  id: string;
  channel_id: string;
  title: string;
  description: string;
  thumbnail: string;
  published_at: string;
  duration_iso: string;
  duration_secs: number;
  fetched_at: string;
  ttl_seconds: number;
}

export interface VideoStatsRow {
  video_id: string;
  view_count: number;
  like_count: number;
  comment_count: number;
  fetched_at: string;
  ttl_seconds: number;
}

/** API response wrappers */
export interface ApiResponse<T> {
  data: T;
  fromCache: boolean;
  quotaUsed: number;
}