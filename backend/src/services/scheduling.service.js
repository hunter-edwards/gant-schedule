/**
 * Scheduling Service
 * Business logic for scheduling operations, conflict detection, and optimization
 */
class SchedulingService {
  constructor() {
    // Machine configurations with capacity limits
    this.machines = [
      { id: 'BARBERAN', name: 'Barberan Printer', capacity_hours: 20, color: '#FF6B6B' },
      { id: 'DURST', name: 'Durst Printer', capacity_hours: 20, color: '#4ECDC4' },
      { id: 'SDC', name: 'SDC CAD Cutter', capacity_hours: 22, color: '#45B7D1' },
      { id: 'TAV', name: 'TAV CAD Cutter', capacity_hours: 22, color: '#96CEB4' },
      { id: 'ROTARY_DIE', name: 'Rotary Die Cutter', capacity_hours: 16, color: '#FFEAA7' },
      { id: 'GLUER', name: 'Gluer/Tape', capacity_hours: 18, color: '#DFE6E9' },
      { id: 'PACKOUT', name: 'Packout/Fulfillment', capacity_hours: 16, color: '#A29BFE' }
    ];
  }

  /**
   * Get machine by ID
   */
  getMachine(machineId) {
    return this.machines.find(m => m.id === machineId);
  }

  /**
   * Get all machines
   */
  getAllMachines() {
    return this.machines;
  }

  /**
   * Check for scheduling conflicts
   */
  detectConflicts(runs, newRun) {
    const conflicts = [];
    const newStart = new Date(newRun.startDate);
    const newEnd = new Date(newRun.endDate);

    runs.forEach(existingRun => {
      // Skip if different machine
      if (existingRun.machineCenter !== newRun.machineCenter) return;

      // Skip if same run (updating existing)
      if (existingRun.id === newRun.id) return;

      const existingStart = new Date(existingRun.startDate);
      const existingEnd = new Date(existingRun.endDate);

      // Check for time overlap
      if (newStart < existingEnd && newEnd > existingStart) {
        conflicts.push({
          conflictWith: existingRun.id,
          jobNumber: existingRun.jobNumber,
          reason: 'Time overlap on same machine'
        });
      }
    });

    return conflicts;
  }

  /**
   * Calculate machine capacity utilization for a given date
   */
  calculateCapacity(runs, machineId, date) {
    const machine = this.getMachine(machineId);
    if (!machine) return { used: 0, available: 0, percentage: 0 };

    const targetDate = new Date(date);
    targetDate.setHours(0, 0, 0, 0);

    const nextDay = new Date(targetDate);
    nextDay.setDate(nextDay.getDate() + 1);

    // Sum up all run times for this machine on this date
    let totalHours = 0;
    runs.forEach(run => {
      if (run.machineCenter !== machineId) return;

      const runStart = new Date(run.startDate);
      const runEnd = new Date(run.endDate);

      // Check if run falls on this date
      if (runStart < nextDay && runEnd > targetDate) {
        const duration = run.setupTime + run.runTime;
        totalHours += duration;
      }
    });

    return {
      used: totalHours,
      available: machine.capacity_hours,
      percentage: (totalHours / machine.capacity_hours) * 100,
      overCapacity: totalHours > machine.capacity_hours
    };
  }

  /**
   * Group runs by material type for optimization
   */
  groupByMaterial(runs) {
    const grouped = {};

    runs.forEach(run => {
      const material = run.materialType || 'Unknown';
      if (!grouped[material]) {
        grouped[material] = [];
      }
      grouped[material].push(run);
    });

    return grouped;
  }

  /**
   * Calculate setup time based on material changeover
   */
  calculateSetupTime(previousMaterial, newMaterial, basepTime) {
    if (!previousMaterial || previousMaterial === newMaterial) {
      return baseSetupTime; // No changeover
    }

    // Add changeover time for different materials
    const changoverTime = 0.5; // 30 minutes additional
    return baseSetupTime + changoverTime;
  }

  /**
   * Suggest optimal scheduling order based on material grouping
   */
  suggestOptimalOrder(runs) {
    const grouped = this.groupByMaterial(runs);
    const suggestions = [];

    // Sort by material to minimize changeovers
    Object.keys(grouped).forEach(material => {
      const materialRuns = grouped[material];

      // Within same material, sort by priority and due date
      materialRuns.sort((a, b) => {
        // Priority first
        const priorityOrder = { 'High': 0, 'Normal': 1, 'Low': 2 };
        const aPriority = priorityOrder[a.priority] ?? 1;
        const bPriority = priorityOrder[b.priority] ?? 1;

        if (aPriority !== bPriority) {
          return aPriority - bPriority;
        }

        // Then by due date
        const aDate = new Date(a.dueDate);
        const bDate = new Date(b.dueDate);
        return aDate - bDate;
      });

      suggestions.push({
        material,
        runs: materialRuns,
        count: materialRuns.length
      });
    });

    return suggestions;
  }

  /**
   * Validate a scheduling change
   */
  validateSchedule(runs, newRun) {
    const errors = [];
    const warnings = [];

    // Check for conflicts
    const conflicts = this.detectConflicts(runs, newRun);
    if (conflicts.length > 0) {
      errors.push({
        type: 'CONFLICT',
        message: 'Run overlaps with existing schedule',
        conflicts
      });
    }

    // Check capacity
    const capacity = this.calculateCapacity(runs, newRun.machineCenter, newRun.startDate);
    if (capacity.overCapacity) {
      warnings.push({
        type: 'OVER_CAPACITY',
        message: `Machine at ${capacity.percentage.toFixed(0)}% capacity`,
        capacity
      });
    }

    // Check if past due date
    if (newRun.dueDate) {
      const dueDate = new Date(newRun.dueDate);
      const scheduleDate = new Date(newRun.startDate);

      if (scheduleDate > dueDate) {
        warnings.push({
          type: 'PAST_DUE',
          message: 'Scheduled after due date',
          dueDate: newRun.dueDate,
          scheduledDate: newRun.startDate
        });
      }
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings
    };
  }

  /**
   * Get unscheduled runs (runs without production date)
   */
  getUnscheduledRuns(allRuns) {
    return allRuns.filter(run => !run.productionDate || run.productionDate === '');
  }

  /**
   * Get scheduled runs (runs with production date)
   */
  getScheduledRuns(allRuns) {
    return allRuns.filter(run => run.productionDate && run.productionDate !== '');
  }

  /**
   * Calculate estimated end time based on start time and duration
   */
  calculateEndTime(startTime, setupHours, runHours) {
    const start = new Date(startTime);
    const totalHours = setupHours + runHours;
    const end = new Date(start.getTime() + totalHours * 60 * 60 * 1000);
    return end;
  }

  /**
   * Generate daily schedule summary
   */
  generateDailySummary(runs, date) {
    const summary = {
      date,
      byMachine: {}
    };

    this.machines.forEach(machine => {
      const machineRuns = runs.filter(run => {
        if (run.machineCenter !== machine.id) return false;

        const runDate = new Date(run.productionDate);
        const targetDate = new Date(date);

        return (
          runDate.getFullYear() === targetDate.getFullYear() &&
          runDate.getMonth() === targetDate.getMonth() &&
          runDate.getDate() === targetDate.getDate()
        );
      });

      const capacity = this.calculateCapacity(runs, machine.id, date);

      summary.byMachine[machine.id] = {
        machineName: machine.name,
        runs: machineRuns.length,
        capacity,
        jobs: machineRuns.map(run => ({
          jobNumber: run.jobNumber,
          status: run.status,
          duration: run.setupTime + run.runTime
        }))
      };
    });

    return summary;
  }

  /**
   * Get runs for a specific machine
   */
  getRunsForMachine(runs, machineId) {
    return runs.filter(run => run.machineCenter === machineId);
  }

  /**
   * Sort runs by priority and due date
   */
  sortByPriority(runs) {
    return runs.sort((a, b) => {
      // Priority order
      const priorityOrder = { 'High': 0, 'Normal': 1, 'Low': 2 };
      const aPriority = priorityOrder[a.priority] ?? 1;
      const bPriority = priorityOrder[b.priority] ?? 1;

      if (aPriority !== bPriority) {
        return aPriority - bPriority;
      }

      // Then by due date
      const aDate = new Date(a.dueDate || '2099-12-31');
      const bDate = new Date(b.dueDate || '2099-12-31');
      return aDate - bDate;
    });
  }
}

module.exports = new SchedulingService();
