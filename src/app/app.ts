import { Component, signal, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChannelInputComponent } from './components/channel-input/channel-input.component';
import { MetricsDashboardComponent } from './components/metrics-dashboard/metrics-dashboard.component';
import { YoutubeService, ChannelMetrics } from './services/youtube.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, ChannelInputComponent, MetricsDashboardComponent],
  template: `
    <div class="app-container">
      <header class="app-header">
        <h1>🎥 YouTube Metrics Visualizer</h1>
        <p>Compare and analyze metrics from up to 10 YouTube channels</p>
      </header>

      <div class="app-content">
        <app-channel-input
          (channelsSubmitted)="onChannelsSubmitted($event)"
        ></app-channel-input>

        <div *ngIf="isLoading" class="loading-container">
          <div class="spinner"></div>
          <p>Loading channel metrics...</p>
          <p>Debug: metrics={{metrics?.length || 0}}, isLoading={{isLoading}}</p>
        </div>

        <div *ngIf="errorMessage" class="error-container">
          <p>{{ errorMessage }}</p>
          <button (click)="clearError()">Dismiss</button>
        </div>

        <div *ngIf="metrics.length > 0 && !isLoading" style="border: 2px solid red; padding: 10px; margin: 10px;">
          <p>DEBUG: Dashboard should show! Metrics: {{metrics.length}}, Loading: {{isLoading}}</p>
          <app-metrics-dashboard [allMetrics]="metrics"></app-metrics-dashboard>
        </div>
      </div>

      <footer class="app-footer">
        <p>YouTube Metrics Visualizer • Built with Angular & Chart.js</p>
        <p>⚠️ Configure your YouTube API key in src/environments/environment.ts</p>
      </footer>
    </div>
  `,
  styles: [`
    .app-container {
      min-height: 100vh;
      background: #f5f7fa;
      display: flex;
      flex-direction: column;
    }

    .app-header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 3rem 2rem;
      text-align: center;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);

      h1 {
        margin: 0 0 0.5rem 0;
        font-size: 2.5rem;
        font-weight: 700;
      }

      p {
        margin: 0;
        font-size: 1.1rem;
        opacity: 0.9;
      }
    }

    .app-content {
      flex: 1;
      padding: 2rem;
    }

    .loading-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 400px;
      gap: 2rem;

      .spinner {
        width: 60px;
        height: 60px;
        border: 4px solid rgba(102, 126, 234, 0.2);
        border-top: 4px solid #667eea;
        border-radius: 50%;
        animation: spin 1s linear infinite;
      }

      p {
        font-size: 1.1rem;
        color: #666;
        margin: 0;
      }
    }

    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }

    .error-container {
      max-width: 900px;
      margin: 2rem auto;
      padding: 1.5rem;
      background: #ffebee;
      border: 2px solid #ef5350;
      border-radius: 8px;
      color: #c62828;

      p {
        margin: 0 0 1rem 0;
        font-weight: 500;
      }

      button {
        padding: 0.5rem 1.5rem;
        background: #c62828;
        color: white;
        border: none;
        border-radius: 4px;
        cursor: pointer;
        font-weight: 600;
        transition: all 0.3s ease;

        &:hover {
          background: #b71c1c;
        }
      }
    }

    .app-footer {
      background: #333;
      color: white;
      padding: 2rem;
      text-align: center;
      margin-top: 3rem;

      p {
        margin: 0.5rem 0;
        font-size: 0.95rem;
      }
    }

    @media (max-width: 768px) {
      .app-header {
        h1 {
          font-size: 1.8rem;
        }

        p {
          font-size: 1rem;
        }
      }

      .app-content {
        padding: 1rem;
      }
    }
  `]
})
export class App implements OnInit {
  protected readonly title = signal('YouTube Metrics Visualizer');
  metrics: ChannelMetrics[] = [];
  isLoading = false;
  errorMessage = '';

  constructor(private youtubeService: YoutubeService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    // Initialize app
  }

  onChannelsSubmitted(channelIds: string[]): void {
    console.log('Starting channel analysis for:', channelIds);
    this.isLoading = true;
    this.errorMessage = '';

    this.youtubeService.combinedMetrics(channelIds).subscribe({
      next: (metrics) => {
        console.log('Received metrics:', metrics);
        console.log('Metrics length:', metrics.length);
        this.metrics = metrics.filter(m => m.videos.length > 0);
        console.log('Filtered metrics:', this.metrics);
        console.log('Filtered metrics length:', this.metrics.length);
        this.isLoading = false;
        console.log('Loading state:', this.isLoading);
        console.log('Should show dashboard:', this.metrics.length > 0 && !this.isLoading);
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.log('Error occurred:', error);
        this.isLoading = false;
        this.errorMessage = 'Error fetching channel data. Please check your API key and channel IDs.';
        console.error('Error:', error);
        this.cdr.detectChanges();
      }
    });
  }

  clearError(): void {
    this.errorMessage = '';
  }
}
