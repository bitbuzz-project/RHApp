"use strict";
const electron = require("electron");
electron.contextBridge.exposeInMainWorld("api", {
  getPersonnel: () => electron.ipcRenderer.invoke("get-personnel"),
  importExcel: () => electron.ipcRenderer.invoke("import-excel")
});
