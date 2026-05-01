import { Component, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormControl } from '@angular/forms';

@Component({
  selector: 'app-channel-input',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <div class="channel-input-container">
      <h2>Enter YouTube Channel IDs</h2>
      <p class="subtitle">Add up to 10 channel IDs to visualize and compare metrics</p>

      <form [formGroup]="form" (ngSubmit)="onSubmit()">
        <div class="input-grid">
          <div *ngFor="let i of getInputIndices()" class="input-group">
            <label>Channel {{ i + 1 }}</label>
            <input
              type="text"
              [formControl]="getChannelControl(i)"
              placeholder="e.g., UCddiUEpYJcSeBZX1IqULwQ..."
              class="channel-input"
            />
          </div>
        </div>

        <div class="info-box">
          <p>📝 <strong>How to find a channel ID:</strong></p>
          <ol>
            <li>Go to the YouTube channel</li>
            <li>Click "About"</li>
            <li>Click the share icon and select "Copy channel URL"</li>
            <li>The channel ID is the part after "/channel/"</li>
          </ol>
        </div>

        <div class="button-group">
          <button type="submit" [disabled]="!hasValidChannels()" class="btn-primary">
            Analyze Channels
          </button>
          <button type="button" (click)="clearForm()" class="btn-secondary">
            Clear
          </button>
        </div>

        <div *ngIf="errorMessage" class="error-message">
          {{ errorMessage }}
        </div>
      </form>
    </div>
  `,
  styles: [`
    .channel-input-container {
      max-width: 900px;
      margin: 2rem auto;
      padding: 2rem;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 12px;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
      color: white;
    }

    h2 {
      margin: 0 0 0.5rem 0;
      font-size: 2rem;
      font-weight: 600;
    }

    .subtitle {
      margin: 0 0 2rem 0;
      font-size: 1.1rem;
      opacity: 0.9;
    }

    .input-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
      gap: 1.5rem;
      margin-bottom: 2rem;
      background: rgba(255, 255, 255, 0.1);
      padding: 2rem;
      border-radius: 8px;
      backdrop-filter: blur(10px);
    }

    .input-group {
      display: flex;
      flex-direction: column;
    }

    label {
      font-weight: 600;
      margin-bottom: 0.5rem;
      font-size: 0.95rem;
    }

    .channel-input {
      padding: 0.75rem;
      border: 2px solid rgba(255, 255, 255, 0.3);
      border-radius: 6px;
      background: rgba(255, 255, 255, 0.9);
      color: #333;
      font-size: 0.95rem;
      transition: all 0.3s ease;

      &:focus {
        outline: none;
        border-color: white;
        background: white;
        box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.2);
      }

      &::placeholder {
        color: #999;
      }
    }

    .info-box {
      background: rgba(255, 255, 255, 0.15);
      padding: 1.5rem;
      border-radius: 8px;
      margin-bottom: 2rem;
      border-left: 4px solid white;

      p {
        margin: 0 0 1rem 0;
        font-weight: 600;
      }

      ol {
        margin: 0;
        padding-left: 1.5rem;

        li {
          margin-bottom: 0.5rem;
        }
      }
    }

    .button-group {
      display: flex;
      gap: 1rem;
      margin-bottom: 1.5rem;
      flex-wrap: wrap;
    }

    .btn-primary, .btn-secondary {
      padding: 0.75rem 2rem;
      border: none;
      border-radius: 6px;
      font-size: 1rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;

      &:disabled {
        opacity: 0.6;
        cursor: not-allowed;
      }
    }

    .btn-primary {
      background: white;
      color: #667eea;

      &:not(:disabled):hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
      }
    }

    .btn-secondary {
      background: rgba(255, 255, 255, 0.2);
      color: white;
      border: 2px solid white;

      &:not(:disabled):hover {
        background: rgba(255, 255, 255, 0.3);
        transform: translateY(-2px);
      }
    }

    .error-message {
      background: rgba(255, 255, 255, 0.9);
      color: #d32f2f;
      padding: 1rem;
      border-radius: 6px;
      margin-top: 1rem;
      font-weight: 500;
    }

    .api-key-box {
      background: rgba(255, 255, 255, 0.15);
      padding: 2rem;
      border-radius: 8px;
      border-left: 4px solid white;
      margin-top: 2rem;

      h3 {
        margin: 0 0 1rem 0;
        font-size: 1.2rem;
      }

      p {
        margin-bottom: 1rem;
      }

      ol {
        margin-bottom: 1.5rem;
        padding-left: 1.5rem;

        li {
          margin-bottom: 0.5rem;
        }
      }

      a {
        color: #fff;
        text-decoration: underline;

        &:hover {
          opacity: 0.8;
        }
      }

      .api-key-input {
        width: 100%;
        padding: 0.75rem;
        border: 2px solid rgba(255, 255, 255, 0.3);
        border-radius: 6px;
        background: rgba(255, 255, 255, 0.9);
        color: #333;
        font-size: 0.95rem;

        &:focus {
          outline: none;
          border-color: white;
          background: white;
        }
      }
    }
  `]
})
export class ChannelInputComponent implements OnInit {
  @Output() channelsSubmitted = new EventEmitter<string[]>();

  form!: FormGroup;
  errorMessage = '';
  maxChannels = 10;

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.initForm();
  }

  initForm(): void {
    const formControls: any = {};
    for (let i = 0; i < this.maxChannels; i++) {
      formControls[`channel${i}`] = ['', Validators.pattern(/^UC[a-zA-Z0-9_-]*$|^$/)];
    }
    this.form = this.fb.group(formControls);
  }

  getInputIndices(): number[] {
    return Array.from({ length: this.maxChannels }, (_, i) => i);
  }

  getChannelControl(index: number): FormControl {
    return this.form.get(`channel${index}`) as FormControl;
  }

  hasValidChannels(): boolean {
    const channels = this.getChannelIds();
    return channels.length > 0;
  }

  getChannelIds(): string[] {
    const channels: string[] = [];
    for (let i = 0; i < this.maxChannels; i++) {
      const id = this.form.get(`channel${i}`)?.value?.trim();
      if (id) {
        channels.push(id);
      }
    }
    return channels;
  }

  onSubmit(): void {
    this.errorMessage = '';
    const channels = this.getChannelIds();

    if (channels.length === 0) {
      this.errorMessage = 'Please enter at least one channel ID';
      return;
    }

    this.channelsSubmitted.emit(channels);
  }

  clearForm(): void {
    this.form.reset();
    this.errorMessage = '';
  }
}
