package com.visionpick.taskservice;

import com.sap.cds.ql.CdsName;
import com.sap.cds.ql.ElementRef;
import com.sap.cds.ql.StructuredType;
import java.lang.Integer;
import java.lang.String;
import javax.annotation.processing.Generated;

@CdsName("TaskService.Bins")
@Generated(
    value = "cds-maven-plugin",
    date = "2026-03-30T17:51:36.810009800Z",
    comments = "com.sap.cds:cds-maven-plugin:3.5.0 / com.sap.cds:cds4j-api:3.5.0"
)
public interface Bins_ extends StructuredType<Bins_> {
  String ID = "ID";

  String X_COORD = "x_coord";

  String Y_COORD = "y_coord";

  String CDS_NAME = "TaskService.Bins";

  @CdsName(ID)
  ElementRef<String> ID();

  ElementRef<String> zone();

  ElementRef<String> aisle();

  @CdsName(X_COORD)
  ElementRef<Integer> x_coord();

  @CdsName(Y_COORD)
  ElementRef<Integer> y_coord();
}
