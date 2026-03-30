package com.visionpick.taskservice;

import com.sap.cds.CdsData;
import com.sap.cds.Struct;
import com.sap.cds.ql.CdsName;
import java.lang.Integer;
import java.lang.Object;
import java.lang.String;
import java.util.HashMap;
import java.util.Map;
import javax.annotation.processing.Generated;

@CdsName("TaskService.Bins")
@Generated(
    value = "cds-maven-plugin",
    date = "2026-03-30T17:51:36.810009800Z",
    comments = "com.sap.cds:cds-maven-plugin:3.5.0 / com.sap.cds:cds4j-api:3.5.0"
)
public interface Bins extends CdsData {
  String ID = "ID";

  String ZONE = "zone";

  String AISLE = "aisle";

  String X_COORD = "x_coord";

  String Y_COORD = "y_coord";

  @CdsName(ID)
  String getId();

  @CdsName(ID)
  void setId(String id);

  String getZone();

  void setZone(String zone);

  String getAisle();

  void setAisle(String aisle);

  @CdsName(X_COORD)
  Integer getXCoord();

  @CdsName(X_COORD)
  void setXCoord(Integer xCoord);

  @CdsName(Y_COORD)
  Integer getYCoord();

  @CdsName(Y_COORD)
  void setYCoord(Integer yCoord);

  Bins_ ref();

  static Bins create() {
    return Struct.create(Bins.class);
  }

  static Bins of(Map<String, Object> map) {
    return Struct.access(map).as(Bins.class);
  }

  static Bins create(String id) {
    Map<String, Object> keys = new HashMap<>();
    keys.put(ID, id);
    return Struct.access(keys).as(Bins.class);
  }
}
