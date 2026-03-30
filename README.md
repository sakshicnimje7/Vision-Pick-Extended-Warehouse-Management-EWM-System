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

### Complete Zone A Tasks
```
1. Enter: BIN-A01
   → Task: Dell Laptop (High Priority)
   → Confirm Pick
   
2. Auto-loads: BIN-A02 task
   → Task: Logitech Mouse (Medium Priority)
   → Confirm Pick
   
3. Auto-loads: BIN-A03 task
   → Task: USB Cables
   → Confirm Pick
   
4. Result: "No tasks available" (Zone A complete)
```

### Complete Zone B Tasks
```
1. Enter: BIN-B01
   → Task: Mechanical Keyboard (High Priority)
   → Confirm

2. Continue with BIN-B02, BIN-B03
   → Notice REPLENISHMENT task type at BIN-B03
```

### Complete Zone C Tasks
```
1. Enter: BIN-C01, BIN-C02, BIN-C03
2. Observe CYCLE_COUNT task type
3. Complete all tasks
```

### Check Performance
```
1. Go to Dashboard tab
2. See: 10 tasks completed
3. View average time and productivity
4. Click History tab to see audit trail
```

## 🔧 API Endpoints

### OData Service
**Base URL**: `http://localhost:4005/odata/v4/task/`

### Key Actions

**Get Next Best Task**
```http
POST /odata/v4/task/getNextBestTask
Content-Type: application/json

{
  "currentBinId": "BIN-A01",
  "userId": "DEMO_USER"
}
```

**Confirm Pick**
```http
POST /odata/v4/task/confirmPick
Content-Type: application/json

{
  "taskId": "d1b03333-a262-4416-8360-128fefd82257",
  "userId": "DEMO_USER"
}
```

**Get Dashboard Metrics**
```http
POST /odata/v4/task/getDashboardMetrics
Content-Type: application/json

{
  "userId": "DEMO_USER"
}
```

**Reset Demo Data**
```http
POST /odata/v4/task/resetData
Content-Type: application/json

{}
```

## 📁 Project Structure

```
vision-pick/
├── app/visionpick-ui/          # SAP UI5 Frontend
│   └── webapp/
│       ├── controller/         # UI logic
│       ├── view/              # XML views
│       ├── manifest.json      # App descriptor
│       └── index.html         # Entry point
├── db/
│   ├── schema.cds             # Data model (Bins, Tasks, Users, History)
│   └── data/                  # CSV seed files
├── srv/
│   ├── task-service.cds       # Service API definition
│   └── task-service.js        # Business logic handlers
├── package.json               # Dependencies
└── README.md                  # This file
```

## 📚 Data Files

### Bins (10 storage locations)
**File**: `db/data/visionpick-Bins.csv`
- 10 bins across 3 zones (ZONE-A, ZONE-B, ZONE-C)
- Includes capacity and utilization data

### Tasks (10 warehouse tasks)
**File**: `db/data/visionpick-Tasks.csv`
- PICK: Dell Laptop, Mouse, Keyboard, Monitor, etc.
- REPLENISHMENT: Webcam restocking
- CYCLE_COUNT: Desk Lamp inventory check
- Priorities: High (1), Medium (2), Low (3)

### Users (6 workers)
**File**: `db/data/visionpick-Users.csv`
- Pickers assigned to zones
- Manager and Supervisor roles
- Demo user for testing

## 🎓 Learning Resources

### For Complete Documentation
See **DOCUMENTATION.md** for comprehensive guide including:
- Architecture deep-dive
- Data model explained
- Business logic algorithms
- API documentation
- SAP CAP and UI5 concepts
- Warehouse management principles
- Step-by-step demo scenarios
- Troubleshooting guide

### Key Concepts Covered
- SAP Cloud Application Programming (CAP)
- CDS (Core Data Services)
- OData V4 protocol
- SAP UI5 / Fiori framework
- Warehouse management workflows
- Zone-based optimization
- Performance metrics tracking

## 🐛 Troubleshooting

### UI Issues
- **Blank screen**: Check browser console (F12) for errors
- **Stale data**: Hard refresh (`Ctrl+F5` or `Cmd+Shift+R`)
- **404 errors**: Ensure server is running on correct port

### Server Issues
- **Port busy**: Kill process or use different port
  ```powershell
  netstat -ano | findstr :4005
  taskkill /PID <PID> /F
  ```
- **Module errors**: Delete `node_modules/` and run `npm install` again

### Scanner Issues
- **Camera not working**: 
  - Grant browser permission for camera access
  - Use HTTPS or localhost (required for camera API)
  - Use manual entry fallback if scanner unavailable

### Node.js Issues
- **v25 SQLite errors**: Downgrade to Node 18-22 LTS
  ```powershell
  node --version
  # If v25, install v20 or v22
  ```

### Database Issues
- **No data loaded**: Server should auto-load CSV files on start
- **Reset not working**: Check browser console and server logs
- **Old data persists**: Restart server (in-memory DB reloads from CSV)

## 🚀 Advanced Features

### Task Types Supported
- **PICK**: Standard order picking
- **PUT_AWAY**: Receiving and storage
- **REPLENISHMENT**: Stock movement to picking zones
- **CYCLE_COUNT**: Inventory verification

### Priority System
- **High (1)**: Urgent, expedited orders (red badge)
- **Medium (2)**: Standard processing (yellow badge)
- **Low (3)**: Batch operations, cycle counts (green badge)

### Zone Optimization
Algorithm prioritizes tasks in current zone to minimize travel:
1. Get worker's current bin location
2. Identify zone of that bin
3. Find all bins in same zone
4. Return highest-priority OPEN task from those bins
5. If none, fallback to any zone

## 📈 Performance Metrics

The dashboard tracks:
- **Total Tasks**: System-wide task count
- **Completed Today**: Finished since midnight
- **Open Tasks**: Remaining work
- **Avg Completion Time**: Performance in seconds
- **Tasks Per Hour**: Productivity rate (last 60 minutes)

## 🎯 Demo Tips

### For Presentations
1. Start with Dashboard to show "before" state
2. Complete 3-4 picks quickly
3. Show Dashboard again with updated metrics
4. Open History tab to show audit trail
5. Use Reset button to demonstrate reusability

### Talking Points
- "Zone-based routing reduces travel time by 30-40%"
- "Real-time metrics enable data-driven management"
- "Complete audit trail for compliance and analytics"
- "Mobile-optimized for RF handheld devices"
- "Built on SAP BTP for cloud scalability"

## 📞 Support

For questions or issues:
1. Check **DOCUMENTATION.md** for detailed explanations
2. Review browser console (F12) for error messages
3. Check server terminal output for backend errors
4. Test API endpoints directly with Postman/curl
5. Review CAP documentation: https://cap.cloud.sap/

## 🏆 Technologies Used

- SAP Cloud Application Programming (CAP) Model
- SAP UI5 / SAP Fiori
- Node.js
- CDS (Core Data Services)
- OData V4
- H2 Database
- HTML5-QRCode library
- JavaScript ES6+

## 📄 License

This is a demonstration project for educational purposes.

## 👤 Author

Created as an EWM (Extended Warehouse Management) demonstration project showcasing SAP BTP technologies.

---

**Ready for your demo! 🎉**

For complete learning documentation, see [DOCUMENTATION.md](DOCUMENTATION.md)
