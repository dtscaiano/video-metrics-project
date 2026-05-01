<!-- Use this file to provide workspace-specific custom instructions to Copilot. For more details, visit https://code.visualstudio.com/docs/copilot/copilot-customization#_use-a-githubcopilotinstructionsmd-file -->

## YouTube Metrics Visualizer - Angular Project

- [x] Clarify Project Requirements
  - Angular project with YouTube channel metrics visualization
  - Input: Up to 10 YouTube channel IDs
  - Output: Dashboard with visualizations (most recent, most viewed, longest/shortest videos, etc.)

- [x] Scaffold the Project
  - Using Angular CLI to create new project with routing and SCSS
  - Project includes latest Angular 19 with standalone components

- [x] Customize the Project
  - Added YouTube API service with channel and video data fetching
  - Created channel input component with validation for up to 10 channel IDs
  - Built metrics dashboard with interactive charts (bar, doughnut)
  - Implemented data aggregation logic for combined metrics
  - Added visualization for: most viewed, most recent, longest/shortest videos
  - Created channel details cards with statistics

- [x] Install Required Extensions
  - chart.js and ng2-charts for data visualization
  - All necessary Angular dependencies installed

- [x] Compile the Project
  - Project compiles successfully without errors
  - Build output available in dist/ directory

- [x] Create and Run Task
  - Development server can be started with: ng serve

- [x] Launch the Project
  - Ready to launch with: ng serve
  - Navigate to http://localhost:4200/

- [x] Ensure Documentation is Complete
  - README.md updated with comprehensive project documentation
  - copilot-instructions.md file completed

## Project Overview

The YouTube Metrics Visualizer is a full-featured Angular 19 application that allows users to:

- Input up to 10 YouTube channel IDs
- Visualize and compare metrics across multiple channels
- View interactive charts for views, subscribers, and video counts
- Discover top videos by various metrics (views, recency, duration)
- Access detailed channel statistics

## Key Features Implemented

1. **Channel Input Component** - Beautiful gradient UI with form validation
2. **Metrics Dashboard** - Comprehensive display of aggregated metrics
3. **Interactive Charts** - Using Chart.js for visual comparisons
4. **Video Cards** - Thumbnails and stats for top videos
5. **Error Handling** - Graceful error messages for API issues
6. **Responsive Design** - Mobile-friendly interface

## Technologies

- Angular 19 (Standalone Components)
- TypeScript
- Chart.js + ng2-charts
- RxJS for reactive programming
- SCSS for styling
- YouTube Data API v3

## Next Steps for User

1. Get YouTube API key from Google Cloud Console
2. Start development server: `npm start`
3. Input your API key in the application
4. Enter YouTube channel IDs to analyze
5. Explore the visualizations and metrics

