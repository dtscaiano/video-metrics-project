import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BaseChartDirective } from 'ng2-charts';
import { Chart, ChartConfiguration, registerables } from 'chart.js';
import { ChannelMetrics } from '../../services/youtube.service';

Chart.register(...registerables);

@Component({
  selector: 'app-metrics-dashboard',
  standalone: true,
  imports: [CommonModule, BaseChartDirective],
  template: `
    <div class="metrics-dashboard">
      <div class="dashboard-header">
        <h2>📊 YouTube Metrics Dashboard</h2>
        <p *ngIf="allMetrics.length > 0">Analyzing {{ allMetrics.length }} channel(s)</p>
      </div>

      <div class="metrics-grid">
        <!-- Summary Cards -->
        <div class="card summary-card">
          <h3>Total Videos</h3>
          <p class="big-number">{{ getTotalVideoCount() }}</p>
        </div>

        <div class="card summary-card">
          <h3>Combined Views</h3>
          <p class="big-number">{{ formatNumber(getTotalCombinedViews()) }}</p>
        </div>

        <div class="card summary-card">
          <h3>Avg Views/Video</h3>
          <p class="big-number">{{ formatNumber(getAverageViewsPerVideo()) }}</p>
        </div>

        <div class="card summary-card">
          <h3>Total Subscribers</h3>
          <p class="big-number">{{ formatNumber(getTotalSubscribers()) }}</p>
        </div>
      </div>

      <!-- Channel Comparison Charts -->
      <div class="charts-grid">
        <div class="card chart-container">
          <h3>Channel Views Comparison</h3>
          <canvas baseChart
            [data]="channelViewsChartData"
            [options]="chartOptions"
            type="bar">
          </canvas>
        </div>

        <div class="card chart-container">
          <h3>Channel Subscribers Comparison</h3>
          <canvas baseChart
            [data]="subscribersChartData"
            [options]="chartOptions"
            type="bar">
          </canvas>
        </div>

        <div class="card chart-container">
          <h3>Video Count by Channel</h3>
          <canvas baseChart
            [data]="videoCountChartData"
            [options]="chartOptions"
            type="doughnut">
          </canvas>
        </div>

        <div class="card chart-container">
          <h3>Average Views per Channel</h3>
          <canvas baseChart
            [data]="avgViewsChartData"
            [options]="chartOptions"
            type="bar">
          </canvas>
        </div>
      </div>

      <!-- Most/Least Viewed Videos -->
      <div class="cards-grid">
        <div class="card">
          <h3>🔥 Most Viewed Videos</h3>
          <div class="video-list">
            <div *ngFor="let video of getMostViewedVideos()" class="video-card">
              <img [src]="video.thumbnail" [alt]="video.title" class="video-thumbnail">
              <div class="video-info">
                <p class="video-title">{{ video.title }}</p>
                <p class="video-channel">{{ video.channelTitle }}</p>
                <p class="video-stats">👁️ {{ formatNumber(video.viewCount) }} views</p>
              </div>
            </div>
          </div>
        </div>

        <div class="card">
          <h3>📝 Most Recent Videos</h3>
          <div class="video-list">
            <div *ngFor="let video of getMostRecentVideos()" class="video-card">
              <img [src]="video.thumbnail" [alt]="video.title" class="video-thumbnail">
              <div class="video-info">
                <p class="video-title">{{ video.title }}</p>
                <p class="video-channel">{{ video.channelTitle }}</p>
                <p class="video-stats">📅 {{ formatDate(video.publishedAt) }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Longest/Shortest Videos -->
      <div class="cards-grid">
        <div class="card">
          <h3>⏱️ Longest Videos</h3>
          <div class="video-list">
            <div *ngFor="let video of getLongestVideos()" class="video-card">
              <img [src]="video.thumbnail" [alt]="video.title" class="video-thumbnail">
              <div class="video-info">
                <p class="video-title">{{ video.title }}</p>
                <p class="video-channel">{{ video.channelTitle }}</p>
                <p class="video-stats">⏳ {{ formatDuration(video.duration) }}</p>
              </div>
            </div>
          </div>
        </div>

        <div class="card">
          <h3>⚡ Shortest Videos</h3>
          <div class="video-list">
            <div *ngFor="let video of getShortestVideos()" class="video-card">
              <img [src]="video.thumbnail" [alt]="video.title" class="video-thumbnail">
              <div class="video-info">
                <p class="video-title">{{ video.title }}</p>
                <p class="video-channel">{{ video.channelTitle }}</p>
                <p class="video-stats">⏳ {{ formatDuration(video.duration) }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Channel Details -->
      <div class="channel-details">
        <h2>Channel Details</h2>
        <div class="channels-grid">
          <div *ngFor="let metric of allMetrics" class="channel-card">
            <img [src]="metric.channel.thumbnail" [alt]="metric.channel.title" class="channel-thumbnail">
            <h4>{{ metric.channel.title }}</h4>
            <p class="channel-description">{{ metric.channel.description | slice:0:150 }}...</p>
            <div class="channel-stats">
              <div class="stat">
                <span class="label">Views</span>
                <span class="value">{{ formatNumber(metric.channel.viewCount) }}</span>
              </div>
              <div class="stat">
                <span class="label">Subscribers</span>
                <span class="value">{{ formatNumber(metric.channel.subscriberCount) }}</span>
              </div>
              <div class="stat">
                <span class="label">Videos</span>
                <span class="value">{{ metric.channel.videoCount }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .metrics-dashboard {
      padding: 2rem;
      max-width: 1400px;
      margin: 0 auto;
      background: linear-gradient(180deg, #f5f7fa 0%, #c3cfe2 100%);
      min-height: 100vh;
    }

    .dashboard-header {
      text-align: center;
      margin-bottom: 3rem;

      h2 {
        margin: 0;
        font-size: 2.5rem;
        color: #333;
        margin-bottom: 0.5rem;
      }

      p {
        margin: 0;
        color: #666;
        font-size: 1.1rem;
      }
    }

    .metrics-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1.5rem;
      margin-bottom: 3rem;
    }

    .card {
      background: white;
      border-radius: 12px;
      padding: 1.5rem;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
      transition: transform 0.3s ease, box-shadow 0.3s ease;

      &:hover {
        transform: translateY(-4px);
        box-shadow: 0 8px 12px rgba(0, 0, 0, 0.15);
      }

      h3 {
        margin: 0 0 1rem 0;
        color: #333;
        font-size: 1.1rem;
      }
    }

    .summary-card {
      text-align: center;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;

      h3 {
        color: rgba(255, 255, 255, 0.8);
        font-size: 0.95rem;
      }

      .big-number {
        margin: 0;
        font-size: 2rem;
        font-weight: 700;
        color: white;
      }
    }

    .charts-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
      gap: 2rem;
      margin-bottom: 3rem;
    }

    .chart-container {
      position: relative;
      min-height: 350px;

      canvas {
        max-height: 350px;
      }
    }

    .cards-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(500px, 1fr));
      gap: 2rem;
      margin-bottom: 3rem;
    }

    .video-list {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .video-card {
      display: flex;
      gap: 1rem;
      padding: 1rem;
      background: #f9f9f9;
      border-radius: 8px;
      border-left: 4px solid #667eea;
      transition: all 0.3s ease;

      &:hover {
        background: #f0f0f0;
      }

      .video-thumbnail {
        width: 80px;
        height: 80px;
        border-radius: 6px;
        object-fit: cover;
        flex-shrink: 0;
      }

      .video-info {
        flex: 1;
        min-width: 0;

        .video-title {
          margin: 0 0 0.3rem 0;
          font-weight: 600;
          color: #333;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          line-clamp: 2;
        }

        .video-channel {
          margin: 0 0 0.3rem 0;
          font-size: 0.9rem;
          color: #666;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .video-stats {
          margin: 0;
          font-size: 0.85rem;
          color: #667eea;
          font-weight: 600;
        }
      }
    }

    .channel-details {
      h2 {
        margin: 0 0 2rem 0;
        color: #333;
        font-size: 2rem;
      }
    }

    .channels-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 2rem;
    }

    .channel-card {
      background: white;
      border-radius: 12px;
      padding: 2rem;
      text-align: center;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
      transition: transform 0.3s ease, box-shadow 0.3s ease;

      &:hover {
        transform: translateY(-4px);
        box-shadow: 0 8px 12px rgba(0, 0, 0, 0.15);
      }

      .channel-thumbnail {
        width: 100px;
        height: 100px;
        border-radius: 50%;
        margin: 0 auto 1rem;
        object-fit: cover;
      }

      h4 {
        margin: 0 0 0.5rem 0;
        color: #333;
        font-size: 1.3rem;
      }

      .channel-description {
        margin: 0 0 1.5rem 0;
        color: #666;
        font-size: 0.95rem;
        line-height: 1.4;
      }

      .channel-stats {
        display: grid;
        grid-template-columns: 1fr 1fr 1fr;
        gap: 1rem;

        .stat {
          padding: 1rem;
          background: #f5f7fa;
          border-radius: 8px;

          .label {
            display: block;
            font-size: 0.85rem;
            color: #999;
            margin-bottom: 0.5rem;
            text-transform: uppercase;
            font-weight: 600;
          }

          .value {
            display: block;
            font-size: 1.3rem;
            color: #667eea;
            font-weight: 700;
          }
        }
      }
    }

    .chartjs-render-monitor {
      position: relative;
    }

    @media (max-width: 768px) {
      .metrics-grid {
        grid-template-columns: 1fr 1fr;
      }

      .charts-grid, .cards-grid {
        grid-template-columns: 1fr;
      }

      .dashboard-header h2 {
        font-size: 1.8rem;
      }
    }
  `]
})
export class MetricsDashboardComponent implements OnInit {
  @Input() allMetrics: ChannelMetrics[] = [];

  channelViewsChartData: ChartConfiguration<'bar'>['data'] = { labels: [], datasets: [] };
  subscribersChartData: ChartConfiguration<'bar'>['data'] = { labels: [], datasets: [] };
  videoCountChartData: ChartConfiguration<'doughnut'>['data'] = { labels: [], datasets: [] };
  avgViewsChartData: ChartConfiguration<'bar'>['data'] = { labels: [], datasets: [] };

  chartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        display: true,
        position: 'top'
      }
    }
  };

  ngOnInit(): void {
    this.updateCharts();
  }

  updateCharts(): void {
    this.updateChannelViewsChart();
    this.updateSubscribersChart();
    this.updateVideoCountChart();
    this.updateAvgViewsChart();
  }

  private updateChannelViewsChart(): void {
    this.channelViewsChartData = {
      labels: this.allMetrics.map(m => m.channel.title),
      datasets: [{
        label: 'Total Views',
        data: this.allMetrics.map(m => m.channel.viewCount),
        backgroundColor: [
          'rgba(102, 126, 234, 0.8)',
          'rgba(118, 75, 162, 0.8)',
          'rgba(237, 100, 166, 0.8)',
          'rgba(255, 154, 158, 0.8)',
          'rgba(250, 208, 196, 0.8)',
          'rgba(255, 235, 205, 0.8)',
          'rgba(255, 179, 71, 0.8)',
          'rgba(255, 112, 67, 0.8)',
          'rgba(244, 67, 54, 0.8)',
          'rgba(233, 30, 99, 0.8)'
        ]
      }]
    };
  }

  private updateSubscribersChart(): void {
    this.subscribersChartData = {
      labels: this.allMetrics.map(m => m.channel.title),
      datasets: [{
        label: 'Subscribers',
        data: this.allMetrics.map(m => m.channel.subscriberCount),
        backgroundColor: [
          'rgba(76, 175, 80, 0.8)',
          'rgba(56, 142, 60, 0.8)',
          'rgba(27, 94, 32, 0.8)',
          'rgba(139, 195, 74, 0.8)',
          'rgba(205, 220, 57, 0.8)',
          'rgba(176, 190, 22, 0.8)',
          'rgba(130, 119, 23, 0.8)',
          'rgba(251, 188, 5, 0.8)',
          'rgba(255, 152, 0, 0.8)',
          'rgba(255, 87, 34, 0.8)'
        ]
      }]
    };
  }

  private updateVideoCountChart(): void {
    this.videoCountChartData = {
      labels: this.allMetrics.map(m => m.channel.title),
      datasets: [{
        label: 'Videos',
        data: this.allMetrics.map(m => m.channel.videoCount),
        backgroundColor: [
          'rgba(63, 81, 181, 0.8)',
          'rgba(75, 192, 192, 0.8)',
          'rgba(153, 102, 255, 0.8)',
          'rgba(255, 159, 64, 0.8)',
          'rgba(201, 203, 207, 0.8)',
          'rgba(255, 99, 132, 0.8)',
          'rgba(54, 162, 235, 0.8)',
          'rgba(255, 206, 86, 0.8)',
          'rgba(75, 192, 192, 0.8)',
          'rgba(153, 102, 255, 0.8)'
        ]
      }]
    };
  }

  private updateAvgViewsChart(): void {
    this.avgViewsChartData = {
      labels: this.allMetrics.map(m => m.channel.title),
      datasets: [{
        label: 'Avg Views per Video',
        data: this.allMetrics.map(m => Math.round(m.averageViews)),
        backgroundColor: [
          'rgba(255, 87, 34, 0.8)',
          'rgba(255, 111, 0, 0.8)',
          'rgba(255, 152, 0, 0.8)',
          'rgba(255, 193, 7, 0.8)',
          'rgba(255, 235, 59, 0.8)',
          'rgba(139, 195, 74, 0.8)',
          'rgba(76, 175, 80, 0.8)',
          'rgba(0, 150, 136, 0.8)',
          'rgba(0, 188, 212, 0.8)',
          'rgba(3, 155, 229, 0.8)'
        ]
      }]
    };
  }

  getTotalVideoCount(): number {
    return this.allMetrics.reduce((sum, m) => sum + m.channel.videoCount, 0);
  }

  getTotalCombinedViews(): number {
    return this.allMetrics.reduce((sum, m) => sum + m.totalViews, 0);
  }

  getAverageViewsPerVideo(): number {
    if (this.getTotalVideoCount() === 0) return 0;
    return Math.round(this.getTotalCombinedViews() / this.getTotalVideoCount());
  }

  getTotalSubscribers(): number {
    return this.allMetrics.reduce((sum, m) => sum + m.channel.subscriberCount, 0);
  }

  getMostViewedVideos(): any[] {
    return this.allMetrics
      .flatMap(m => m.videos)
      .sort((a, b) => b.viewCount - a.viewCount)
      .slice(0, 5);
  }

  getMostRecentVideos(): any[] {
    return this.allMetrics
      .flatMap(m => m.videos)
      .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
      .slice(0, 5);
  }

  getLongestVideos(): any[] {
    return this.allMetrics
      .flatMap(m => m.videos)
      .sort((a, b) => this.parseDuration(b.duration) - this.parseDuration(a.duration))
      .slice(0, 5);
  }

  getShortestVideos(): any[] {
    return this.allMetrics
      .flatMap(m => m.videos)
      .sort((a, b) => this.parseDuration(a.duration) - this.parseDuration(b.duration))
      .slice(0, 5);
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

  formatDuration(duration: string): string {
    const seconds = this.parseDuration(duration);
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
      return `${hours}h ${minutes}m ${secs}s`;
    }
    return `${minutes}m ${secs}s`;
  }

  formatNumber(num: number): string {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    }
    if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    }

    const diffTime = Math.abs(today.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 7) {
      return `${diffDays} days ago`;
    }
    if (diffDays < 30) {
      const weeks = Math.floor(diffDays / 7);
      return `${weeks} week${weeks > 1 ? 's' : ''} ago`;
    }

    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  }
}
