require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cron = require('node-cron');
const knackService = require('./src/integrations/knack.service');
const scheduleRoutes = require('./src/api/schedule.routes');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || '*'
}));
app.use(express.json());

// Global cache for runs data
global.cachedRuns = [];
global.lastSync = null;

// API Routes
app.use('/api/schedule', scheduleRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    lastSync: global.lastSync,
    runCount: global.cachedRuns.length
  });
});

// Sync status endpoint
app.get('/api/sync/status', (req, res) => {
  res.json({
    lastSync: global.lastSync,
    status: global.lastSync ? 'success' : 'pending',
    runCount: global.cachedRuns.length,
    nextSync: calculateNextSync()
  });
});

/**
 * Background Sync Engine
 * Polls Knack every N seconds (configured in .env)
 */
async function syncWithKnack() {
  try {
    console.log(`[${new Date().toISOString()}] Starting sync with Knack...`);

    // Fetch all jobs with hierarchy
    const jobs = await knackService.fetchScheduleData();

    // Format for scheduler
    const runs = knackService.formatRunsForScheduler(jobs);

    // Update global cache
    global.cachedRuns = runs;
    global.lastSync = new Date();

    console.log(`[${new Date().toISOString()}] Sync completed: ${runs.length} runs cached`);
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Sync failed:`, error.message);
  }
}

/**
 * Calculate next sync time
 */
function calculateNextSync() {
  if (!global.lastSync) return 'Not yet synced';

  const syncInterval = parseInt(process.env.SYNC_INTERVAL_SECONDS || 30);
  const nextSync = new Date(global.lastSync.getTime() + syncInterval * 1000);

  return nextSync.toISOString();
}

/**
 * Start the sync engine
 */
function startSyncEngine() {
  const syncInterval = parseInt(process.env.SYNC_INTERVAL_SECONDS || 30);

  console.log(`Sync engine starting with ${syncInterval}s interval...`);

  // Initial sync
  syncWithKnack();

  // Schedule recurring sync
  const cronExpression = `*/${syncInterval} * * * * *`;

  cron.schedule(cronExpression, () => {
    syncWithKnack();
  });

  console.log(`Sync engine running. Next sync in ${syncInterval} seconds.`);
}

/**
 * Validate environment variables
 */
function validateEnvironment() {
  const required = ['KNACK_APP_ID', 'KNACK_API_KEY'];

  const missing = required.filter(key => !process.env[key]);

  if (missing.length > 0) {
    console.error('❌ Missing required environment variables:');
    missing.forEach(key => console.error(`   - ${key}`));
    console.error('\nPlease copy .env.example to .env and fill in your Knack credentials.');
    console.error('The server will start but sync will fail without credentials.\n');
  } else {
    console.log('✅ Environment variables configured');
  }
}

// Start server
app.listen(PORT, () => {
  console.log('\n===========================================');
  console.log('  GANTT Scheduler Backend API');
  console.log('===========================================\n');
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔄 Sync interval: ${process.env.SYNC_INTERVAL_SECONDS || 30}s`);
  console.log('\n===========================================\n');

  // Validate configuration
  validateEnvironment();

  // Start background sync engine
  startSyncEngine();

  console.log('API Endpoints:');
  console.log(`  GET  http://localhost:${PORT}/api/health`);
  console.log(`  GET  http://localhost:${PORT}/api/sync/status`);
  console.log(`  GET  http://localhost:${PORT}/api/schedule/runs`);
  console.log(`  GET  http://localhost:${PORT}/api/schedule/unscheduled`);
  console.log(`  GET  http://localhost:${PORT}/api/schedule/machines`);
  console.log(`  POST http://localhost:${PORT}/api/schedule/refresh`);
  console.log('\n===========================================\n');
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('\nSIGINT received, shutting down gracefully...');
  process.exit(0);
});
