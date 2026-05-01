import express from 'express';
import cors from 'cors';
import { config } from './config.js';
import { migrate } from './db/migrate.js';
import { errorHandler, notFoundHandler } from './middleware/error-handler.js';
import { startRefreshScheduler } from './scheduler/refresh-jobs.js';
import healthRouter from './routes/health.js';
import metricsRouter from './routes/metrics.js';
import refreshRouter from './routes/refresh.js';

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Request logging
app.use((req, _res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.path}`);
  next();
});

// Routes
app.use('/api', healthRouter);
app.use('/api', metricsRouter);
app.use('/api', refreshRouter);

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

// Startup
function start(): void {
  // Run database migrations
  migrate();

  // Start background refresh scheduler
  startRefreshScheduler();

  app.listen(config.port, () => {
    console.log(`\n🚀 video-metrics-api running on http://localhost:${config.port}`);
    console.log(`   Health check: http://localhost:${config.port}/api/health`);
    console.log(`   Quota limit: ${config.quotaLimit.toLocaleString()} units/day\n`);
  });
}

start();

export default app;