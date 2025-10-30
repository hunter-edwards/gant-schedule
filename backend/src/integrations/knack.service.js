const axios = require('axios');

/**
 * Knack API Service
 * Handles all interactions with the Knack ERP system
 * Rate limit: 10 requests/second
 */
class KnackService {
  constructor() {
    this.baseURL = 'https://api.knack.com/v1';
    this.appId = process.env.KNACK_APP_ID;
    this.apiKey = process.env.KNACK_API_KEY;
    this.objectIds = {
      jobs: process.env.KNACK_OBJECT_JOBS || 'object_1',
      parts: process.env.KNACK_OBJECT_PARTS || 'object_2',
      runs: process.env.KNACK_OBJECT_RUNS || 'object_3',
      routings: process.env.KNACK_OBJECT_ROUTINGS || 'object_4'
    };

    // Rate limiting queue
    this.requestQueue = [];
    this.isProcessing = false;
    this.minRequestInterval = 100; // 10 requests/second max
  }

  /**
   * Get headers for Knack API requests
   */
  getHeaders() {
    return {
      'X-Knack-Application-Id': this.appId,
      'X-Knack-REST-API-Key': this.apiKey,
      'Content-Type': 'application/json'
    };
  }

  /**
   * Rate-limited request wrapper
   */
  async queueRequest(requestFn) {
    return new Promise((resolve, reject) => {
      this.requestQueue.push({ requestFn, resolve, reject });
      if (!this.isProcessing) {
        this.processQueue();
      }
    });
  }

  /**
   * Process request queue with rate limiting
   */
  async processQueue() {
    if (this.requestQueue.length === 0) {
      this.isProcessing = false;
      return;
    }

    this.isProcessing = true;
    const { requestFn, resolve, reject } = this.requestQueue.shift();

    try {
      const result = await requestFn();
      resolve(result);
    } catch (error) {
      reject(error);
    }

    setTimeout(() => this.processQueue(), this.minRequestInterval);
  }

  /**
   * Fetch all records from an object with pagination
   */
  async getAllRecords(objectId, filters = {}) {
    return this.queueRequest(async () => {
      try {
        let allRecords = [];
        let page = 1;
        let hasMore = true;

        while (hasMore) {
          const params = {
            page,
            rows_per_page: 1000,
            ...filters
          };

          const response = await axios.get(
            `${this.baseURL}/objects/${objectId}/records`,
            {
              headers: this.getHeaders(),
              params
            }
          );

          allRecords = allRecords.concat(response.data.records);

          const totalPages = response.data.total_pages || 1;
          hasMore = page < totalPages;
          page++;
        }

        return allRecords;
      } catch (error) {
        console.error(`Error fetching records from ${objectId}:`, error.message);
        throw error;
      }
    });
  }

  /**
   * Update a record in Knack
   */
  async updateRecord(objectId, recordId, data) {
    return this.queueRequest(async () => {
      try {
        const response = await axios.put(
          `${this.baseURL}/objects/${objectId}/records/${recordId}`,
          data,
          { headers: this.getHeaders() }
        );
        return response.data;
      } catch (error) {
        console.error(`Error updating record ${recordId}:`, error.message);
        throw error;
      }
    });
  }

  /**
   * Create a new record in Knack
   */
  async createRecord(objectId, data) {
    return this.queueRequest(async () => {
      try {
        const response = await axios.post(
          `${this.baseURL}/objects/${objectId}/records`,
          data,
          { headers: this.getHeaders() }
        );
        return response.data;
      } catch (error) {
        console.error(`Error creating record in ${objectId}:`, error.message);
        throw error;
      }
    });
  }

  /**
   * Fetch all jobs with their parts, runs, and routings
   */
  async fetchScheduleData() {
    try {
      console.log('Fetching schedule data from Knack...');

      // Fetch all data in parallel for efficiency
      const [jobs, parts, runs, routings] = await Promise.all([
        this.getAllRecords(this.objectIds.jobs),
        this.getAllRecords(this.objectIds.parts),
        this.getAllRecords(this.objectIds.runs),
        this.getAllRecords(this.objectIds.routings)
      ]);

      console.log(`Fetched ${jobs.length} jobs, ${parts.length} parts, ${runs.length} runs, ${routings.length} routings`);

      // Build hierarchical structure
      const scheduleData = this.buildHierarchy(jobs, parts, runs, routings);

      return scheduleData;
    } catch (error) {
      console.error('Error fetching schedule data:', error.message);
      throw error;
    }
  }

  /**
   * Build hierarchical data structure: Jobs > Parts > Runs > Routings
   */
  buildHierarchy(jobs, parts, runs, routings) {
    // Index routings by run ID for quick lookup
    const routingsByRun = routings.reduce((acc, routing) => {
      const runId = this.getConnectionId(routing, 'run');
      if (!acc[runId]) acc[runId] = [];
      acc[runId].push(routing);
      return acc;
    }, {});

    // Index runs by part ID
    const runsByPart = runs.reduce((acc, run) => {
      const partId = this.getConnectionId(run, 'part');
      if (!acc[partId]) acc[partId] = [];

      // Attach routings to run
      const runId = run.id;
      const runRoutings = routingsByRun[runId] || [];

      acc[partId].push({
        ...run,
        routings: runRoutings
      });
      return acc;
    }, {});

    // Index parts by job ID
    const partsByJob = parts.reduce((acc, part) => {
      const jobId = this.getConnectionId(part, 'job');
      if (!acc[jobId]) acc[jobId] = [];

      // Attach runs to part
      const partId = part.id;
      const partRuns = runsByPart[partId] || [];

      acc[jobId].push({
        ...part,
        runs: partRuns
      });
      return acc;
    }, {});

    // Build final job structure
    const scheduledJobs = jobs.map(job => ({
      ...job,
      parts: partsByJob[job.id] || []
    }));

    return scheduledJobs;
  }

  /**
   * Get connection ID from a record (handles Knack connection fields)
   */
  getConnectionId(record, connectionName) {
    // Connection fields in Knack are typically arrays with id property
    const connection = record[connectionName];
    if (Array.isArray(connection) && connection.length > 0) {
      return connection[0].id;
    }
    if (connection && connection.id) {
      return connection.id;
    }
    return null;
  }

  /**
   * Format runs for the scheduler UI
   */
  formatRunsForScheduler(jobs) {
    const formattedRuns = [];

    jobs.forEach(job => {
      job.parts?.forEach(part => {
        part.runs?.forEach(run => {
          run.routings?.forEach(routing => {
            formattedRuns.push({
              id: `${run.id}_${routing.id}`,
              runId: run.id,
              routingId: routing.id,
              jobNumber: job.field_1 || job.job_number,
              customerName: job.field_2 || job.customer_name,
              partDescription: part.field_1 || part.description,
              materialType: part.field_2 || part.material_type,
              machineCenter: routing.field_1 || routing.machine_center,
              productionDate: run.field_1 || run.production_date,
              status: run.field_2 || run.status || 'Not Started',
              setupTime: parseFloat(routing.field_2 || routing.setup_time || 0),
              runTime: parseFloat(routing.field_3 || routing.run_time || 0),
              sheetCount: parseInt(run.field_3 || run.sheet_count || 0),
              dueDate: job.field_3 || job.due_date,
              priority: job.field_4 || job.priority || 'Normal'
            });
          });
        });
      });
    });

    return formattedRuns;
  }

  /**
   * Update run's production date in Knack
   */
  async updateRunProductionDate(runId, productionDate) {
    try {
      const data = {
        field_1: productionDate // Adjust field key as needed
      };

      await this.updateRecord(this.objectIds.runs, runId, data);
      console.log(`Updated run ${runId} production date to ${productionDate}`);
    } catch (error) {
      console.error(`Failed to update run ${runId}:`, error.message);
      throw error;
    }
  }

  /**
   * Update routing times in Knack
   */
  async updateRoutingTimes(routingId, setupTime, runTime) {
    try {
      const data = {
        field_2: setupTime, // Adjust field keys as needed
        field_3: runTime
      };

      await this.updateRecord(this.objectIds.routings, routingId, data);
      console.log(`Updated routing ${routingId} times`);
    } catch (error) {
      console.error(`Failed to update routing ${routingId}:`, error.message);
      throw error;
    }
  }

  /**
   * Update run status
   */
  async updateRunStatus(runId, status) {
    try {
      const data = {
        field_2: status // Adjust field key as needed
      };

      await this.updateRecord(this.objectIds.runs, runId, data);
      console.log(`Updated run ${runId} status to ${status}`);
    } catch (error) {
      console.error(`Failed to update run status ${runId}:`, error.message);
      throw error;
    }
  }
}

module.exports = new KnackService();
