import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, forkJoin, of } from 'rxjs';
import { map, switchMap, catchError, timeout } from 'rxjs/operators';
import { environment } from '../../environments/environment';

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

@Injectable({
  providedIn: 'root'
})
export class YoutubeService {
  private apiKey = environment.youtubeApiKey;

  constructor(private http: HttpClient) {}

  getChannelInfo(channelId: string): Observable<Channel> {
    console.log('Fetching channel info for:', channelId);
    const params = new HttpParams()
      .set('part', 'snippet,statistics')
      .set('id', channelId)
      .set('key', this.apiKey);

    return this.http.get<any>('https://www.googleapis.com/youtube/v3/channels', { params })
      .pipe(
        timeout(10000),
        map(response => {
          console.log('Channel API response:', response);
          if (response.items && response.items.length > 0) {
            const item = response.items[0];
            return {
              id: item.id,
              title: item.snippet.title,
              description: item.snippet.description,
              thumbnail: item.snippet.thumbnails.default.url,
              viewCount: parseInt(item.statistics.viewCount) || 0,
              subscriberCount: parseInt(item.statistics.subscriberCount) || 0,
              videoCount: parseInt(item.statistics.videoCount) || 0
            };
          }
          throw new Error('Channel not found');
        }),
        catchError(error => {
          console.error('Channel API error:', error);
          throw error;
        })
      );
  }

  getChannelVideos(channelId: string, maxResults: number = 50): Observable<Video[]> {
    const params = new HttpParams()
      .set('part', 'snippet')
      .set('channelId', channelId)
      .set('maxResults', maxResults.toString())
      .set('order', 'date')
      .set('key', this.apiKey);

    return this.http.get<any>('https://www.googleapis.com/youtube/v3/search', { params })
      .pipe(
        timeout(10000),
        switchMap(response => {
          if (!response.items || response.items.length === 0) {
            return of([]);
          }

          const videoIds = response.items.map((item: any) => item.id.videoId).filter((id: string) => id);
          if (videoIds.length === 0) {
            return of([]);
          }

          return this.getVideoStatistics(videoIds.join(','));
        }),
        catchError(() => of([]))
      );
  }

  private getVideoStatistics(videoIds: string): Observable<Video[]> {
    const params = new HttpParams()
      .set('part', 'snippet,contentDetails,statistics')
      .set('id', videoIds)
      .set('key', this.apiKey);

    return this.http.get<any>('https://www.googleapis.com/youtube/v3/videos', { params })
      .pipe(
        timeout(10000),
        map(response => {
          if (!response.items) {
            return [];
          }

          return response.items.map((item: any) => ({
            id: item.id,
            title: item.snippet.title,
            description: item.snippet.description,
            thumbnail: item.snippet.thumbnails.medium.url,
            publishedAt: item.snippet.publishedAt,
            viewCount: parseInt(item.statistics.viewCount) || 0,
            likeCount: parseInt(item.statistics.likeCount) || 0,
            commentCount: parseInt(item.statistics.commentCount) || 0,
            duration: item.contentDetails.duration,
            channelId: item.snippet.channelId,
            channelTitle: item.snippet.channelTitle
          }));
        }),
        catchError(() => of([]))
      );
  }

  getChannelMetrics(channelId: string): Observable<ChannelMetrics> {
    console.log('Getting metrics for channel:', channelId);
    return forkJoin({
      channel: this.getChannelInfo(channelId),
      videos: this.getChannelVideos(channelId)
    }).pipe(
      map(({ channel, videos }) => {
        console.log('Channel metrics for', channelId, '- videos count:', videos.length);
        const totalViews = videos.reduce((sum, v) => sum + v.viewCount, 0);
        const averageViews = videos.length > 0 ? totalViews / videos.length : 0;

        const sortedByViews = [...videos].sort((a, b) => b.viewCount - a.viewCount);
        const sortedByDate = [...videos].sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
        const sortedByDuration = [...videos].sort((a, b) => this.parseDuration(b.duration) - this.parseDuration(a.duration));

        const metrics = {
          channel,
          videos,
          totalViews,
          averageViews,
          mostViewed: sortedByViews[0] || null,
          leastViewed: sortedByViews[sortedByViews.length - 1] || null,
          mostRecent: sortedByDate[0] || null,
          longest: sortedByDuration[0] || null,
          shortest: sortedByDuration[sortedByDuration.length - 1] || null
        };

        console.log('Metrics calculated for', channelId, ':', metrics);
        return metrics;
      }),
      catchError(error => {
        console.error('Error getting metrics for channel', channelId, ':', error);
        throw error;
      })
    );
  }

  private parseDuration(duration: string): number {
    const regex = /PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/;
    const matches = duration.match(regex);
    if (!matches) return 0;

    const hours = parseInt(matches[1] || '0', 10);
    const minutes = parseInt(matches[2] || '0', 10);
    const seconds = parseInt(matches[3] || '0', 10);

    return hours * 3600 + minutes * 60 + seconds;
  }

  combinedMetrics(channelIds: string[]): Observable<ChannelMetrics[]> {
    console.log('Starting combined metrics for channels:', channelIds);
    return forkJoin(
      channelIds.map(id => this.getChannelMetrics(id))
    ).pipe(
      map(metrics => {
        console.log('Combined metrics completed:', metrics);
        return metrics;
      }),
      catchError(error => {
        console.error('Combined metrics error:', error);
        throw error;
      })
    );
  }
}
