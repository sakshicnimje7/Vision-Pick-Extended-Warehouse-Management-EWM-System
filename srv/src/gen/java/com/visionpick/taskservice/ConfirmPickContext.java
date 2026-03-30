package com.visionpick.taskservice;

import com.sap.cds.services.EventContext;
import com.sap.cds.services.EventName;
import java.lang.Boolean;
import java.lang.String;
import javax.annotation.processing.Generated;

@EventName("confirmPick")
@Generated(
    value = "cds-maven-plugin",
    date = "2026-03-30T17:51:36.810009800Z",
    comments = "com.sap.cds:cds-maven-plugin:3.5.0 / com.sap.cds:cds4j-api:3.5.0"
)
public interface ConfirmPickContext extends EventContext {
  String TASK_ID = "taskId";

  String CDS_NAME = "confirmPick";

  String getTaskId();

  void setTaskId(String taskId);

  void setResult(Boolean result);

  Boolean getResult();

  static ConfirmPickContext create() {
    return EventContext.create(ConfirmPickContext.class, null);
  }
}
