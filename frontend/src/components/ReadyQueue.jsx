import React from 'react';
import { format } from 'date-fns';

/**
 * Ready Queue Component
 * Displays unscheduled runs that are ready to be scheduled
 */
const ReadyQueue = ({ runs = [], onRunClick }) => {
  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h3 style={styles.title}>Ready to Schedule</h3>
        <span style={styles.badge}>{runs.length}</span>
      </div>

      <div style={styles.runList}>
        {runs.length === 0 ? (
          <div style={styles.emptyState}>
            <p>No unscheduled runs</p>
            <small>All runs are scheduled!</small>
          </div>
        ) : (
          runs.map((run) => (
            <div
              key={run.id}
              style={styles.runCard}
              onClick={() => onRunClick && onRunClick(run)}
              draggable
            >
              <div style={styles.runHeader}>
                <strong style={styles.jobNumber}>{run.jobNumber}</strong>
                {run.priority === 'High' && (
                  <span style={styles.priorityBadge}>High Priority</span>
                )}
              </div>

              <div style={styles.runDetails}>
                <div style={styles.detailRow}>
                  <span style={styles.label}>Customer:</span>
                  <span style={styles.value}>{run.customerName}</span>
                </div>

                <div style={styles.detailRow}>
                  <span style={styles.label}>Part:</span>
                  <span style={styles.value}>{run.partDescription}</span>
                </div>

                <div style={styles.detailRow}>
                  <span style={styles.label}>Material:</span>
                  <span style={styles.value}>{run.materialType}</span>
                </div>

                <div style={styles.detailRow}>
                  <span style={styles.label}>Machine:</span>
                  <span style={styles.machineValue}>{run.machineCenter}</span>
                </div>

                <div style={styles.detailRow}>
                  <span style={styles.label}>Duration:</span>
                  <span style={styles.value}>
                    {(run.setupTime + run.runTime).toFixed(1)}h
                  </span>
                </div>

                {run.dueDate && (
                  <div style={styles.detailRow}>
                    <span style={styles.label}>Due:</span>
                    <span style={styles.dueDateValue}>
                      {format(new Date(run.dueDate), 'MMM dd, yyyy')}
                    </span>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

const styles = {
  container: {
    width: '300px',
    height: '100vh',
    backgroundColor: '#f5f5f5',
    borderRight: '1px solid #ddd',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden'
  },
  header: {
    padding: '20px',
    backgroundColor: '#fff',
    borderBottom: '2px solid #e0e0e0',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  title: {
    margin: 0,
    fontSize: '18px',
    fontWeight: '600',
    color: '#333'
  },
  badge: {
    backgroundColor: '#2196F3',
    color: '#fff',
    padding: '4px 12px',
    borderRadius: '12px',
    fontSize: '14px',
    fontWeight: '600'
  },
  runList: {
    flex: 1,
    overflowY: 'auto',
    padding: '10px'
  },
  emptyState: {
    textAlign: 'center',
    padding: '40px 20px',
    color: '#999'
  },
  runCard: {
    backgroundColor: '#fff',
    borderRadius: '8px',
    padding: '15px',
    marginBottom: '10px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    cursor: 'pointer',
    transition: 'all 0.2s',
    ':hover': {
      boxShadow: '0 4px 8px rgba(0,0,0,0.15)',
      transform: 'translateY(-2px)'
    }
  },
  runHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '12px'
  },
  jobNumber: {
    fontSize: '16px',
    color: '#2196F3',
    fontWeight: '600'
  },
  priorityBadge: {
    backgroundColor: '#FF5722',
    color: '#fff',
    padding: '2px 8px',
    borderRadius: '4px',
    fontSize: '11px',
    fontWeight: '600'
  },
  runDetails: {
    fontSize: '13px'
  },
  detailRow: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '6px'
  },
  label: {
    color: '#666',
    fontWeight: '500'
  },
  value: {
    color: '#333',
    textAlign: 'right',
    maxWidth: '60%',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap'
  },
  machineValue: {
    color: '#2196F3',
    fontWeight: '600',
    textAlign: 'right'
  },
  dueDateValue: {
    color: '#FF9800',
    fontWeight: '600',
    textAlign: 'right'
  }
};

export default ReadyQueue;
