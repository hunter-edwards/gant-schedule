import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import api from '../services/api';

/**
 * Operator View
 * Machine-specific view for operators to see their schedule and update status
 */
const OperatorView = ({ machineId }) => {
  const [runs, setRuns] = useState([]);
  const [machine, setMachine] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));

  useEffect(() => {
    if (machineId) {
      fetchData();

      // Poll for updates every 30 seconds
      const interval = setInterval(fetchData, 30000);
      return () => clearInterval(interval);
    }
  }, [machineId, selectedDate]);

  const fetchData = async () => {
    try {
      const [runsData, machinesData] = await Promise.all([
        api.getRuns(machineId),
        api.getMachines()
      ]);

      // Filter runs for selected date
      const filteredRuns = runsData.filter(run => {
        if (!run.productionDate) return false;
        const runDate = format(new Date(run.productionDate), 'yyyy-MM-dd');
        return runDate === selectedDate;
      });

      setRuns(filteredRuns);
      setMachine(machinesData.find(m => m.id === machineId));
      setLoading(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      setLoading(false);
    }
  };

  const handleStatusChange = async (runId, newStatus) => {
    try {
      await api.updateRunStatus(runId, newStatus);
      fetchData(); // Refresh data
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Failed to update status. Please try again.');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Completed':
        return '#4CAF50';
      case 'In Progress':
        return '#2196F3';
      case 'Not Started':
        return '#9E9E9E';
      default:
        return '#757575';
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

  if (!machine) {
    return (
      <div style={styles.errorContainer}>
        <h2>Machine not found</h2>
        <p>Invalid machine ID: {machineId}</p>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={{ ...styles.header, backgroundColor: machine.color || '#2196F3' }}>
        <div>
          <h1 style={styles.title}>{machine.name}</h1>
          <p style={styles.subtitle}>Operator View</p>
        </div>
        <div style={styles.headerRight}>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            style={styles.datePicker}
          />
        </div>
      </div>

      {/* Schedule List */}
      <div style={styles.content}>
        <div style={styles.statsBar}>
          <div style={styles.statItem}>
            <span style={styles.statLabel}>Total Runs:</span>
            <span style={styles.statValue}>{runs.length}</span>
          </div>
          <div style={styles.statItem}>
            <span style={styles.statLabel}>Completed:</span>
            <span style={styles.statValue}>
              {runs.filter(r => r.status === 'Completed').length}
            </span>
          </div>
          <div style={styles.statItem}>
            <span style={styles.statLabel}>In Progress:</span>
            <span style={styles.statValue}>
              {runs.filter(r => r.status === 'In Progress').length}
            </span>
          </div>
        </div>

        {runs.length === 0 ? (
          <div style={styles.emptyState}>
            <h3>No runs scheduled for this date</h3>
            <p>Check with your scheduler for upcoming work.</p>
          </div>
        ) : (
          <div style={styles.runsList}>
            {runs.map((run, index) => (
              <div key={run.id} style={styles.runCard}>
                <div style={styles.runCardHeader}>
                  <div>
                    <span style={styles.runNumber}>Run #{index + 1}</span>
                    <h3 style={styles.jobNumber}>{run.jobNumber}</h3>
                  </div>
                  <div
                    style={{
                      ...styles.statusBadge,
                      backgroundColor: getStatusColor(run.status)
                    }}
                  >
                    {run.status}
                  </div>
                </div>

                <div style={styles.runDetails}>
                  <div style={styles.detailRow}>
                    <span style={styles.detailLabel}>Customer:</span>
                    <span style={styles.detailValue}>{run.customerName}</span>
                  </div>

                  <div style={styles.detailRow}>
                    <span style={styles.detailLabel}>Part:</span>
                    <span style={styles.detailValue}>{run.partDescription}</span>
                  </div>

                  <div style={styles.detailRow}>
                    <span style={styles.detailLabel}>Material:</span>
                    <span style={styles.detailValue}>{run.materialType}</span>
                  </div>

                  <div style={styles.detailRow}>
                    <span style={styles.detailLabel}>Sheet Count:</span>
                    <span style={styles.detailValue}>{run.sheetCount}</span>
                  </div>

                  <div style={styles.detailRow}>
                    <span style={styles.detailLabel}>Setup Time:</span>
                    <span style={styles.detailValue}>{run.setupTime}h</span>
                  </div>

                  <div style={styles.detailRow}>
                    <span style={styles.detailLabel}>Run Time:</span>
                    <span style={styles.detailValue}>{run.runTime}h</span>
                  </div>

                  {run.dueDate && (
                    <div style={styles.detailRow}>
                      <span style={styles.detailLabel}>Due Date:</span>
                      <span style={styles.dueDateValue}>
                        {format(new Date(run.dueDate), 'MMM dd, yyyy')}
                      </span>
                    </div>
                  )}
                </div>

                <div style={styles.actions}>
                  <button
                    style={styles.button}
                    onClick={() => handleStatusChange(run.runId, 'In Progress')}
                    disabled={run.status === 'In Progress'}
                  >
                    Start
                  </button>
                  <button
                    style={styles.button}
                    onClick={() => handleStatusChange(run.runId, 'Completed')}
                    disabled={run.status === 'Completed'}
                  >
                    Complete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  container: {
    height: '100vh',
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: '#f5f5f5'
  },
  header: {
    color: '#fff',
    padding: '20px 30px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
  },
  title: {
    margin: 0,
    fontSize: '28px',
    fontWeight: '600'
  },
  subtitle: {
    margin: '5px 0 0 0',
    opacity: 0.9,
    fontSize: '14px'
  },
  headerRight: {
    display: 'flex',
    gap: '10px'
  },
  datePicker: {
    padding: '10px',
    fontSize: '16px',
    borderRadius: '5px',
    border: 'none'
  },
  content: {
    flex: 1,
    overflow: 'auto',
    padding: '20px'
  },
  statsBar: {
    display: 'flex',
    gap: '20px',
    marginBottom: '20px',
    padding: '20px',
    backgroundColor: '#fff',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
  },
  statItem: {
    flex: 1,
    textAlign: 'center'
  },
  statLabel: {
    display: 'block',
    fontSize: '14px',
    color: '#666',
    marginBottom: '5px'
  },
  statValue: {
    display: 'block',
    fontSize: '28px',
    fontWeight: '600',
    color: '#2196F3'
  },
  runsList: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))',
    gap: '20px'
  },
  runCard: {
    backgroundColor: '#fff',
    borderRadius: '8px',
    padding: '20px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
  },
  runCardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '15px',
    paddingBottom: '15px',
    borderBottom: '2px solid #f0f0f0'
  },
  runNumber: {
    fontSize: '12px',
    color: '#999',
    textTransform: 'uppercase',
    letterSpacing: '1px'
  },
  jobNumber: {
    margin: '5px 0 0 0',
    fontSize: '20px',
    color: '#2196F3',
    fontWeight: '600'
  },
  statusBadge: {
    padding: '6px 12px',
    borderRadius: '20px',
    color: '#fff',
    fontSize: '12px',
    fontWeight: '600'
  },
  runDetails: {
    marginBottom: '15px'
  },
  detailRow: {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '8px 0',
    borderBottom: '1px solid #f5f5f5'
  },
  detailLabel: {
    color: '#666',
    fontWeight: '500'
  },
  detailValue: {
    color: '#333',
    fontWeight: '600'
  },
  dueDateValue: {
    color: '#FF9800',
    fontWeight: '600'
  },
  actions: {
    display: 'flex',
    gap: '10px',
    marginTop: '15px'
  },
  button: {
    flex: 1,
    padding: '12px',
    backgroundColor: '#2196F3',
    color: '#fff',
    border: 'none',
    borderRadius: '5px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s'
  },
  emptyState: {
    textAlign: 'center',
    padding: '60px 20px',
    backgroundColor: '#fff',
    borderRadius: '8px'
  },
  loadingContainer: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh',
    gap: '20px'
  },
  errorContainer: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh',
    gap: '10px'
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

export default OperatorView;
