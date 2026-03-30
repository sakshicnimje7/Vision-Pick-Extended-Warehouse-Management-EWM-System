namespace visionpick;

entity Bins {
    key ID          : String(50);
        zone        : String(20);
        aisle       : String(10);
        x_coord     : Integer; // used conceptually to calculate distance
        y_coord     : Integer;
        capacity    : Integer default 100; // Storage capacity
        currentLoad : Integer default 0;   // Current utilization
}

entity Tasks {
    key ID           : UUID;
        bin          : Association to Bins;
        taskType     : String(20) default 'PICK'; // PICK, PUT_AWAY, REPLENISHMENT, CYCLE_COUNT
        product      : String(100);
        sku          : String(50); // Material/SKU number
        quantity     : Integer;
        uom          : String(10) default 'EA'; // EA (Each), CS (Case), PL (Pallet)
        status       : String(20) default 'OPEN'; // OPEN, IN_PROGRESS, COMPLETED
        priority     : Integer default 2; // 1-High, 2-Medium, 3-Low
        createdAt    : Timestamp;
        startedAt    : Timestamp;
        completedAt  : Timestamp;
        completedBy  : String(100); // User/Worker ID
        sourceBin    : String(50); // For PUT_AWAY tasks
        destBin      : String(50);  // Destination bin for transfers
}

entity TaskHistory {
    key ID           : UUID;
        taskID       : UUID;
        bin_ID       : String(50);
        taskType     : String(20);
        product      : String(100);
        sku          : String(50);
        quantity     : Integer;
        uom          : String(10);
        completedBy  : String(100);
        completedAt  : Timestamp;
        duration     : Integer; // Duration in seconds
}

entity Users {
    key ID       : String(50);
        name     : String(100);
        role     : String(50); // PICKER, MANAGER, SUPERVISOR
        zone     : String(20); // Assigned zone
        active   : Boolean default true;
}

