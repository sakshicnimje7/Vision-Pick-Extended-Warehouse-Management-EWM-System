package com.visionpick.taskservice;

import com.sap.cds.ql.CdsName;
import com.sap.cds.ql.ElementRef;
import com.sap.cds.ql.StructuredType;
import com.sap.cds.ql.cqn.CqnPredicate;
import java.lang.Integer;
import java.lang.String;
import java.util.function.Function;
import javax.annotation.processing.Generated;

@CdsName("TaskService.Tasks")
@Generated(
    value = "cds-maven-plugin",
    date = "2026-03-30T17:51:36.810009800Z",
    comments = "com.sap.cds:cds-maven-plugin:3.5.0 / com.sap.cds:cds4j-api:3.5.0"
)
public interface Tasks_ extends StructuredType<Tasks_> {
  String ID = "ID";

  String BIN_ID = "bin_ID";

  String CDS_NAME = "TaskService.Tasks";

  @CdsName(ID)
  ElementRef<String> ID();

  Bins_ bin();

  Bins_ bin(Function<Bins_, CqnPredicate> filter);

  @CdsName(BIN_ID)
  ElementRef<String> bin_ID();

  ElementRef<String> product();

  ElementRef<Integer> quantity();

  ElementRef<String> status();

  ElementRef<Integer> priority();
}
