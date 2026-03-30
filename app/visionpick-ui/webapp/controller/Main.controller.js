sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/m/MessageBox"
],
    function (Controller, JSONModel, MessageToast, MessageBox) {
        "use strict";

        return Controller.extend("com.visionpick.ui.controller.Main", {
            onInit: function () {
                this.html5QrcodeScanner = null;

                // Create a local JSON model for view state
                const oViewModel = new JSONModel({
                    nextTask: null,
                    lastBinId: "",
                    currentUser: {
                        ID: "DEMO_USER",
                        name: "Demo Worker",
                        role: "PICKER",
                        zone: ""
                    },
                    metrics: {
                        totalTasks: 0,
                        completedToday: 0,
                        openTasks: 0,
                        avgCompletionTime: 0,
                        tasksPerHour: 0
                    }
                });
                this.getView().setModel(oViewModel, "localModel");

                // Initialize user profile (don't block app initialization)
                setTimeout(() => {
                    this._initializeUser();
                }, 100);
            },

            _initializeUser: function () {
                try {
                    const oModel = this.getView().getModel();
                    if (!oModel) {
                        console.log("Model not yet available");
                        return;
                    }
                    
                    const oAction = oModel.bindContext("/loginUser(...)");
                    oAction.setParameter("userId", "DEMO_USER");

                    oAction.execute().then(() => {
                        const oUser = oAction.getBoundContext().getObject();
                        if (oUser) {
                            this.getView().getModel("localModel").setProperty("/currentUser", oUser);
                        }
                    }).catch((oError) => {
                        console.log("Could not load user profile:", oError);
                    });
                } catch (oError) {
                    console.log("Error initializing user:", oError);
                }
            },

            onExit: function () {
                if (this.html5QrCode) {
                    this.html5QrCode.stop().catch(function () {
                        return;
                    });
                }
            },

            onTabSelect: function (oEvent) {
                const sKey = oEvent.getParameter("key");
                
                if (sKey === "dashboard") {
                    this._loadDashboardMetrics();
                } else if (sKey === "history") {
                    this.getView().getModel().refresh(true);
                }
            },

            onUserPress: function () {
                const oViewModel = this.getView().getModel("localModel");
                const oCurrentUser = oViewModel.getProperty("/currentUser");
                
                MessageBox.information(
                    `User: ${oCurrentUser.name}\nRole: ${oCurrentUser.role}\nZone: ${oCurrentUser.zone || 'All Zones'}`,
                    { title: "User Information" }
                );
            },

            _loadDashboardMetrics: function () {
                const oModel = this.getView().getModel();
                const oViewModel = this.getView().getModel("localModel");
                const sUserId = oViewModel.getProperty("/currentUser/ID");

                const oAction = oModel.bindContext("/getDashboardMetrics(...)");
                oAction.setParameter("userId", sUserId);

                this._setBusy(true);
                oAction.execute().then(() => {
                    this._setBusy(false);
                    const oMetrics = oAction.getBoundContext().getObject();
                    oViewModel.setProperty("/metrics", oMetrics);
                }).catch(() => {
                    this._setBusy(false);
                    MessageToast.show("Error loading dashboard metrics");
                });
            },

            onRefreshMetrics: function () {
                this._loadDashboardMetrics();
                MessageToast.show("Metrics refreshed");
            },

            onStartScan: function () {
                this.getView().byId("scanButton").setVisible(false);
                this.getView().byId("stopScanButton").setVisible(true);

                // Initialize html5-qrcode
                if (!this.html5QrCode) {
                    this.html5QrCode = new Html5Qrcode("reader");
                }

                const config = { fps: 10, qrbox: { width: 250, height: 250 } };

                this.html5QrCode.start({ facingMode: "environment" }, config,
                    (decodedText) => {
                        // Success callback
                        this.onStopScan(); // Stop scanner on success
                        const sBinId = this._normalizeBinId(decodedText);
                        if (!sBinId) {
                            MessageToast.show("Scanned value does not contain a valid bin ID.");
                            return;
                        }
                        this.getView().byId("manualBinInput").setValue(sBinId);
                        MessageToast.show("Scanned Bin: " + sBinId);
                        this._fetchNextBestTask(sBinId);
                    },
                    function () {
                        // Parse errors - typically ignore
                    })
                    .catch(err => {
                        MessageToast.show("Error starting camera: " + err);
                        this.onStopScan();
                    });
            },

            onStopScan: function () {
                if (this.html5QrCode) {
                    this.html5QrCode.stop().then(() => {
                        this.getView().byId("scanButton").setVisible(true);
                        this.getView().byId("stopScanButton").setVisible(false);
                    }).catch(err => {
                        console.log("Failed to stop scanner", err);
                    });
                }
            },

            onManualSubmit: function () {
                const oInput = this.getView().byId("manualBinInput");
                const sBinId = this._normalizeBinId(oInput.getValue());

                if (!sBinId) {
                    MessageToast.show("Please enter a valid Bin ID (e.g. BIN-A01)");
                    return;
                }

                oInput.setValue(sBinId);
                this._fetchNextBestTask(sBinId);
            },

            _normalizeBinId: function (sValue) {
                if (!sValue) return "";

                const sUpper = String(sValue).trim().toUpperCase();
                const aMatch = sUpper.match(/BIN-[A-Z0-9]+/);

                return aMatch ? aMatch[0] : sUpper;
            },

            _fetchNextBestTask: function (sBinId) {
                const oModel = this.getView().getModel();
                const oViewModel = this.getView().getModel("localModel");
                const oTaskCard = this.getView().byId("taskCard");
                const oNoTaskMessage = this.getView().byId("noTaskMessage");
                const sUserId = oViewModel.getProperty("/currentUser/ID");

                // Hide previous results
                oTaskCard.setVisible(false);
                oNoTaskMessage.setVisible(false);
                oViewModel.setProperty("/lastBinId", sBinId);

                // Call OData V4 Action "getNextBestTask"
                const oAction = oModel.bindContext("/getNextBestTask(...)");
                oAction.setParameter("currentBinId", sBinId);
                oAction.setParameter("userId", sUserId);

                this._setBusy(true);

                oAction.execute().then(function () {
                    this._setBusy(false);
                    const oResult = oAction.getBoundContext().getObject();

                    if (oResult?.ID) {
                        oViewModel.setProperty("/nextTask", oResult);
                        oTaskCard.setVisible(true);
                    } else {
                        oNoTaskMessage.setVisible(true);
                    }
                }.bind(this)).catch(function () {
                    this._setBusy(false);
                    MessageToast.show("Error retrieving task. Make sure the bin exists.");
                }.bind(this));
            },

            onConfirmPick: function () {
                const oView = this.getView();
                const oModel = oView.getModel();
                const oViewModel = oView.getModel("localModel");
                const oTask = oViewModel.getProperty("/nextTask");
                const sLastBinId = oViewModel.getProperty("/lastBinId");
                const sUserId = oViewModel.getProperty("/currentUser/ID");

                if (!oTask?.ID) {
                    MessageToast.show("No task selected to confirm.");
                    return;
                }

                const oAction = oModel.bindContext("/confirmPick(...)");
                oAction.setParameter("taskId", oTask.ID);
                oAction.setParameter("userId", sUserId);

                this._setBusy(true);
                oAction.execute().then(function () {
                    this._setBusy(false);
                    const oConfirmResult = oAction.getBoundContext().getObject();
                    const bConfirmed = oConfirmResult === true || oConfirmResult?.value === true;
                    if (bConfirmed === true) {
                        MessageToast.show("Pick confirmed successfully!");
                        oViewModel.setProperty("/nextTask", null);
                        oView.byId("taskCard").setVisible(false);
                        
                        // Auto-fetch next task from same bin
                        if (sLastBinId) {
                            oView.byId("manualBinInput").setValue(sLastBinId);
                            setTimeout(() => {
                                this._fetchNextBestTask(sLastBinId);
                            }, 500);
                        }
                    } else {
                        MessageToast.show("Task could not be confirmed.");
                    }
                }.bind(this)).catch(function () {
                    this._setBusy(false);
                    MessageToast.show("Error confirming pick.");
                }.bind(this));
            },

            _setBusy: function (bBusy) {
                if (bBusy) {
                    sap.ui.core.BusyIndicator.show(0);
                } else {
                    sap.ui.core.BusyIndicator.hide();
                }
            },

            onResetData: function () {
                MessageBox.confirm(
                    "This will reset all tasks to OPEN status and clear history. Continue?",
                    {
                        title: "Reset Demo Data",
                        onClose: (oAction) => {
                            if (oAction === MessageBox.Action.OK) {
                                this._performReset();
                            }
                        }
                    }
                );
            },

            _performReset: function () {
                this._setBusy(true);
                
                fetch("/odata/v4/task/resetData", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" }
                })
                .then(res => res.json())
                .then(data => {
                    this._setBusy(false);
                    MessageToast.show("All tasks reset to OPEN. Demo restarted!");
                    this.getView().getModel("localModel").setProperty("/nextTask", null);
                    this.getView().byId("taskCard").setVisible(false);
                    this.getView().byId("noTaskMessage").setVisible(false);
                    this.getView().byId("manualBinInput").setValue("");
                    
                    // Refresh OData model
                    this.getView().getModel().refresh(true);
                })
                .catch(err => {
                    this._setBusy(false);
                    MessageToast.show("Error resetting data: " + err.message);
                    console.error("Reset failed:", err);
                });
            }
        });
    });
