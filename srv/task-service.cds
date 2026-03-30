using visionpick from '../db/schema';

@path: 'task'
service TaskService {
    entity Bins as projection on visionpick.Bins;
    entity Tasks as projection on visionpick.Tasks;
    entity TaskHistory as projection on visionpick.TaskHistory;
    entity Users as projection on visionpick.Users;

    // Action to calculate the next best task based on scanner location
    action getNextBestTask(currentBinId: String, userId: String) returns Tasks;
    
    // Action to confirm pick 
    action confirmPick(taskId: UUID, userId: String) returns Boolean;

    // Action to reset all tasks to OPEN for demo/testing
    action resetData() returns { message: String };

    // Action to get performance metrics
    action getDashboardMetrics(userId: String) returns {
        totalTasks: Integer;
        completedToday: Integer;
        openTasks: Integer;
        avgCompletionTime: Integer;
        tasksPerHour: Decimal(10,2);
    };

    // Action for user login/session
    action loginUser(userId: String) returns Users;
}
