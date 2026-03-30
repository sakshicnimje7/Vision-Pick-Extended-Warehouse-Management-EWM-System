# Vision-Pick: Extended Warehouse Management System

**Vision-Pick** is a modern warehouse management system built with SAP CAP (Cloud Application Programming Model) and SAP UI5. It demonstrates intelligent task routing, zone-based optimization, and RF picking workflows.

## ✨ Features

- **Zone-Based Task Assignment**: Intelligent routing prioritizes tasks in your current zone
- **Performance Dashboard**: Real-time KPIs (tasks completed, avg time, productivity)
- **Task History**: Complete audit trail of all warehouse operations
- **Mobile-Friendly**: Responsive design optimized for RF handheld devices
- **QR/Barcode Scanning**: Direct camera integration for bin scanning
- **Multiple Task Types**: PICK, PUT_AWAY, REPLENISHMENT, CYCLE_COUNT
- **Priority System**: High/Medium/Low priority task management
- **User Management**: Role-based access (PICKER, MANAGER, SUPERVISOR)
- **Demo Mode**: Reset button for easy demonstration restarts

## 🏗️ Architecture

```
Frontend (SAP UI5) → OData V4 → CAP Service Layer (Node.js) → H2 Database
```

**Tech Stack:**
- SAP Cloud Application Programming (CAP) Model
- SAP UI5 1.108+ with Fiori design
- Node.js 18+ runtime
- CDS (Core Data Services) for data modeling
- OData V4 protocol
- H2 in-memory database (dev)

## 📊 Data Model

- **Bins**: Warehouse storage locations (10 bins across 3 zones)
- **Tasks**: Work items with SKU, priority, status tracking (10 sample tasks)
- **TaskHistory**: Immutable audit log of completed tasks
- **Users**: Warehouse workers with role assignments

## 🚀 Quick Start

### Prerequisites
- Node.js 18-22 (avoid v25 - has SQLite issues)
- npm 8+

### Installation

1. **Install dependencies**
```powershell
npm install
```

2. **Start server**
```powershell
npm start
# Or specify port:
npx cds watch --port 4005
```

3. **Open the app**
- **Main UI**: http://localhost:4005/visionpick-ui/webapp/index.html
- **Service Root**: http://localhost:4005/odata/v4/task/
- **Metadata**: http://localhost:4005/odata/v4/task/$metadata

## 🎯 How to Use

### Pick Tasks Workflow

1. **Open the app** - You're logged in as "Demo Worker"
2. **Pick Tasks tab** - Default view
3. **Enter bin ID** - Type `BIN-A01` or scan QR code
4. **View task** - System shows next best task with:
   - Task Type, SKU, Product name
   - Priority level (color-coded)
   - Quantity and UOM
   - Target bin location
5. **Confirm Pick** - Click button to complete
6. **Auto-next** - System automatically fetches next task in same zone

### View Dashboard

1. **Dashboard tab** - Click to see metrics
2. **Live KPIs**:
   - Total Tasks in system
   - Completed Today
   - Open Tasks remaining
   - Average Completion Time
   - Tasks Per Hour (productivity)
3. **Refresh** - Click to update metrics

### Check History

1. **History tab** - View all completed tasks
2. **Sortable table** with:
   - SKU, Product, Bin location
   - Task type, Completed by user
   - Timestamp and Duration
3. **Growing table** - Loads 20 rows at a time

### Reset Demo

1. **Reset Data button** - On Pick Tasks tab
2. **Confirms** - Shows dialog to confirm
3. **Resets** - All tasks back to OPEN, history cleared
4. **Ready** - Demo can start fresh

## 📝 Sample Test Flow
3. Click **Confirm Pick** to mark that task as COMPLETED.
4. The next best task is automatically loaded for the same bin.

## Sample test flow
1. Enter `BIN-A01`
2. Confirm first task
3. Confirm second task
4. Observe fallback behavior once no same-zone task remains

## Data files
- `db/data/visionpick-Bins.csv`
- `db/data/visionpick-Tasks.csv`

## Troubleshooting
- If UI looks stale or old errors persist: hard refresh (`Ctrl+F5`).
- If scanner fails to open: ensure browser camera permissions are allowed.
- If Node native package errors appear: switch to Node 20/22 LTS.
