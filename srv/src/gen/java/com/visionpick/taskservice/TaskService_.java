package com.visionpick.taskservice;

import com.sap.cds.ql.CdsName;
import java.lang.Class;
import java.lang.String;
import javax.annotation.processing.Generated;

@Generated(
    value = "cds-maven-plugin",
    date = "2026-03-30T17:51:36.810009800Z",
    comments = "com.sap.cds:cds-maven-plugin:3.5.0 / com.sap.cds:cds4j-api:3.5.0"
)
@CdsName("TaskService")
public interface TaskService_ {
  String CDS_NAME = "TaskService";

  Class<Tasks_> TASKS = Tasks_.class;

  Class<Bins_> BINS = Bins_.class;
}
