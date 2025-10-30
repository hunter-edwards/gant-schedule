# GANTT Scheduling System - Claude Code Deployment Guide

## Project Summary

A full-stack GANTT scheduling system for corrugated packaging manufacturing with bidirectional Knack ERP integration. Replaces manual scheduling table with interactive drag-and-drop interface.

**Stack:** Node.js + Express backend, React frontend, DHTMLX Gantt chart library
**Integration:** Two-way sync with Knack ERP via REST API
**Deployment Target:** GitHub repository, then optional Railway/Vercel deployment

---

## Technical Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    FRONTEND (React)                          │
│  - DHTMLX Gantt chart with drag-and-drop                    │
│  - Admin view (all machines) & Operator views (per machine) │
│  - Ready-to-schedule queue sidebar                           │
│  - Optimistic UI updates with background sync               │
└──────────────────────┬───────────────────────────────────────┘
                       │ REST API
┌──────────────────────┴───────────────────────────────────────┐
│                 BACKEND (Node.js/Express)                     │
│  - REST API endpoints for scheduling CRUD                    │
│  - Background sync engine (polls Knack every 30s)           │
│  - Knack API integration service                             │
│  - Scheduling service (conflicts, capacity, optimization)    │
└──────────────────────┬───────────────────────────────────────┘
                       │ Knack REST API
┌──────────────────────┴───────────────────────────────────────┐
│                    KNACK ERP DATABASE                         │
│  - Jobs → Parts → Runs → Routings (hierarchy)               │
│  - Production schedules, dates, statuses, counts             │
└───────────────────────────────────────────────────────────────┘
```

---

## Machine Centers

The system schedules across 7 machine centers:
1. **BARBERAN** - Printer (20h capacity)
2. **DURST** - Printer (20h capacity)
3. **SDC** - CAD Cutter (22h capacity)
4. **TAV** - CAD Cutter (22h capacity)
5. **ROTARY_DIE** - Rotary Die Cutter (16h capacity)
6. **GLUER** - Gluer/Tape machine (18h capacity, mutually exclusive operations)
7. **PACKOUT** - Packout/Fulfillment (16h capacity)

---

## File Structure

```
gantt-scheduler-project/
├── README.md
├── .gitignore
├── package.json (root - for scripts)
│
├── backend/
│   ├── package.json
│   ├── server.js                 # Main server + sync engine
│   ├── .env.example              # Environment variables template
│   └── src/
│       ├── api/
│       │   └── schedule.routes.js     # Express routes
│       ├── services/
│       │   └── scheduling.service.js  # Business logic
│       └── integrations/
│           └── knack.service.js       # Knack API wrapper
│
└── frontend/
    ├── package.json
    ├── public/
    │   └── index.html
    └── src/
        ├── index.js
        ├── App.js                     # Main React component
        ├── components/
        │   ├── GanttChart.jsx         # DHTMLX Gantt integration
        │   └── ReadyQueue.jsx         # Unscheduled runs sidebar
        ├── services/
        │   └── api.js                 # API client
        └── views/
            ├── AdminView.jsx          # Admin scheduling interface
            └── OperatorView.jsx       # Operator machine view
```

---

## Required Files

All source files are in the current directory. You need to:

1. Create proper directory structure
2. Move files to correct locations
3. Add missing files (index.html, index.js, etc.)
4. Initialize git repository
5. Push to GitHub

---

## Missing Files to Create

### 1. `frontend/public/index.html`
```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="theme-color" content="#000000" />
  <meta name="description" content="GANTT Scheduling System for Corrugated Packaging" />
  <title>GANTT Scheduler</title>
  <!-- DHTMLX Gantt CSS -->
  <link rel="stylesheet" href="https://cdn.dhtmlx.com/gantt/edge/dhtmlxgantt.css">
</head>
<body>
  <noscript>You need to enable JavaScript to run this app.</noscript>
  <div id="root"></div>
</body>
</html>
```

### 2. `frontend/src/index.js`
```javascript
import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

### 3. `frontend/src/index.css`
```css
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
    'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
    sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

code {
  font-family: source-code-pro, Menlo, Monaco, Consolas, 'Courier New',
    monospace;
}
```

### 4. Root `package.json` (for convenience scripts)
```json
{
  "name": "gantt-scheduler",
  "version": "1.0.0",
  "description": "GANTT Scheduling System for Corrugated Packaging",
  "scripts": {
    "install:all": "cd backend && npm install && cd ../frontend && npm install",
    "dev:backend": "cd backend && npm run dev",
    "dev:frontend": "cd frontend && npm start",
    "dev": "concurrently \"npm run dev:backend\" \"npm run dev:frontend\"",
    "build": "cd frontend && npm run build"
  },
  "devDependencies": {
    "concurrently": "^8.2.0"
  }
}
```

---

## Environment Variables

### Backend `.env` (not committed to git)
```env
# Knack API Configuration
KNACK_APP_ID=<USER_WILL_PROVIDE>
KNACK_API_KEY=<USER_WILL_PROVIDE>

# Knack Object IDs (found in Knack Builder > API & Code)
KNACK_OBJECT_JOBS=object_1
KNACK_OBJECT_PARTS=object_2
KNACK_OBJECT_RUNS=object_3
KNACK_OBJECT_ROUTINGS=object_4

# Sync Configuration
SYNC_INTERVAL_SECONDS=30
BATCH_SIZE=5

# Server Configuration
PORT=3001
NODE_ENV=development

# CORS
ALLOWED_ORIGINS=http://localhost:3000
```

---

## Setup Instructions for Claude Code

### Step 1: Initialize Project Structure
```bash
# Create directory structure
mkdir -p backend/src/{api,services,integrations}
mkdir -p frontend/src/{components,views,services}
mkdir -p frontend/public

# Move existing files to correct locations
mv server.js backend/
mv package.json backend/package.json
mv schedule.routes.js backend/src/api/
mv scheduling.service.js backend/src/services/
mv knack.service.js backend/src/integrations/
mv App.js frontend/src/
mv api.js frontend/src/services/
mv GanttChart.jsx frontend/src/components/
mv ReadyQueue.jsx frontend/src/components/
mv AdminView.jsx frontend/src/views/
mv OperatorView.jsx frontend/src/views/

# Copy .env.example
cp backend/.env.example backend/.env
```

### Step 2: Create Missing Files
Create the files listed in "Missing Files to Create" section above.

### Step 3: Initialize Git
```bash
git init
git add .
git commit -m "Initial commit: GANTT Scheduling System"
```

### Step 4: Create GitHub Repository
```bash
# Using GitHub CLI (if available)
gh repo create gantt-scheduler --public --source=. --remote=origin --push

# OR provide instructions for manual creation
```

### Step 5: Install Dependencies
```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### Step 6: Test Locally
```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm start
```

---

## GitHub Repository Setup

### .gitignore
```
# Dependencies
node_modules/
npm-debug.log*
yarn-debug.log*

# Environment
.env
.env.local
.env.*.local

# Build
/backend/dist
/frontend/build
.cache/

# Logs
logs/
*.log

# IDE
.vscode/
.idea/
*.swp

# OS
.DS_Store
Thumbs.db

# Testing
coverage/
```

### README.md (for GitHub)
Create a concise README with:
- Project description
- Features list
- Setup instructions
- Environment variables needed
- How to run locally
- Deployment instructions

---

## Deployment Options

### Backend - Railway (Recommended)
1. Connect GitHub repo to Railway
2. Set environment variables in Railway dashboard
3. Auto-deploys on git push
4. Free tier available

### Frontend - Vercel (Recommended)
1. Connect GitHub repo to Vercel
2. Set build command: `cd frontend && npm run build`
3. Set output directory: `frontend/build`
4. Auto-deploys on git push
5. Free tier

---

## Key Implementation Details

### Knack API Integration
- Base URL: `https://api.knack.com/v1`
- Rate limit: 10 requests/second (handled in knack.service.js)
- Authentication: Headers with `X-Knack-Application-Id` and `X-Knack-REST-API-Key`
- Endpoints used:
  - `GET /objects/{object_id}/records` - Fetch records
  - `PUT /objects/{object_id}/records/{record_id}` - Update record
  - `POST /objects/{object_id}/records` - Create record

### Data Flow
1. **Sync Engine** polls Knack every 30s for changes
2. **Ready Queue** shows runs without production_date
3. **Drag-and-drop** updates run's production_date and routing times
4. **Optimistic Update** shows change immediately in UI
5. **Background Sync** sends update to Knack API
6. **Conflict Resolution** uses last-write-wins if simultaneous edits

### Critical Business Logic

**Material Optimization:**
- Groups jobs by material type to minimize changeovers
- Calculates setup time between different materials
- Suggests optimal scheduling order

**Conflict Detection:**
- Checks for overlapping time slots on same machine
- Validates capacity limits per machine
- Prevents double-booking

**Capacity Planning:**
- Tracks hours used vs available per machine per day
- Estimates completion times based on routing durations
- Alerts when over capacity

---

## Dependencies

### Backend
- express (^4.18.0)
- axios (^1.6.0)
- cors (^2.8.5)
- dotenv (^16.3.0)
- node-cron (^3.0.0)

### Frontend
- react (^18.2.0)
- react-dom (^18.2.0)
- react-scripts (5.0.1)
- axios (^1.6.0)
- dhtmlx-gantt (^8.0.0)
- date-fns (^2.30.0)
- @tanstack/react-query (^5.0.0)

---

## Testing Checklist

After deployment:
- [ ] Backend health check: `GET /api/sync/status`
- [ ] Frontend loads without errors
- [ ] Ready queue displays (may be empty if no unscheduled runs)
- [ ] Can drag run from queue to schedule
- [ ] Changes persist after page refresh
- [ ] Operator view works: `/?machine=BARBERAN`
- [ ] Sync status updates every 30 seconds

---

## Configuration Notes

### Field Mapping
User may need to update field keys in `backend/src/integrations/knack.service.js` to match their Knack setup. The `formatRunsForScheduler()` method maps Knack fields to scheduler format.

### Machine Configuration
Machines are hardcoded in `backend/server.js`. User can add/modify machines by editing the `machines` array.

### Sync Frequency
Controlled by `SYNC_INTERVAL_SECONDS` in .env. Default is 30 seconds.

---

## Success Criteria

Project is successfully deployed when:
1. ✅ Code is on GitHub with proper structure
2. ✅ Backend runs without errors (can test with mock data)
3. ✅ Frontend builds and displays UI
4. ✅ Documentation is clear and complete
5. ✅ .env.example includes all required variables
6. ✅ User can clone, configure .env, and run locally

---

## User Actions Required Post-Deployment

User must:
1. Get Knack credentials (App ID, API Key, Object IDs)
2. Update `.env` file with their credentials
3. Verify field mappings match their Knack setup
4. Test with their actual data
5. Adjust machine configurations if needed

---

## Support Documentation to Include

Ensure these docs are in the repo:
- README.md (overview and setup)
- GETTING_STARTED.md (quick start guide)
- FIELD_MAPPING_GUIDE.md (how to configure Knack fields)
- SETUP_GUIDE.md (detailed setup)
- PROJECT_OVERVIEW.md (architecture)

All these files are already created and should be included in the repository.

---

## Command Summary for Claude Code

```bash
# 1. Organize files into proper structure
# 2. Create missing files (index.html, index.js, index.css, root package.json)
# 3. Initialize git repository
# 4. Create .gitignore
# 5. Create GitHub repository
# 6. Push to GitHub
# 7. (Optional) Set up Railway for backend
# 8. (Optional) Set up Vercel for frontend
# 9. Update README with deployment URLs
# 10. Test the deployment
```

---

## Notes for AI Assistant

- All source code files already exist in current directory
- Need to organize into proper structure
- Need to create boilerplate files (index.html, index.js, etc.)
- Backend is Express.js with custom sync engine
- Frontend is Create React App structure
- DHTMLX Gantt is loaded via CDN (no local install needed)
- User will provide Knack credentials after deployment
- Mock data mode not implemented - requires real Knack connection

---

End of Claude Code Deployment Guide
