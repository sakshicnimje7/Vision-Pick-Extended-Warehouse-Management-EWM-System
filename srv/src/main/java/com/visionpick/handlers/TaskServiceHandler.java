package com.visionpick.handlers;

import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import org.springframework.stereotype.Component;

import com.sap.cds.services.handler.EventHandler;
import com.sap.cds.services.handler.annotations.On;
import com.sap.cds.services.handler.annotations.ServiceName;

import com.sap.cds.Result;
import com.sap.cds.ql.Select;
import com.sap.cds.ql.Update;
import com.sap.cds.services.persistence.PersistenceService;

import com.visionpick.taskservice.Bins;
import com.visionpick.taskservice.Bins_;
import com.visionpick.taskservice.ConfirmPickContext;
import com.visionpick.taskservice.GetNextBestTaskContext;
import com.visionpick.taskservice.TaskService_;
import com.visionpick.taskservice.Tasks;
import com.visionpick.taskservice.Tasks_;

@Component
@ServiceName(TaskService_.CDS_NAME)
public class TaskServiceHandler implements EventHandler {

    private static final String STATUS_OPEN = "OPEN";
    private static final String STATUS_COMPLETED = "COMPLETED";
    private static final String TASKS_ENTITY = Tasks_.CDS_NAME;

    private final PersistenceService db;

    public TaskServiceHandler(PersistenceService db) {
        this.db = db;
    }

    /**
     * Action to calculate the "Next Best Task" based on the worker's current bin location.
     * Realistically this would use the coordinates or zone matching. For this simple showcase,
     * we match an OPEN task in the same zone, or just the first OPEN task available.
     */
    @On(event = GetNextBestTaskContext.CDS_NAME)
    public void getNextBestTask(GetNextBestTaskContext context) {
        String currentBinId = context.getCurrentBinId();
        if (currentBinId == null || currentBinId.isBlank()) {
            context.setResult(null);
            return;
        }
        
        // Find the worker's current bin to get its zone
        Optional<Bins> currentBinOpt = db.run(
            Select.from(Bins_.CDS_NAME)
                .columns(Bins.ZONE)
                .where(b -> b.get(Bins.ID).eq(currentBinId))
        ).first(Bins.class);
                                         
        if (currentBinOpt.isEmpty()) {
            context.setResult(null);
            return;
        }
        
        String zone = currentBinOpt.get().getZone();

        List<Bins> binsInZone = db.run(
            Select.from(Bins_.CDS_NAME)
                .columns(Bins.ID)
                .where(b -> b.get(Bins.ZONE).eq(zone))
        ).listOf(Bins.class);

        Set<String> zoneBinIds = new HashSet<>();
        for (Bins bin : binsInZone) {
            zoneBinIds.add(bin.getId());
        }

        List<Tasks> openTasksByPriority = db.run(
            Select.from(TASKS_ENTITY)
                .where(t -> t.get(Tasks.STATUS).eq(STATUS_OPEN))
                .orderBy(t -> t.get(Tasks.PRIORITY).asc())
        ).listOf(Tasks.class);

        // 1. Try to find an OPEN task in the exact same zone
        Optional<Tasks> taskInZone = openTasksByPriority.stream()
            .filter(task -> zoneBinIds.contains(task.getBinId()))
            .findFirst();

        if (taskInZone.isPresent()) {
            context.setResult(taskInZone.get());
            return;
        }

        // 2. Fallback: Find ANY OPEN task, ordered by priority
        Optional<Tasks> fallbackTask = openTasksByPriority.stream().findFirst();

        if (fallbackTask.isPresent()) {
            context.setResult(fallbackTask.get());
        } else {
            // No tasks remaining
            context.setResult(null);
        }
    }

    @On(event = ConfirmPickContext.CDS_NAME)
    public void confirmPick(ConfirmPickContext context) {
        String taskId = context.getTaskId();
        if (taskId == null || taskId.isBlank()) {
            context.setResult(false);
            return;
        }

        Result updateResult = db.run(
            Update.entity(TASKS_ENTITY)
                .data(Tasks.STATUS, STATUS_COMPLETED)
                .where(t -> t.get(Tasks.ID).eq(taskId).and(t.get(Tasks.STATUS).eq(STATUS_OPEN)))
        );

        context.setResult(updateResult.rowCount() > 0);
    }
}
