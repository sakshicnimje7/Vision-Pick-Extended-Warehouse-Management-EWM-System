package com.visionpick.taskservice;

import com.sap.cds.ql.CdsName;
import com.sap.cds.services.cds.ApplicationService;
import com.sap.cds.services.cds.CqnService;
import com.sap.cds.services.cds.RemoteService;
import java.lang.Boolean;
import java.lang.String;
import javax.annotation.processing.Generated;

@Generated(
    value = "cds-maven-plugin",
    date = "2026-03-30T17:51:36.810009800Z",
    comments = "com.sap.cds:cds-maven-plugin:3.5.0 / com.sap.cds:cds4j-api:3.5.0"
)
@CdsName(TaskService_.CDS_NAME)
public interface TaskService extends CqnService {
  @CdsName(ConfirmPickContext.CDS_NAME)
  Boolean confirmPick(@CdsName(ConfirmPickContext.TASK_ID) String taskId);

  @CdsName(GetNextBestTaskContext.CDS_NAME)
  Tasks getNextBestTask(@CdsName(GetNextBestTaskContext.CURRENT_BIN_ID) String currentBinId);

  interface Application extends ApplicationService, TaskService {
  }

  interface Remote extends RemoteService, TaskService {
  }
}
