import { app, BrowserWindow, Menu, ipcMain, shell } from "electron";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const devUrl = process.env.VITE_DEV_SERVER_URL;

const logFilePath = path.join(app.getPath("userData"), "xp-timer", "xp-timer.json");

function ensureLogFile() {
  fs.mkdirSync(path.dirname(logFilePath), { recursive: true });
  if (!fs.existsSync(logFilePath)) {
    fs.writeFileSync(logFilePath, JSON.stringify({ sessions: [], totalXp: 0 }, null, 2));
  }
}

function readState() {
  ensureLogFile();
  try {
    return JSON.parse(fs.readFileSync(logFilePath, "utf-8"));
  } catch (e) {
    return { sessions: [], totalXp: 0 };
  }
}

function writeState(state) {
  ensureLogFile();
  fs.writeFileSync(logFilePath, JSON.stringify(state, null, 2));
  return true;
}

function createMainWindow() {
  Menu.setApplicationMenu(null);
  const win = new BrowserWindow({
    width: 540,
    height: 600,
    resizable: false,
    title: "XP Timer",
    backgroundColor: "#050914",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
    },
  });

  if (devUrl) {
    win.loadURL(devUrl);
  } else {
    win.loadFile(path.join(__dirname, "../dist/index.html"));
  }
}

function createHistoryWindow() {
  const hw = new BrowserWindow({
    width: 820,
    height: 680,
    resizable: true,
    title: "XP Timer History",
    backgroundColor: "#050914",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
    },
  });
  if (devUrl) {
    hw.loadURL(devUrl + "#history");
  } else {
    hw.loadFile(path.join(__dirname, "../dist/index.html"), { hash: "history" });
  }
}

app.whenReady().then(() => {
  ipcMain.handle("read-state", () => readState());
  ipcMain.handle("write-state", (_e, state) => writeState(state));
  ipcMain.handle("open-logs-folder", () => {
    ensureLogFile();
    shell.showItemInFolder(logFilePath);
  });
  ipcMain.handle("open-history", () => {
    createHistoryWindow();
  });

  createMainWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createMainWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
