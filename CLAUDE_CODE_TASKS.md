# Claude Code Task List - GANTT Scheduler GitHub Setup

## Objective
Create a GitHub repository with a production-ready GANTT scheduling system for corrugated packaging manufacturing with Knack ERP integration.

---

## Project Context

**What it is:** Full-stack scheduling system (Node.js backend + React frontend)
**What it does:** Interactive drag-and-drop Gantt chart that syncs with Knack ERP
**Current state:** All source code exists in `/mnt/user-data/outputs/gantt-scheduler-project/`
**What's needed:** Proper file organization, missing boilerplate files, GitHub repo

---

## Task Checklist

### Phase 1: File Organization (10 mins)

- [ ] Create proper directory structure
- [ ] Move all existing files to correct locations
- [ ] Verify all source files are in place

### Phase 2: Create Missing Files (15 mins)

- [ ] `frontend/public/index.html` - React app HTML template
- [ ] `frontend/src/index.js` - React app entry point
- [ ] `frontend/src/index.css` - Base styles
- [ ] Root `package.json` - Convenience scripts
- [ ] Update `.gitignore` if needed

### Phase 3: Git & GitHub (5 mins)

- [ ] Initialize git repository
- [ ] Create initial commit
- [ ] Create GitHub repository (public)
- [ ] Push code to GitHub

### Phase 4: Documentation Check (5 mins)

- [ ] Verify README.md is clear
- [ ] Ensure all setup guides are included
- [ ] Add deployment instructions to README

### Phase 5: Testing (Optional)

- [ ] Install dependencies
- [ ] Test backend starts without errors (will fail without .env)
- [ ] Test frontend builds successfully

---

## Detailed Steps

### STEP 1: Navigate to Project Directory
```bash
cd /mnt/user-data/outputs/gantt-scheduler-project
```

### STEP 2: Verify Current Files
```bash
ls -la
# Should see: backend/, frontend/, *.md files
ls backend/src/
# Should see: api/, services/, integrations/
```

### STEP 3: Create Missing Files

#### File 1: `frontend/public/index.html`
```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>GANTT Scheduler</title>
  <link rel="stylesheet" href="https://cdn.dhtmlx.com/gantt/edge/dhtmlxgantt.css">
</head>
<body>
  <noscript>You need to enable JavaScript to run this app.</noscript>
  <div id="root"></div>
</body>
</html>
```

#### File 2: `frontend/src/index.js`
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

#### File 3: `frontend/src/index.css`
```css
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
```

#### File 4: Root `package.json`
```json
{
  "name": "gantt-scheduler",
  "version": "1.0.0",
  "description": "GANTT Scheduling System for Corrugated Packaging with Knack ERP Integration",
  "scripts": {
    "install:all": "cd backend && npm install && cd ../frontend && npm install",
    "dev:backend": "cd backend && npm run dev",
    "dev:frontend": "cd frontend && npm start",
    "build": "cd frontend && npm run build"
  },
  "keywords": ["gantt", "scheduling", "knack", "erp", "manufacturing"],
  "author": "",
  "license": "MIT"
}
```

### STEP 4: Initialize Git Repository
```bash
git init
git add .
git commit -m "Initial commit: GANTT Scheduling System with Knack ERP integration"
```

### STEP 5: Create GitHub Repository

**Option A - Using GitHub CLI:**
```bash
gh repo create gantt-scheduler --public --source=. --remote=origin --push --description "GANTT Scheduling System for Corrugated Packaging with Knack ERP Integration"
```

**Option B - Manual Steps:**
1. Create new repo on GitHub.com named `gantt-scheduler`
2. Set as public
3. Don't initialize with README (we have one)
4. Run:
```bash
git remote add origin https://github.com/USERNAME/gantt-scheduler.git
git branch -M main
git push -u origin main
```

### STEP 6: Verify Repository
- [ ] All files pushed to GitHub
- [ ] README displays correctly
- [ ] Directory structure is correct
- [ ] .env is NOT in repository (should be in .gitignore)

---

## Expected File Structure on GitHub

```
gantt-scheduler/
├── .gitignore
├── README.md
├── START_HERE.md
├── GETTING_STARTED.md
├── PROJECT_OVERVIEW.md
├── SETUP_GUIDE.md
├── FIELD_MAPPING_GUIDE.md
├── CLAUDE_CODE_GUIDE.md
├── package.json
├── setup.sh
│
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── server.js
│   └── src/
│       ├── api/
│       │   └── schedule.routes.js
│       ├── services/
│       │   └── scheduling.service.js
│       └── integrations/
│           └── knack.service.js
│
└── frontend/
    ├── package.json
    ├── public/
    │   └── index.html
    └── src/
        ├── index.js
        ├── index.css
        ├── App.js
        ├── components/
        │   ├── GanttChart.jsx
        │   └── ReadyQueue.jsx
        ├── services/
        │   └── api.js
        └── views/
            ├── AdminView.jsx
            └── OperatorView.jsx
```

---

## Important Notes

### What NOT to include in repo:
- ❌ `.env` files with credentials
- ❌ `node_modules/` directories
- ❌ Build outputs (`/backend/dist`, `/frontend/build`)
- ❌ Log files

### What MUST be included:
- ✅ `.env.example` template
- ✅ All source code
- ✅ All documentation
- ✅ `package.json` files
- ✅ `.gitignore`

---

## Testing Commands (Optional)

After repo is created, user can test with:

```bash
# Clone the repo
git clone https://github.com/USERNAME/gantt-scheduler.git
cd gantt-scheduler

# Setup backend
cd backend
npm install
cp .env.example .env
# Edit .env with Knack credentials
npm run dev

# In another terminal - setup frontend
cd frontend
npm install
npm start

# Visit http://localhost:3000
```

---

## Success Criteria

✅ GitHub repository created
✅ All source files in correct locations
✅ Documentation is clear and accessible
✅ .env.example shows required configuration
✅ Backend can be installed and started (may need .env config)
✅ Frontend can be built successfully
✅ README has clear setup instructions

---

## Next Steps for User

After GitHub repo is ready:
1. Clone repository locally
2. Add Knack credentials to backend/.env
3. Install dependencies
4. Run locally to test
5. Deploy to Railway (backend) and Vercel (frontend)

---

## Quick Reference

**Repository Name:** `gantt-scheduler`
**Description:** GANTT Scheduling System for Corrugated Packaging with Knack ERP Integration
**Topics/Tags:** gantt, scheduling, knack, erp, manufacturing, nodejs, react, corrugated-packaging

**Key Features to Mention in README:**
- Interactive drag-and-drop Gantt chart
- Two-way sync with Knack ERP
- Multi-machine scheduling (7 machine centers)
- Material optimization for changeovers
- Real-time conflict detection
- Admin and operator views
- Background sync engine (30s intervals)

---

End of Task List
