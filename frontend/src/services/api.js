import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

/**
 * API Client for GANTT Scheduler Backend
 */
class ApiService {
  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json'
      }
    });
  }

  /**
   * Get all runs (scheduled and unscheduled)
   */
  async getRuns(machineId = null) {
    try {
      const params = machineId ? { machine: machineId } : {};
      const response = await this.client.get('/schedule/runs', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching runs:', error);
      throw error;
    }
  }

  /**
   * Get unscheduled runs
   */
  async getUnscheduledRuns() {
    try {
      const response = await this.client.get('/schedule/unscheduled');
      return response.data;
    } catch (error) {
      console.error('Error fetching unscheduled runs:', error);
      throw error;
    }
  }

  /**
   * Get all machine configurations
   */
  async getMachines() {
    try {
      const response = await this.client.get('/schedule/machines');
      return response.data;
    } catch (error) {
      console.error('Error fetching machines:', error);
      throw error;
    }
  }

  /**
   * Get capacity for a machine on a specific date
   */
  async getCapacity(machineId, date) {
    try {
      const response = await this.client.get(`/schedule/capacity/${machineId}/${date}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching capacity:', error);
      throw error;
    }
  }

  /**
   * Validate a scheduling change
   */
  async validateSchedule(runData) {
    try {
      const response = await this.client.post('/schedule/validate', runData);
      return response.data;
    } catch (error) {
      console.error('Error validating schedule:', error);
      throw error;
    }
  }

  /**
   * Update a run's production date and schedule
   */
  async updateRun(runId, data) {
    try {
      const response = await this.client.put(`/schedule/run/${runId}`, data);
      return response.data;
    } catch (error) {
      console.error('Error updating run:', error);
      throw error;
    }
  }

  /**
   * Update a run's status
   */
  async updateRunStatus(runId, status) {
    try {
      const response = await this.client.put(`/schedule/run/${runId}/status`, { status });
      return response.data;
    } catch (error) {
      console.error('Error updating run status:', error);
      throw error;
    }
  }

  /**
   * Get optimization suggestions
   */
  async getOptimizationSuggestions() {
    try {
      const response = await this.client.get('/schedule/optimize');
      return response.data;
    } catch (error) {
      console.error('Error fetching optimization suggestions:', error);
      throw error;
    }
  }

  /**
   * Get daily summary
   */
  async getDailySummary(date) {
    try {
      const response = await this.client.get(`/schedule/daily-summary/${date}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching daily summary:', error);
      throw error;
    }
  }

  /**
   * Manually trigger a refresh from Knack
   */
  async refreshData() {
    try {
      const response = await this.client.post('/schedule/refresh');
      return response.data;
    } catch (error) {
      console.error('Error refreshing data:', error);
      throw error;
    }
  }

  /**
   * Get sync status
   */
  async getSyncStatus() {
    try {
      const response = await this.client.get('/sync/status');
      return response.data;
    } catch (error) {
      console.error('Error fetching sync status:', error);
      throw error;
    }
  }

  /**
   * Health check
   */
  async healthCheck() {
    try {
      const response = await this.client.get('/health');
      return response.data;
    } catch (error) {
      console.error('Error checking health:', error);
      throw error;
    }
  }
}

export default new ApiService();
