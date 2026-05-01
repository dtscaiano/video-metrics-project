import type {
  Channel,
  ChannelMetrics,
  ChannelRow,
  Video,
  VideoRow,
  VideoStatsRow,
} from '../youtube/types.js';

/**
 * Parse ISO 8601 duration (PT1H2M3S) to total seconds.
 */
export function parseDurationToSeconds(duration: string): number {
  const regex = /PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/;
  const matches = duration.match(regex);
  if (!matches) return 0;

  const hours = parseInt(matches[1] || '0', 10);
  const minutes = parseInt(matches[2] || '0', 10);
  const seconds = parseInt(matches[3] || '0', 10);

  return hours * 3600 + minutes * 60 + seconds;
}

function channelRowToChannel(row: ChannelRow): Channel {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    thumbnail: row.thumbnail,
    viewCount: row.view_count,
    subscriberCount: row.subscriber_count,
    videoCount: row.video_count,
  };
}

function videoRowToVideo(row: VideoRow, stats?: VideoStatsRow): Video {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    thumbnail: row.thumbnail,
    publishedAt: row.published_at,
    viewCount: stats?.view_count ?? 0,
    likeCount: stats?.like_count ?? 0,
    commentCount: stats?.comment_count ?? 0,
    duration: row.duration_iso,
    channelId: row.channel_id,
    channelTitle: '', // populated from channel info when building metrics
  };
}

export function buildChannelMetrics(
  channelRow: ChannelRow,
  videoRows: VideoRow[],
  videoStatsMap: Map<string, VideoStatsRow>,
): ChannelMetrics {
  const channel = channelRowToChannel(channelRow);

  const videos: Video[] = videoRows.map((v) => {
    const stats = videoStatsMap.get(v.id);
    return {
      ...videoRowToVideo(v, stats),
      channelTitle: channel.title,
    };
  });

  const totalViews = videos.reduce((sum, v) => sum + v.viewCount, 0);
  const averageViews = videos.length > 0 ? totalViews / videos.length : 0;

  const sortedByViews = [...videos].sort((a, b) => b.viewCount - a.viewCount);
  const sortedByDate = [...videos].sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
  );
  const sortedByDuration = [...videos].sort(
    (a, b) => parseDurationToSeconds(b.duration) - parseDurationToSeconds(a.duration),
  );

  return {
    channel,
    videos,
    totalViews,
    averageViews,
    mostViewed: sortedByViews[0] || null,
    leastViewed: sortedByViews[sortedByViews.length - 1] || null,
    mostRecent: sortedByDate[0] || null,
    longest: sortedByDuration[0] || null,
    shortest: sortedByDuration[sortedByDuration.length - 1] || null,
  };
}