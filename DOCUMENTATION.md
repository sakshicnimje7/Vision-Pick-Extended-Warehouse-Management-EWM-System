# Vision-Pick: Extended Warehouse Management (EWM) System

## 📋 Table of Contents
1. [Project Overview](#project-overview)
2. [Architecture](#architecture)
3. [Features](#features)
4. [Technology Stack](#technology-stack)
5. [Data Model](#data-model)
6. [Business Logic](#business-logic)
7. [User Interface](#user-interface)
8. [API Documentation](#api-documentation)
9. [Setup & Installation](#setup--installation)
10. [Demo Flow](#demo-flow)
11. [Learning Points](#learning-points)

---

## 🎯 Project Overview

**Vision-Pick** is a modern Extended Warehouse Management (EWM) system built with SAP Cloud Application Programming (CAP) Model and SAP UI5. It simulates real-world warehouse operations focusing on intelligent task routing, zone-based optimization, and RF (Radio Frequency) picking workflows.

### Purpose
- Demonstrate enterprise-level warehouse management capabilities
- Showcase SAP BTP (Business Technology Platform) technologies
- Implement intelligent task assignment algorithms
- Provide a complete end-to-end picking workflow

### Use Cases
- **Warehouse Picking**: Zone-optimized task assignment for pickers
- **Task Management**: Track open, in-progress, and completed tasks
- **Performance Monitoring**: Real-time dashboard with KPIs
- **Audit Trail**: Complete history of all warehouse operations

---

## 🏗️ Architecture

### System Architecture
```
┌─────────────────────────────────────────────────────────────┐
│                    Browser (UI5 Frontend)                    │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ Pick Tasks   │  │  Dashboard   │  │   History    │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└────────────────────────┬────────────────────────────────────┘
                         │ OData V4
                         ▼
┌─────────────────────────────────────────────────────────────┐
│              CAP Node.js Service Layer                       │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  TaskService (srv/task-service.js)                    │  │
│  │  - getNextBestTask()  - confirmPick()                 │  │
│  │  - getDashboardMetrics()  - loginUser()               │  │
│  │  - resetData()                                        │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────┬───────────────────────────────────┘
                          │ CDS Query Language
                          ▼
┌─────────────────────────────────────────────────────────────┐
│              H2 In-Memory Database (Dev)                     │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │  Bins    │  │  Tasks   │  │ History  │  │  Users   │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
└─────────────────────────────────────────────────────────────┘
```

### Technology Stack Components

**Frontend:**
- SAP UI5 1.108+ (Fiori Design Language)
- SAPUI5 Controls: IconTabBar, Card, Table, etc.
- HTML5-QRCode library for barcode scanning
- OData V4 binding for real-time data

**Backend:**
- SAP CAP (Cloud Application Programming Model)
- Node.js 18+ runtime
- CDS (Core Data Services) for data modeling
- OData V4 protocol

**Database:**
- H2 In-Memory (Development)
- SQLite/PostgreSQL/HANA (Production-ready)

---

## ✨ Features

### 1. Intelligent Task Assignment
- **Zone-Based Optimization**: Tasks from the same zone as current location are prioritized
- **Priority Levels**: High (1), Medium (2), Low (3) priority support
- **Fallback Logic**: If no tasks in current zone, system suggests tasks from other zones
- **Status Management**: OPEN → IN_PROGRESS → COMPLETED workflow

### 2. Performance Dashboard
Real-time KPIs displayed on dashboard:
- **Total Tasks**: All tasks in the system
- **Completed Today**: Tasks finished in current day
- **Open Tasks**: Remaining work to be done
- **Average Completion Time**: Performance metric in seconds
- **Tasks Per Hour**: Productivity metric for last hour

### 3. Task History & Audit Trail
- Complete log of all completed tasks
- Timestamp tracking (created, started, completed)
- Duration calculation
- User attribution (who completed what)
- Sortable and filterable table view

### 4. User Management
- User profiles with roles (PICKER, MANAGER, SUPERVISOR)
- Zone assignment for workers
- Session tracking
- User-specific task filtering

### 5. Mobile-Friendly RF Interface
- Barcode/QR Code scanning support
- Manual bin entry fallback
- Responsive design for handheld devices
- Clear visual feedback and status indicators

### 6. Demo Mode
- Reset functionality to restart demo
- Pre-seeded realistic warehouse data
- Multiple task types (PICK, REPLENISHMENT, CYCLE_COUNT)

---

## 📊 Data Model

### Entity Relationship Diagram
```
┌─────────────┐         ┌─────────────┐
│    Users    │         │    Bins     │
├─────────────┤         ├─────────────┤
│ ID (PK)     │         │ ID (PK)     │
│ name        │         │ zone        │
│ role        │         │ aisle       │
│ zone        │    ┌────┤ x_coord     │
│ active      │    │    │ y_coord     │
└─────────────┘    │    │ capacity    │
                   │    │ currentLoad │
                   │    └─────────────┘
                   │           │
                   │           │ 1:N
┌─────────────┐   │    ┌─────────────┐
│TaskHistory  │   │    │    Tasks    │
├─────────────┤   │    ├─────────────┤
│ ID (PK)     │   │    │ ID (PK)     │
│ taskID      │───┘    │ bin_ID (FK) │
│ bin_ID      │        │ taskType    │
│ taskType    │        │ product     │
│ product     │        │ sku         │
│ sku         │        │ quantity    │
│ quantity    │        │ uom         │
│ completedBy │        │ status      │
│ completedAt │        │ priority    │
│ duration    │        │ createdAt   │
└─────────────┘        │ startedAt   │
                       │ completedAt │
                       │ completedBy │
                       └─────────────┘
```

### Entities Explained

#### Bins
Represents physical storage locations in the warehouse.

**Fields:**
- `ID`: Unique bin identifier (BIN-A01, BIN-B02, etc.)
- `zone`: Logical grouping (ZONE-A, ZONE-B, ZONE-C)
- `aisle`: Physical aisle location
- `x_coord, y_coord`: Spatial coordinates for distance calculations
- `capacity`: Maximum storage capacity
- `currentLoad`: Current utilization percentage

**Sample Data:**
```csv
ID;zone;aisle;x_coord;y_coord;capacity;currentLoad
BIN-A01;ZONE-A;A1;0;0;100;45
BIN-A02;ZONE-A;A1;0;5;100;60
```

#### Tasks
Work items to be executed by warehouse operators.

**Fields:**
- `ID`: UUID primary key
- `bin_ID`: Foreign key to Bins
- `taskType`: PICK | PUT_AWAY | REPLENISHMENT | CYCLE_COUNT
- `product`: Human-readable product name
- `sku`: Stock Keeping Unit (material number)
- `quantity`: Amount to pick/move
- `uom`: Unit of Measure (EA = Each, CS = Case, PL = Pallet)
- `status`: OPEN | IN_PROGRESS | COMPLETED
- `priority`: 1 (High), 2 (Medium), 3 (Low)
- `createdAt`: Task creation timestamp
- `startedAt`: When task was assigned
- `completedAt`: Completion timestamp
- `completedBy`: User who completed the task
- `sourceBin`: For PUT_AWAY/transfer tasks
- `destBin`: Destination location for transfers

**Sample Data:**
```csv
ID;bin_ID;taskType;product;sku;quantity;uom;status;priority
d1b03333...;BIN-A01;PICK;Dell Laptop XPS 15;IT-LAP-001;2;EA;OPEN;1
```

#### TaskHistory
Immutable audit log of completed tasks.

**Purpose**: Historical tracking, performance analysis, compliance

**Fields:**
- `ID`: UUID primary key
- `taskID`: Reference to original task
- `bin_ID`: Where task was executed
- `taskType, product, sku, quantity, uom`: Task details snapshot
- `completedBy`: User attribution
- `completedAt`: Completion timestamp
- `duration`: Execution time in seconds

#### Users
Warehouse workers and managers.

**Fields:**
- `ID`: Unique user identifier (PICKER01, MANAGER01)
- `name`: Full name
- `role`: PICKER | MANAGER | SUPERVISOR
- `zone`: Assigned zone (optional, empty = all zones)
- `active`: Account status

**Sample Data:**
```csv
ID;name;role;zone;active
PICKER01;John Smith;PICKER;ZONE-A;true
DEMO_USER;Demo Worker;PICKER;;true
```

---

## 🧠 Business Logic

### Zone-Based Task Assignment Algorithm

**Objective**: Minimize travel distance by assigning tasks in the same zone as worker's current location.

**Algorithm Flow:**
```
1. Input: currentBinId (where worker is now), userId
2. Query: Get zone of currentBinId
3. Query: Get all bins in same zone
4. Query: Get OPEN tasks for bins in zone, ordered by priority ASC
5. If task found:
   - Mark as IN_PROGRESS
   - Set startedAt timestamp
   - Return task
6. Else (no tasks in zone):
   - Query: Get any OPEN task, ordered by priority ASC
   - Mark as IN_PROGRESS
   - Return task or null
```

**Code Implementation** (`srv/task-service.js`):
```javascript
srv.on('getNextBestTask', async (req) => {
  const { currentBinId, userId } = req.data
  const tx = cds.transaction(req)

  // Step 1: Get current bin's zone
  const currentBin = await tx.run(
    SELECT.one.from(Bins)
      .columns('ID', 'zone')
      .where({ ID: currentBinId })
  )

  if (!currentBin) return null

  // Step 2: Get all bins in same zone
  const zoneBins = await tx.run(
    SELECT.from(Bins)
      .columns('ID')
      .where({ zone: currentBin.zone })
  )

  const zoneBinIds = zoneBins.map(bin => bin.ID)

  // Step 3: Get task from current zone
  if (zoneBinIds.length > 0) {
    const taskInZone = await tx.run(
      SELECT.one.from(Tasks)
        .where({ status: 'OPEN', bin_ID: { in: zoneBinIds } })
        .orderBy('priority asc', 'createdAt asc')
    )

    if (taskInZone) {
      // Mark IN_PROGRESS
      await tx.run(
        UPDATE(Tasks)
          .set({ status: 'IN_PROGRESS', startedAt: new Date().toISOString() })
          .where({ ID: taskInZone.ID })
      )
      return taskInZone
    }
  }

  // Step 4: Fallback to any OPEN task
  const fallbackTask = await tx.run(
    SELECT.one.from(Tasks)
      .where({ status: 'OPEN' })
      .orderBy('priority asc', 'createdAt asc')
  )

  if (fallbackTask) {
    await tx.run(
      UPDATE(Tasks)
        .set({ status: 'IN_PROGRESS', startedAt: new Date().toISOString() })
        .where({ ID: fallbackTask.ID })
    )
  }

  return fallbackTask || null
})
```

### Task Confirmation & History Logging

**Purpose**: Mark task as completed and create audit trail entry.

**Logic:**
```
1. Input: taskId, userId
2. Query: Get task details before update
3. Calculate duration: completedAt - startedAt (in seconds)
4. Update: Set status = COMPLETED, completedAt, completedBy
5. Insert: Create TaskHistory record with all details + duration
6. Return: Boolean success indicator
```

**Key Features:**
- Atomic transaction (both task update and history insert succeed or both fail)
- Duration calculation for performance tracking
- Prevents duplicate confirmations (status filter: OPEN or IN_PROGRESS)

### Dashboard Metrics Calculation

**Metrics Computed:**

1. **Total Tasks**: `COUNT(*) FROM Tasks`
2. **Completed Today**: `COUNT(*) FROM TaskHistory WHERE completedAt >= today`
3. **Open Tasks**: `COUNT(*) FROM Tasks WHERE status = 'OPEN'`
4. **Average Completion Time**: `AVG(duration) FROM TaskHistory WHERE completedAt >= today`
5. **Tasks Per Hour**: `COUNT(*) FROM TaskHistory WHERE completedAt >= (now - 1 hour)`

---

## 💻 User Interface

### Main Screen Layout

**Header:**
- App title: "Vision-Pick EWM System"
- User button showing current user name and role

**IconTabBar with 3 Tabs:**

#### 1. Pick Tasks Tab
- Current user info display
- Scanner activation button (for QR/barcode scanning)
- Manual bin input field
- Submit button
- Reset Data button
- Task Card (when task found):
  - Task Type badge
  - SKU
  - Product name
  - Status indicator
  - Target Bin
  - Quantity + UOM
  - Priority badge (color-coded)
  - Confirm Pick button
- No-task message strip (when no tasks available)

#### 2. Dashboard Tab
- 5 metric cards in responsive grid:
  - Total Tasks (task icon)
  - Completed Today (checkmark icon, green)
  - Open Tasks (pending icon, yellow)
  - Average Time (clock icon)
  - Tasks/Hour (performance icon, blue)
- Refresh Metrics button

#### 3. History Tab
- Table with columns:
  - SKU
  - Product
  - Bin
  - Quantity + UOM
  - Task Type (badge)
  - Completed By user
  - Completion Time (HH:mm:ss format)
  - Duration (seconds)
- Sorted by completion time (newest first)
- Growing table (loads 20 rows at a time)

### Design Patterns Used

**SAP Fiori Elements:**
- Consistent spacing with SAP UI classes (sapUiSmallMargin, sapUiTinyMarginBottom, etc.)
- IconTabBar for navigation
- Card layout for content grouping
- ObjectStatus for state visualization
- MessageStrip for informational messages

**Responsive Design:**
- Grid layout with different spans: L4 M6 S12 (Large/Medium/Small screens)
- Mobile-first approach for RF device usage
- Touch-friendly button sizes

**Color Semantics:**
- Success (green): Completed tasks, positive metrics
- Warning (yellow): In-progress tasks, open tasks
- Error (red): High-priority tasks
- Information (blue): Task types, system status

---

## 📡 API Documentation

### OData V4 Service Endpoint
**Base URL**: `http://localhost:4005/odata/v4/task/`

### Service Metadata
**GET** `/odata/v4/task/$metadata`

Returns complete EDMX schema definition.

---

### Entities

#### GET /Bins
Retrieve all warehouse bins.

**Response:**
```json
{
  "value": [
    {
      "ID": "BIN-A01",
      "zone": "ZONE-A",
      "aisle": "A1",
      "x_coord": 0,
      "y_coord": 0,
      "capacity": 100,
      "currentLoad": 45
    }
  ]
}
```

#### GET /Tasks
Retrieve all tasks.

**Query Parameters:**
- `$filter`: e.g., `status eq 'OPEN'`
- `$orderby`: e.g., `priority asc`
- `$top`: Limit results
- `$skip`: Pagination

**Response:**
```json
{
  "value": [
    {
      "ID": "d1b03333-a262-4416-8360-128fefd82257",
      "bin_ID": "BIN-A01",
      "taskType": "PICK",
      "product": "Dell Laptop XPS 15",
      "sku": "IT-LAP-001",
      "quantity": 2,
      "uom": "EA",
      "status": "OPEN",
      "priority": 1,
      "createdAt": "2026-02-22T08:00:00Z"
    }
  ]
}
```

#### GET /TaskHistory
Retrieve completed task history.

#### GET /Users
Retrieve user accounts.

---

### Actions

#### POST /getNextBestTask(...)
Get next task for worker at specified bin location.

**Request:**
```json
POST /odata/v4/task/getNextBestTask
Content-Type: application/json

{
  "currentBinId": "BIN-A01",
  "userId": "DEMO_USER"
}
```

**Response:**
```json
{
  "ID": "d1b03333-a262-4416-8360-128fefd82257",
  "bin_ID": "BIN-A01",
  "taskType": "PICK",
  "product": "Dell Laptop XPS 15",
  "sku": "IT-LAP-001",
  "quantity": 2,
  "uom": "EA",
  "status": "IN_PROGRESS",
  "priority": 1,
  "startedAt": "2026-02-22T10:30:00Z"
}
```

**Behavior:**
- Marks task as IN_PROGRESS
- Records startedAt timestamp
- Returns null if no tasks available

---

#### POST /confirmPick(...)
Mark task as completed.

**Request:**
```json
POST /odata/v4/task/confirmPick
Content-Type: application/json

{
  "taskId": "d1b03333-a262-4416-8360-128fefd82257",
  "userId": "DEMO_USER"
}
```

**Response:**
```json
{
  "value": true
}
```

**Behavior:**
- Updates task status to COMPLETED
- Records completedAt timestamp and completedBy user
- Creates TaskHistory entry with duration
- Returns false if task not found or already completed

---

#### POST /getDashboardMetrics(...)
Get performance metrics for dashboard.

**Request:**
```json
POST /odata/v4/task/getDashboardMetrics
Content-Type: application/json

{
  "userId": "DEMO_USER"
}
```

**Response:**
```json
{
  "totalTasks": 10,
  "completedToday": 4,
  "openTasks": 6,
  "avgCompletionTime": 45,
  "tasksPerHour": 2
}
```

---

#### POST /loginUser(...)
Retrieve user profile.

**Request:**
```json
POST /odata/v4/task/loginUser
Content-Type: application/json

{
  "userId": "DEMO_USER"
}
```

**Response:**
```json
{
  "ID": "DEMO_USER",
  "name": "Demo Worker",
  "role": "PICKER",
  "zone": "",
  "active": true
}
```

---

#### POST /resetData
Reset all tasks to OPEN (demo mode).

**Request:**
```json
POST /odata/v4/task/resetData
Content-Type: application/json

{}
```

**Response:**
```json
{
  "message": "All tasks reset to OPEN"
}
```

**Behavior:**
- Sets all tasks status = OPEN
- Clears startedAt, completedAt, completedBy
- Deletes all TaskHistory records

---

## 🚀 Setup & Installation

### Prerequisites
- Node.js 18+ (v25 has SQLite issues, use v18-v22)
- npm 8+
- Java 21 LTS (optional, for Java handler compilation)
- Maven 3.8+ (optional)

### Installation Steps

1. **Clone/Extract Project**
```powershell
cd C:\Users\YourName\Desktop
# Project folder: vision-pick
```

2. **Install Dependencies**
```powershell
cd vision-pick
npm install
```

This installs:
- @sap/cds
- @sap/cds-dk (development tools)
- express
- Other CAP dependencies

3. **Build Project** (optional, auto-builds on start)
```powershell
npm run build
```

4. **Start Development Server**
```powershell
npm start
# or with specific port:
npx cds watch --port 4005
```

5. **Access Application**
- **UI**: http://localhost:4005/visionpick-ui/webapp/index.html
- **Service Root**: http://localhost:4005/odata/v4/task/
- **Fiori Launchpad**: http://localhost:4005/

### Project Structure
```
vision-pick/
├── app/
│   └── visionpick-ui/
│       └── webapp/
│           ├── controller/
│           │   └── Main.controller.js    # UI logic
│           ├── view/
│           │   ├── App.view.xml          # Root view
│           │   └── Main.view.xml         # Main content
│           ├── model/
│           │   └── models.js             # Model initialization
│           ├── i18n/
│           │   └── i18n.properties       # Translations
│           ├── Component.js              # UI5 component
│           ├── manifest.json             # App descriptor
│           └── index.html                # Entry point
├── db/
│   ├── schema.cds                        # Data model definition
│   └── data/
│       ├── visionpick-Bins.csv           # Bin seed data
│       ├── visionpick-Tasks.csv          # Task seed data
│       └── visionpick-Users.csv          # User seed data
├── srv/
│   ├── task-service.cds                  # Service definition
│   ├── task-service.js                   # Node.js handlers
│   ├── pom.xml                           # Maven config
│   └── src/main/java/...                 # Java handlers (optional)
├── package.json                          # Node.js dependencies
├── mta.yaml                              # Cloud deployment config
├── README.md                             # Quick start guide
└── DOCUMENTATION.md                      # This file
```

---

## 🎬 Demo Flow

### Scenario: Warehouse Picker Workflow

**Setup:**
1. Open app: http://localhost:4005/visionpick-ui/webapp/index.html
2. You're logged in as "Demo Worker" (DEMO_USER)
3. 10 tasks seeded across 3 zones

---

### Step 1: View Dashboard
1. Click **Dashboard** tab
2. Observe:
   - Total Tasks: 10
   - Completed Today: 0
   - Open Tasks: 10
   - Avg Time: 0s (no completions yet)
   - Tasks/Hour: 0

---

### Step 2: Start Picking in Zone A

**Act as picker in Zone A:**
1. Go to **Pick Tasks** tab
2. Enter bin ID: `BIN-A01`
3. Click **Submit Bin**

**Expected Result:**
- Task card appears
- Task Type: PICK
- Product: Dell Laptop XPS 15
- SKU: IT-LAP-001
- Quantity: 2 EA
- Priority: High (red)
- Target Bin: BIN-A01

4. Click **Confirm Pick**
5. Success message: "Pick confirmed successfully!"
6. **Auto-loads next task from Zone A** (BIN-A02: Logitech Mouse)

---

### Step 3: Continue Zone A Tasks
1. Still on BIN-A01/Zone A context
2. Next task shown: BIN-A02 task (Mouse)
3. Confirm that pick
4. Next: BIN-A03 task (USB Cables)
5. Confirm
6. Message: "No tasks available" (Zone A complete)

---

### Step 4: Move to Zone B
1. Enter: `BIN-B01`
2. Submit
3. Task shown: Mechanical Keyboard from BIN-B01
4. Priority: High
5. Confirm pick
6. Auto-loads: BIN-B02 Monitor task
7. Confirm
8. Next: BIN-B03 Webcam (REPLENISHMENT task type)
   - Notice different task type badge
9. Confirm

---

### Step 5: Zone C Tasks
1. Enter: `BIN-C01`
2. Get: Docking Station task
3. Confirm
4. Enter: `BIN-C02`
5. Get: Wireless Headset
6. Confirm
7. Continue until all tasks done

---

### Step 6: Check Dashboard
1. Click **Dashboard** tab
2. Observe updated metrics:
   - Completed Today: 10
   - Open Tasks: 0
   - Avg Time: ~30-60s (depending on how fast you clicked)
   - Tasks/Hour: 10 (if done within an hour)

---

### Step 7: Review History
1. Click **History** tab
2. See table of all completed tasks
3. Sorted by most recent first
4. Shows:
   - What was picked
   - Where (bin)
   - Who did it (DEMO_USER)
   - When (timestamp)
   - How long it took (duration)

---

### Step 8: Reset for Next Demo
1. Go back to **Pick Tasks** tab
2. Click **Reset Data** button
3. Confirm dialog: "This will reset all tasks..."
4. Click OK
5. Success: "Demo restarted!"
6. All tasks now OPEN again
7. History cleared
8. Ready to demo again

---

### Advanced Demo Scenarios

#### Scenario A: Priority Override
1. Data includes High (1), Medium (2), Low (3) priority tasks
2. System always returns highest priority first within zone
3. Demo: Enter BIN with multiple priority levels, show high priority first

#### Scenario B: Cross-Zone Fallback
1. Complete all tasks in Zone A
2. Still at BIN-A01, submit again
3. System suggests task from Zone B or C (closest priority)
4. Demonstrates intelligent fallback

#### Scenario C: Task Type Variety
1. Point out PICK vs REPLENISHMENT vs CYCLE_COUNT badges
2. Explain: Different task types = different workflows in real warehouse
3. REPLENISHMENT shows sourceBin and destBin fields

#### Scenario D: Performance Tracking
1. Do 3-4 tasks quickly
2. Check Dashboard
3. Show Tasks/Hour metric
4. Explain: Real warehouse uses this for productivity KPIs

---

## 📚 Learning Points

### SAP CAP Concepts Demonstrated

#### 1. CDS (Core Data Services)
**What it is**: Declarative data modeling language

**In this project** (`db/schema.cds`):
```cds
entity Bins {
  key ID : String(50);
  zone : String(20);
  aisle : String(10);
}

entity Tasks {
  key ID : UUID;
  bin : Association to Bins;  // Relationship
  status : String(20) default 'OPEN';  // Default value
}
```

**Key Features Used:**
- Entity definitions
- Associations (foreign keys)
- Default values
- Data types (String, Integer, UUID, Timestamp)

---

#### 2. CAP Service Layer
**What it is**: Exposes entities and actions as OData services

**In this project** (`srv/task-service.cds`):
```cds
@path: 'task'
service TaskService {
  entity Bins as projection on visionpick.Bins;
  entity Tasks as projection on visionpick.Tasks;
  
  action getNextBestTask(currentBinId: String, userId: String) returns Tasks;
  action confirmPick(taskId: UUID, userId: String) returns Boolean;
}
```

**Key Features Used:**
- Projections (expose subset of entities)
- Custom actions (business logic endpoints)
- OData protocol auto-generation

---

#### 3. Custom Handlers (Node.js)
**What it is**: JavaScript code for business logic

**In this project** (`srv/task-service.js`):
```javascript
module.exports = (srv) => {
  const { Tasks } = srv.entities
  
  srv.on('getNextBestTask', async (req) => {
    const tx = cds.transaction(req)
    // Custom SQL queries using CDS QL
    const task = await tx.run(
      SELECT.one.from(Tasks)
        .where({ status: 'OPEN' })
        .orderBy('priority asc')
    )
    return task
  })
}
```

**Key Features Used:**
- Event handlers (srv.on)
- CDS Query Language (SELECT, UPDATE, INSERT)
- Transactions (tx = cds.transaction)
- Async/await patterns

---

#### 4. OData V4 Protocol
**What it is**: RESTful API standard for data access

**In this project**:
- CRUD operations on entities
- Action invocations
- Query parameters ($filter, $orderby, $top, $skip)
- Metadata discovery ($metadata endpoint)

**Example Queries:**
```
GET /odata/v4/task/Tasks?$filter=status eq 'OPEN'&$orderby=priority asc
POST /odata/v4/task/getNextBestTask
```

---

### SAP UI5 Concepts Demonstrated

#### 1. MVC Pattern
**Model-View-Controller** separation:
- **Model**: OData V4 model + JSON model for local state
- **View**: XML views (Main.view.xml)
- **Controller**: JavaScript logic (Main.controller.js)

---

#### 2. Data Binding
**Declarative binding** in XML:
```xml
<Text text="{localModel>/nextTask/product}" />
<ObjectStatus text="{localModel>/nextTask/status}" />
<Table items="{/TaskHistory}">
  <ColumnListItem>
    <Text text="{sku}" />
  </ColumnListItem>
</Table>
```

**Types of Binding Used:**
- Property binding: `{/path}`
- Named model binding: `{modelName>/path}`
- Expression binding: `{= condition ? 'value1' : 'value2' }`

---

#### 3. OData V4 Model
**Context binding** for actions:
```javascript
const oAction = oModel.bindContext("/getNextBestTask(...)")
oAction.setParameter("currentBinId", sBinId)
oAction.execute().then(...)
```

---

#### 4. UI5 Controls
**Controls used:**
- IconTabBar: Multi-tab navigation
- Card: Content containers
- Table: Data grids
- ObjectStatus: Status badges
- MessageStrip: Info messages
- Button, Input, Label: Basic inputs

---

#### 5. Fiori Design Guidelines
**Principles applied:**
- Consistent spacing (sapUi* CSS classes)
- Role-based design (Picker vs Manager views)
- Responsive layouts (Grid defaultSpan)
- Color semantics (success, warning, error states)
- Mobile-first approach

---

### Warehouse Management Concepts

#### 1. Zone-Based Picking
**Concept**: Group bins into zones, assign pickers to zones

**Benefits:**
- Reduced travel time
- Better productivity
- Easier training (know your zone)

**In this project:**
- ZONE-A, ZONE-B, ZONE-C
- Algorithm prioritizes same-zone tasks

---

#### 2. Task Priority
**Concept**: Not all tasks are equal

**Priority Levels:**
- High (1): Urgent orders, expedited shipping
- Medium (2): Standard orders
- Low (3): Replenishment, cycle counts

**In this project:**
- System always returns highest priority first
- Visual indicators (red/yellow/green)

---

#### 3. Task Types
**Different workflows:**
- **PICK**: Get items from storage for orders
- **PUT_AWAY**: Store incoming goods
- **REPLENISHMENT**: Move stock to picking locations
- **CYCLE_COUNT**: Inventory verification

**In this project:**
- Task type shown on card
- Can be extended with different workflows per type

---

#### 4. RF (Radio Frequency) Devices
**Concept**: Handheld devices for warehouse mobility

**Features:**
- Barcode scanning
- Small screen (mobile-optimized UI)
- Simplified workflows
- Real-time updates

**In this project:**
- QR code scanning support
- Manual entry fallback
- Mobile-responsive design

---

#### 5. Performance Metrics (KPIs)
**Key Performance Indicators** for warehouses:

**Metrics tracked:**
- **Tasks Per Hour**: Productivity measure
- **Average Completion Time**: Efficiency measure
- **Task Completion Rate**: Open vs. Completed ratio
- **Zone Utilization**: Distribution of work

**In this project:**
- Dashboard shows real KPIs
- Can be used for worker performance reviews
- Historical data for trend analysis

---

### Software Engineering Best Practices

#### 1. Separation of Concerns
- Data model (db/)
- Business logic (srv/)
- UI (app/)

#### 2. RESTful API Design
- Standard HTTP methods
- Resource-based URLs
- Stateless communication

#### 3. Transaction Management
```javascript
const tx = cds.transaction(req)
// Multiple operations in same transaction
await tx.run(UPDATE...)
await tx.run(INSERT...)
// Commits automatically or rolls back on error
```

#### 4. Error Handling
- Try-catch blocks
- User-friendly error messages
- Logging for debugging

#### 5. Code Reusability
- Shared functions (_setBusy, _fetchNextBestTask)
- Consistent patterns
- Generic handlers

#### 6. Documentation
- Inline comments
- Comprehensive README
- API documentation
- This learning guide

---

## 🎓 Study Tips

### To Understand SAP CAP:
1. Read CDS models first (db/schema.cds)
2. Trace entity relationships
3. Understand service projections (srv/task-service.cds)
4. Study handlers (srv/task-service.js)
5. Test APIs via browser or Postman

### To Understand SAP UI5:
1. Start with manifest.json (app descriptor)
2. Look at view structure (Main.view.xml)
3. Follow controller logic (Main.controller.js)
4. Trace data flow (model → view → controller)
5. Inspect browser console for debugging

### To Understand Business Logic:
1. Map entities to real-world concepts (Bins = shelves, Tasks = work orders)
2. Trace workflow: Open → In Progress → Completed
3. Understand zone optimization algorithm
4. Think about edge cases (empty zones, no tasks)

### Hands-On Exercises:
1. **Add new field**: Add "weight" field to Tasks
2. **New task type**: Implement "INVENTORY_ADJUSTMENT"
3. **Filter by user zone**: Show only tasks in user's assigned zone
4. **Add print feature**: Generate pick list PDF
5. **Implement barcode format**: Support different barcode types (Code 128, QR, etc.)

---

## 🔧 Troubleshooting

### Issue: Server won't start
**Solution**: Check if port 4004/4005 is busy
```powershell
netstat -ano | findstr :4005
# Kill process if needed
taskkill /PID <PID> /F
```

### Issue: UI shows errors
**Solution**: Check browser console (F12), look for:
- OData service connection errors
- Missing dependencies
- JavaScript errors

### Issue: No tasks returned
**Solution**: Check database seed data
```powershell
# Restart server to reload CSV files
npm start
```

### Issue: Scanner not working
**Solution**: 
- HTTPS required for camera access (use localhost)
- Grant camera permissions in browser
- Use manual entry as fallback

---

## 📈 Future Enhancements

### Potential Features:
1. **Wave Management**: Group tasks into waves/batches
2. **Multi-order Picking**: Pick multiple orders simultaneously
3. **Route Optimization**: Suggest optimal picking path
4. **Voice Picking**: Voice commands for hands-free operation
5. **Exception Handling**: Damaged goods, short picks
6. **Print Labels**: Generate shipping labels
7. **Real-time Notifications**: Alert managers on issues
8. **Integration**: Connect to ERP (SAP S/4HANA, etc.)
9. **Machine Learning**: Predict task duration, optimize assignments
10. **Mobile App**: Native iOS/Android app with Cordova

---

## 📞 Support

For questions or issues:
- Review this documentation
- Check README.md for quick reference
- Inspect browser console for errors
- Test API endpoints directly
- Review CAP documentation: https://cap.cloud.sap/

---

## ✅ Checklist for Demo Presentation

Before your demo:
- [ ] Server running on port 4005
- [ ] UI loads without errors
- [ ] Test one complete pick workflow
- [ ] Dashboard shows metrics
- [ ] History tab displays data
- [ ] Reset button works
- [ ] Prepare 2-3 bin IDs to demo (BIN-A01, BIN-B01, BIN-C01)
- [ ] Know how many tasks seeded (10)
- [ ] Understand zone concept (3 zones)
- [ ] Can explain priority system
- [ ] Ready to show scanner feature
- [ ] Have this documentation open for reference

---

## 🏆 Project Highlights for Resume

**Technologies:**
- SAP Cloud Application Programming (CAP) Model
- SAP UI5 / Fiori
- Node.js
- OData V4
- H2 Database
- CDS (Core Data Services)

**Skills Demonstrated:**
- Full-stack development
- Enterprise application architecture
- RESTful API design
- Warehouse management domain knowledge
- Responsive UI/UX design
- Performance optimization
- Real-time data processing

**Business Value:**
- Improved warehouse productivity
- Reduced picking errors
- Real-time visibility into operations
- Data-driven decision making

---

**End of Documentation**

*Version: 1.0*  
*Last Updated: February 22, 2026*  
*Project: Vision-Pick EWM System*
