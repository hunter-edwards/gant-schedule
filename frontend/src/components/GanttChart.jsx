import React, { useEffect, useRef } from 'react';
import gantt from 'dhtmlx-gantt';
import 'dhtmlx-gantt/codebase/dhtmlxgantt.css';

/**
 * DHTMLX Gantt Chart Component
 * Displays interactive drag-and-drop schedule
 */
const GanttChart = ({ tasks, onTaskUpdate, machines = [] }) => {
  const ganttContainer = useRef(null);

  useEffect(() => {
    // Configure Gantt chart
    gantt.config.date_format = '%Y-%m-%d %H:%i';
    gantt.config.scale_unit = 'day';
    gantt.config.date_scale = '%d %M';
    gantt.config.step = 1;
    gantt.config.scale_height = 60;
    gantt.config.row_height = 40;
    gantt.config.drag_move = true;
    gantt.config.drag_resize = true;
    gantt.config.details_on_dblclick = true;
    gantt.config.show_task_cells = true;
    gantt.config.readonly = false;

    // Configure columns
    gantt.config.columns = [
      { name: 'text', label: 'Job', width: 200, tree: true },
      { name: 'machineCenter', label: 'Machine', width: 120, align: 'center' },
      { name: 'duration', label: 'Duration (hrs)', width: 80, align: 'center' },
      { name: 'status', label: 'Status', width: 100, align: 'center' }
    ];

    // Custom task template
    gantt.templates.task_text = (start, end, task) => {
      return `${task.jobNumber} - ${task.partDescription}`;
    };

    gantt.templates.task_class = (start, end, task) => {
      if (task.status === 'Completed') return 'gantt-completed';
      if (task.status === 'In Progress') return 'gantt-in-progress';
      return 'gantt-pending';
    };

    // Color tasks by machine
    gantt.templates.task_row_class = (start, end, task) => {
      const machine = machines.find(m => m.id === task.machineCenter);
      return machine ? `machine-${machine.id.toLowerCase()}` : '';
    };

    // Initialize gantt
    gantt.init(ganttContainer.current);

    // Load data
    gantt.clearAll();
    gantt.parse({ data: tasks || [] });

    // Event handlers
    const afterUpdateHandler = gantt.attachEvent('onAfterTaskUpdate', (id, task) => {
      if (onTaskUpdate) {
        onTaskUpdate(task);
      }
    });

    const afterDragHandler = gantt.attachEvent('onAfterTaskDrag', (id, mode) => {
      const task = gantt.getTask(id);
      if (onTaskUpdate) {
        onTaskUpdate(task);
      }
    });

    // Cleanup
    return () => {
      gantt.detachEvent(afterUpdateHandler);
      gantt.detachEvent(afterDragHandler);
      gantt.clearAll();
    };
  }, [tasks, machines, onTaskUpdate]);

  return (
    <div style={{ height: '100%', width: '100%' }}>
      <div ref={ganttContainer} style={{ width: '100%', height: '100%' }} />
      <style>{`
        .gantt-completed .gantt_task_progress {
          background-color: #4CAF50;
        }
        .gantt-in-progress .gantt_task_progress {
          background-color: #2196F3;
        }
        .gantt-pending .gantt_task_progress {
          background-color: #9E9E9E;
        }

        .machine-barberan .gantt_cell {
          background-color: #FFEBEE;
        }
        .machine-durst .gantt_cell {
          background-color: #E0F7FA;
        }
        .machine-sdc .gantt_cell {
          background-color: #E3F2FD;
        }
        .machine-tav .gantt_cell {
          background-color: #E8F5E9;
        }
        .machine-rotary_die .gantt_cell {
          background-color: #FFF9C4;
        }
        .machine-gluer .gantt_cell {
          background-color: #F5F5F5;
        }
        .machine-packout .gantt_cell {
          background-color: #EDE7F6;
        }
      `}</style>
    </div>
  );
};

export default GanttChart;
