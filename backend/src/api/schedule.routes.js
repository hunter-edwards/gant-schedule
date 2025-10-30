const express = require('express');
const router = express.Router();
const knackService = require('../integrations/knack.service');
const schedulingService = require('../services/scheduling.service');

/**
 * GET /api/schedule/runs
 * Get all scheduled and unscheduled runs
 */
router.get('/runs', async (req, res) => {
  try {
    const machineId = req.query.machine;

    // This will be populated by the sync engine
    const runs = global.cachedRuns || [];

    if (machineId) {
      const filteredRuns = schedulingService.getRunsForMachine(runs, machineId);
      return res.json(filteredRuns);
    }

    res.json(runs);
  } catch (error) {
    console.error('Error fetching runs:', error);
    res.status(500).json({ error: 'Failed to fetch runs' });
  }
});

/**
 * GET /api/schedule/unscheduled
 * Get runs that haven't been scheduled (no production date)
 */
router.get('/unscheduled', async (req, res) => {
  try {
    const allRuns = global.cachedRuns || [];
    const unscheduled = schedulingService.getUnscheduledRuns(allRuns);
    const sorted = schedulingService.sortByPriority(unscheduled);

    res.json(sorted);
  } catch (error) {
    console.error('Error fetching unscheduled runs:', error);
    res.status(500).json({ error: 'Failed to fetch unscheduled runs' });
  }
});

/**
 * GET /api/schedule/machines
 * Get all machine configurations
 */
router.get('/machines', (req, res) => {
  try {
    const machines = schedulingService.getAllMachines();
    res.json(machines);
  } catch (error) {
    console.error('Error fetching machines:', error);
    res.status(500).json({ error: 'Failed to fetch machines' });
  }
});

/**
 * GET /api/schedule/capacity/:machineId/:date
 * Get capacity utilization for a machine on a specific date
 */
router.get('/capacity/:machineId/:date', (req, res) => {
  try {
    const { machineId, date } = req.params;
    const allRuns = global.cachedRuns || [];

    const capacity = schedulingService.calculateCapacity(allRuns, machineId, date);
    res.json(capacity);
  } catch (error) {
    console.error('Error calculating capacity:', error);
    res.status(500).json({ error: 'Failed to calculate capacity' });
  }
});

/**
 * POST /api/schedule/validate
 * Validate a scheduling change before applying
 */
router.post('/validate', (req, res) => {
  try {
    const newRun = req.body;
    const allRuns = global.cachedRuns || [];

    const validation = schedulingService.validateSchedule(allRuns, newRun);
    res.json(validation);
  } catch (error) {
    console.error('Error validating schedule:', error);
    res.status(500).json({ error: 'Failed to validate schedule' });
  }
});

/**
 * PUT /api/schedule/run/:runId
 * Update a run's production date and schedule
 */
router.put('/run/:runId', async (req, res) => {
  try {
    const { runId } = req.params;
    const { productionDate, startTime, endTime } = req.body;

    // Update in Knack
    await knackService.updateRunProductionDate(runId, productionDate);

    // Update local cache
    const allRuns = global.cachedRuns || [];
    const runIndex = allRuns.findIndex(r => r.runId === runId);

    if (runIndex !== -1) {
      allRuns[runIndex].productionDate = productionDate;
      allRuns[runIndex].startDate = startTime;
      allRuns[runIndex].endDate = endTime;
    }

    res.json({ success: true, message: 'Run updated successfully' });
  } catch (error) {
    console.error('Error updating run:', error);
    res.status(500).json({ error: 'Failed to update run' });
  }
});

/**
 * PUT /api/schedule/run/:runId/status
 * Update a run's status
 */
router.put('/run/:runId/status', async (req, res) => {
  try {
    const { runId } = req.params;
    const { status } = req.body;

    // Update in Knack
    await knackService.updateRunStatus(runId, status);

    // Update local cache
    const allRuns = global.cachedRuns || [];
    const runIndex = allRuns.findIndex(r => r.runId === runId);

    if (runIndex !== -1) {
      allRuns[runIndex].status = status;
    }

    res.json({ success: true, message: 'Status updated successfully' });
  } catch (error) {
    console.error('Error updating status:', error);
    res.status(500).json({ error: 'Failed to update status' });
  }
});

/**
 * GET /api/schedule/optimize
 * Get suggested optimal scheduling order
 */
router.get('/optimize', (req, res) => {
  try {
    const allRuns = global.cachedRuns || [];
    const unscheduled = schedulingService.getUnscheduledRuns(allRuns);
    const suggestions = schedulingService.suggestOptimalOrder(unscheduled);

    res.json(suggestions);
  } catch (error) {
    console.error('Error generating optimization:', error);
    res.status(500).json({ error: 'Failed to generate optimization' });
  }
});

/**
 * GET /api/schedule/daily-summary/:date
 * Get daily schedule summary for all machines
 */
router.get('/daily-summary/:date', (req, res) => {
  try {
    const { date } = req.params;
    const allRuns = global.cachedRuns || [];

    const summary = schedulingService.generateDailySummary(allRuns, date);
    res.json(summary);
  } catch (error) {
    console.error('Error generating daily summary:', error);
    res.status(500).json({ error: 'Failed to generate daily summary' });
  }
});

/**
 * POST /api/schedule/refresh
 * Manually trigger a refresh from Knack
 */
router.post('/refresh', async (req, res) => {
  try {
    console.log('Manual refresh triggered');

    // Fetch latest data from Knack
    const jobs = await knackService.fetchScheduleData();
    const runs = knackService.formatRunsForScheduler(jobs);

    // Update cache
    global.cachedRuns = runs;
    global.lastSync = new Date();

    res.json({
      success: true,
      message: 'Data refreshed successfully',
      runCount: runs.length,
      lastSync: global.lastSync
    });
  } catch (error) {
    console.error('Error refreshing data:', error);
    res.status(500).json({ error: 'Failed to refresh data' });
  }
});

module.exports = router;
