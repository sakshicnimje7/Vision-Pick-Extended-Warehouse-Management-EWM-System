package com.visionpick.taskservice;

import com.sap.cds.services.EventContext;
import com.sap.cds.services.EventName;
import java.lang.String;
import javax.annotation.processing.Generated;

@EventName("getNextBestTask")
@Generated(
    value = "cds-maven-plugin",
    date = "2026-03-30T17:51:36.810009800Z",
    comments = "com.sap.cds:cds-maven-plugin:3.5.0 / com.sap.cds:cds4j-api:3.5.0"
)
public interface GetNextBestTaskContext extends EventContext {
  String CURRENT_BIN_ID = "currentBinId";

  String CDS_NAME = "getNextBestTask";

  String getCurrentBinId();

  void setCurrentBinId(String currentBinId);

  void setResult(Tasks result);

  Tasks getResult();

  static GetNextBestTaskContext create() {
    return EventContext.create(GetNextBestTaskContext.class, null);
  }
}
