import React, { useState, useEffect } from 'react';
import GanttChart from '../components/GanttChart';
import ReadyQueue from '../components/ReadyQueue';
import api from '../services/api';

/**
 * Admin View
 * Full scheduling interface for all machines
 */
const AdminView = () => {
  const [scheduledRuns, setScheduledRuns] = useState([]);
  const [unscheduledRuns, setUnscheduledRuns] = useState([]);
  const [machines, setMachines] = useState([]);
  const [syncStatus, setSyncStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch initial data
  useEffect(() => {
    fetchData();
    fetchSyncStatus();

    // Poll for updates every 30 seconds
    const interval = setInterval(() => {
      fetchData();
      fetchSyncStatus();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      const [runs, unscheduled, machinesData] = await Promise.all([
        api.getRuns(),
        api.getUnscheduledRuns(),
        api.getMachines()
      ]);

      setScheduledRuns(formatRunsForGantt(runs.filter(r => r.productionDate)));
      setUnscheduledRuns(unscheduled);
      setMachines(machinesData);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      setLoading(false);
    }
  };

  const fetchSyncStatus = async () => {
    try {
      const status = await api.getSyncStatus();
      setSyncStatus(status);
    } catch (error) {
      console.error('Error fetching sync status:', error);
    }
  };

  const formatRunsForGantt = (runs) => {
    return runs.map(run => ({
      id: run.id,
      text: `${run.jobNumber} - ${run.partDescription}`,
      jobNumber: run.jobNumber,
      partDescription: run.partDescription,
      machineCenter: run.machineCenter,
      start_date: run.productionDate || new Date(),
      duration: (run.setupTime + run.runTime) / 24, // Convert hours to days
      progress: run.status === 'Completed' ? 1 : run.status === 'In Progress' ? 0.5 : 0,
      status: run.status
    }));
  };

  const handleTaskUpdate = async (task) => {
    try {
      const runId = task.id.split('_')[0];
      await api.updateRun(runId, {
        productionDate: task.start_date,
        startTime: task.start_date,
        endTime: task.end_date
      });

      // Refresh data
      fetchData();
    } catch (error) {
      console.error('Error updating task:', error);
      alert('Failed to update schedule. Please try again.');
    }
  };

  const handleRunClick = (run) => {
    console.log('Run clicked:', run);
    // Could open a modal or show details
  };

  const handleRefresh = async () => {
    try {
      setLoading(true);
      await api.refreshData();
      await fetchData();
      alert('Data refreshed successfully!');
    } catch (error) {
      console.error('Error refreshing data:', error);
      alert('Failed to refresh data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.spinner}></div>
        <p>Loading schedule...</p>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerLeft}>
          <h1 style={styles.title}>GANTT Scheduler - Admin View</h1>
          {syncStatus && (
            <span style={styles.syncStatus}>
              Last sync: {new Date(syncStatus.lastSync).toLocaleTimeString()}
              {' | '}
              {syncStatus.runCount} runs loaded
            </span>
          )}
        </div>
        <div style={styles.headerRight}>
          <button style={styles.refreshButton} onClick={handleRefresh}>
            🔄 Refresh
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div style={styles.mainContent}>
        {/* Ready Queue Sidebar */}
        <ReadyQueue runs={unscheduledRuns} onRunClick={handleRunClick} />

        {/* Gantt Chart */}
        <div style={styles.ganttContainer}>
          <GanttChart
            tasks={scheduledRuns}
            onTaskUpdate={handleTaskUpdate}
            machines={machines}
          />
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    height: '100vh',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden'
  },
  header: {
    backgroundColor: '#2196F3',
    color: '#fff',
    padding: '15px 30px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
  },
  headerLeft: {
    display: 'flex',
    flexDirection: 'column',
    gap: '5px'
  },
  headerRight: {
    display: 'flex',
    gap: '10px'
  },
  title: {
    margin: 0,
    fontSize: '24px',
    fontWeight: '600'
  },
  syncStatus: {
    fontSize: '13px',
    opacity: 0.9
  },
  refreshButton: {
    backgroundColor: '#fff',
    color: '#2196F3',
    border: 'none',
    padding: '10px 20px',
    borderRadius: '5px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '600',
    transition: 'all 0.2s'
  },
  mainContent: {
    flex: 1,
    display: 'flex',
    overflow: 'hidden'
  },
  ganttContainer: {
    flex: 1,
    overflow: 'hidden',
    backgroundColor: '#fff'
  },
  loadingContainer: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh',
    gap: '20px'
  },
  spinner: {
    width: '50px',
    height: '50px',
    border: '5px solid #f3f3f3',
    borderTop: '5px solid #2196F3',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite'
  }
};

export default AdminView;
