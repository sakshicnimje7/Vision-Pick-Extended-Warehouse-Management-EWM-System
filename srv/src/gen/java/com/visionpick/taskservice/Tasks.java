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

@CdsName("TaskService.Tasks")
@Generated(
    value = "cds-maven-plugin",
    date = "2026-03-30T17:51:36.810009800Z",
    comments = "com.sap.cds:cds-maven-plugin:3.5.0 / com.sap.cds:cds4j-api:3.5.0"
)
public interface Tasks extends CdsData {
  String ID = "ID";

  String BIN = "bin";

  String BIN_ID = "bin_ID";

  String PRODUCT = "product";

  String QUANTITY = "quantity";

  String STATUS = "status";

  String PRIORITY = "priority";

  @CdsName(ID)
  String getId();

  @CdsName(ID)
  void setId(String id);

  Bins getBin();

  void setBin(Map<String, ?> bin);

  @CdsName(BIN_ID)
  String getBinId();

  @CdsName(BIN_ID)
  void setBinId(String binId);

  String getProduct();

  void setProduct(String product);

  Integer getQuantity();

  void setQuantity(Integer quantity);

  String getStatus();

  void setStatus(String status);

  Integer getPriority();

  void setPriority(Integer priority);

  Tasks_ ref();

  static Tasks create() {
    return Struct.create(Tasks.class);
  }

  static Tasks of(Map<String, Object> map) {
    return Struct.access(map).as(Tasks.class);
  }

  static Tasks create(String id) {
    Map<String, Object> keys = new HashMap<>();
    keys.put(ID, id);
    return Struct.access(keys).as(Tasks.class);
  }
}
