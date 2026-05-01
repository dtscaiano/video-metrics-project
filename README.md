# YouTube Metrics Visualizer

A powerful Angular application for visualizing and comparing YouTube channel metrics. Analyze up to 10 YouTube channels simultaneously with beautiful charts, statistics, and insights.

## Features

✨ **Key Capabilities:**
- 📊 Visualize metrics from up to 10 YouTube channels simultaneously
- 📈 Interactive charts comparing channel views, subscribers, and video counts
- 🎬 Discover most viewed, recent, longest, and shortest videos
- 📉 Average views analysis across channels
- 💾 Real-time data aggregation and comparison
- 🎨 Beautiful, responsive dashboard design
- 📱 Mobile-friendly interface

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm package manager
- Angular CLI (installed via npm)

### Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up your YouTube API Key:**
   - Visit [Google Cloud Console](https://console.developers.google.com/)
   - Create a new project
   - Enable YouTube Data API v3
   - Create an API key from credentials
   - **Copy your API key** (keep it safe!)

3. **Configure environment variables:**
   - Open `src/environments/environment.ts` (for development)
   - Replace `'YOUR_YOUTUBE_API_KEY_HERE'` with your actual API key
   - For production, update `src/environments/environment.prod.ts`

   ```typescript
   export const environment = {
     production: false,
     youtubeApiKey: 'YOUR_ACTUAL_API_KEY_HERE'
   };
   ```

   ⚠️ **Important:** Never commit your API key to version control!

### Running the Application

**Development server:**
```bash
ng serve
```
Navigate to `http://localhost:4200/` in your browser.

**Production build:**
```bash
ng build --configuration production
```
The compiled output will be in the `dist/` directory.

## Usage

1. **Start the application** and you'll see the input form
2. **Enter your YouTube API key** when prompted
3. **Input up to 10 YouTube channel IDs:**
   - Find channel IDs by going to a channel's "About" page
   - Click the share icon and copy the URL
   - The channel ID is after "/channel/"
   - Format: `UCddiUEpYJcSeBZX1IqULwQ`
4. **Click "Analyze Channels"** to fetch and visualize metrics

## Key Metrics Displayed

### Summary Cards
- **Total Videos**: Combined video count across all channels
- **Combined Views**: Total views across all channels
- **Avg Views/Video**: Average views per video
- **Total Subscribers**: Combined subscriber count

### Charts & Visualizations
- **Channel Views Comparison**: Bar chart comparing total views
- **Channel Subscribers**: Subscriber count comparison
- **Video Count Distribution**: Doughnut chart of video counts
- **Average Views per Channel**: Average views comparison

### Video Lists
- **Most Viewed Videos**: Top 5 videos by view count
- **Most Recent Videos**: 5 newest videos
- **Longest Videos**: Videos with longest duration
- **Shortest Videos**: Videos with shortest duration

### Channel Details
- Channel thumbnail and title
- Total channel statistics
- View count, subscriber count, and video count

## Project Structure

```
src/
├── app/
│   ├── components/
│   │   ├── channel-input/              # Input form component
│   │   └── metrics-dashboard/          # Main dashboard component
│   ├── services/
│   │   └── youtube.service.ts          # YouTube API integration
│   ├── app.ts                          # Main component
│   ├── app.config.ts                   # Application configuration
│   └── app.routes.ts                   # Routing configuration
├── styles.scss                         # Global styles
└── main.ts                             # Application entry point
```

## Technologies Used

- **Angular 19**: Modern web framework
- **TypeScript**: Type-safe development
- **Chart.js + ng2-charts**: Data visualization
- **RxJS**: Reactive programming
- **SCSS**: Styling
- **YouTube Data API v3**: Data source

## API Configuration

The application uses the YouTube Data API v3. Important notes:

- **API Key Required**: You must configure your YouTube API key in the environment files
- **Environment Variables**: API keys are stored in `src/environments/` files (not committed to git)
- **Quota**: Each API request counts against your quota (see Google Cloud Console)
- **Limits**:
  - 10 channels maximum per analysis
  - First 50 videos per channel fetched
  - Pagination not implemented in current version

### Environment Setup

**Development** (`src/environments/environment.ts`):
```typescript
export const environment = {
  production: false,
  youtubeApiKey: 'YOUR_DEV_API_KEY_HERE'
};
```

**Production** (`src/environments/environment.prod.ts`):
```typescript
export const environment = {
  production: true,
  youtubeApiKey: 'YOUR_PROD_API_KEY_HERE'
};
```

**Security Note**: These files are excluded from version control via `.gitignore`

## Error Handling

The application includes comprehensive error handling:
- Invalid channel IDs
- API quota exceeded
- Network connectivity issues
- Missing or invalid API keys

## Future Enhancements

Potential features for future versions:
- [ ] Video pagination for more videos per channel
- [ ] Advanced filtering and sorting options
- [ ] Data export to CSV/PDF
- [ ] Historical trend analysis
- [ ] Channel comparison reports
- [ ] Engagement rate calculations
- [ ] Custom date range filters
- [ ] User authentication for saved preferences

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Build Commands

```bash
# Development
npm start              # Start dev server
ng serve             # Alternative dev server

# Production
npm run build        # Production build
ng build            # Alternative

# Testing
npm test            # Run tests
ng test             # Alternative
```

## Performance Tips

1. **API Key Quota**: Keep track of your API usage in Google Cloud Console
2. **Channel Selection**: Analyzing 10 channels may take longer than 2-3 channels
3. **Network**: Ensure stable internet connection for API calls
4. **Browser**: Use modern browsers for best performance

## Troubleshooting

**"No videos found" error:**
- Check that channel IDs are correct (format: UC...)
- Ensure channels have public videos
- Verify API key is correctly set in `src/environments/environment.ts`
- Check Google Cloud Console to ensure YouTube Data API v3 is enabled

**"API quota exceeded":**
- Check your quota in Google Cloud Console
- Wait for quota to reset (usually daily)
- Consider optimizing API calls

**Charts not displaying:**
- Clear browser cache
- Check browser console for errors
- Ensure JavaScript is enabled

**API key not working:**
- Verify the key is correctly pasted in the environment file
- Check that there are no extra spaces or characters
- Ensure the API key has YouTube Data API v3 enabled in Google Cloud Console

## License

This project is open source and available under the MIT License.

## Contributing

Contributions are welcome! Please feel free to submit pull requests or open issues for bugs and feature requests.

## Support

For issues or questions:
1. Check the troubleshooting section
2. Review YouTube API documentation
3. Check GitHub issues for similar problems
4. Open a new GitHub issue with details

---

**Built with ❤️ using Angular**
