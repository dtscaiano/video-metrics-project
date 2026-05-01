import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

export interface AppConfig {
  port: number;
  youtubeApiKey: string;
  dbPath: string;
  cacheTtl: {
    channels: number; // seconds
    videos: number;
    videoStats: number;
  };
  quotaLimit: number;
  maxChannelsPerRequest: number;
}

function requireEnv(key: string): string {
  const value = process.env[key];
  if (!value || value === '' || value === 'your_youtube_api_key_here') {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

export const config: AppConfig = {
  port: parseInt(process.env.PORT || '3000', 10),
  youtubeApiKey: requireEnv('YOUTUBE_API_KEY'),
  dbPath: process.env.DB_PATH || './data/metrics.db',
  cacheTtl: {
    channels: parseInt(process.env.CACHE_TTL_CHANNELS || '3600', 10),
    videos: parseInt(process.env.CACHE_TTL_VIDEOS || '7200', 10),
    videoStats: parseInt(process.env.CACHE_TTL_VIDEO_STATS || '1800', 10),
  },
  quotaLimit: parseInt(process.env.YOUTUBE_QUOTA_LIMIT || '10000', 10),
  maxChannelsPerRequest: parseInt(process.env.MAX_CHANNELS_PER_REQUEST || '10', 10),
};