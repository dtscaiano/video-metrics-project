import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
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

interface ApiResponse<T> {
  data: T;
  fromCache: boolean;
  quotaUsed: number;
}

@Injectable({
  providedIn: 'root',
})
export class YoutubeService {
  private baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getChannelInfo(channelId: string): Observable<Channel> {
    console.log('Fetching channel info via API for:', channelId);
    return this.http
      .get<ApiResponse<ChannelMetrics>>(`${this.baseUrl}/channels/${channelId}/metrics`)
      .pipe(
        map((response) => {
          console.log('Channel API response:', response);
          if (response.data?.channel) {
            console.log('Cache hit:', response.fromCache);
            return response.data.channel;
          }
          throw new Error('Channel not found');
        }),
      );
  }

  getChannelVideos(channelId: string, _maxResults: number = 50): Observable<Video[]> {
    console.log('Fetching videos via API for channel:', channelId);
    return this.http
      .get<ApiResponse<ChannelMetrics>>(`${this.baseUrl}/channels/${channelId}/metrics`)
      .pipe(
        map((response) => {
          if (response.data?.videos) {
            return response.data.videos;
          }
          return [];
        }),
      );
  }

  getChannelMetrics(channelId: string): Observable<ChannelMetrics> {
    console.log('Getting metrics via API for channel:', channelId);
    return this.http
      .get<ApiResponse<ChannelMetrics>>(`${this.baseUrl}/channels/${channelId}/metrics`)
      .pipe(
        map((response) => {
          console.log(
            'Channel metrics for',
            channelId,
            '- videos count:',
            response.data.videos.length,
            '| fromCache:',
            response.fromCache,
          );
          return response.data;
        }),
      );
  }

  combinedMetrics(channelIds: string[]): Observable<ChannelMetrics[]> {
    console.log('Starting combined metrics via API for channels:', channelIds);
    return this.http
      .post<ApiResponse<ChannelMetrics[]>>(`${this.baseUrl}/metrics/combined`, {
        channelIds,
      })
      .pipe(
        map((response) => {
          console.log(
            'Combined metrics completed:',
            response.data.length,
            'channels | fromCache:',
            response.fromCache,
          );
          return response.data;
        }),
      );
  }
}