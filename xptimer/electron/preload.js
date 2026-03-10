const { contextBridge } = require("electron");

contextBridge.exposeInMainWorld("xpTimer", {
  version: "1.0",
});
