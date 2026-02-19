const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");
const fs = require("fs");

let DATA_PATH;

function getDataPath() {
  if (!DATA_PATH) {
    DATA_PATH = path.join(app.getPath("userData"), "tasks.json");
  }
  return DATA_PATH;
}

function loadTasks() {
  try {
    if (fs.existsSync(getDataPath())) {
      return JSON.parse(fs.readFileSync(getDataPath(), "utf-8"));
    }
  } catch (e) {
    console.error("Failed to load tasks:", e);
  }
  return null;
}

function saveTasks(tasks) {
  try {
    fs.writeFileSync(getDataPath(), JSON.stringify(tasks, null, 2), "utf-8");
    return true;
  } catch (e) {
    console.error("Failed to save tasks:", e);
    return false;
  }
}

function deleteTasks() {
  try {
    if (fs.existsSync(getDataPath())) {
      fs.unlinkSync(getDataPath());
    }
    return true;
  } catch (e) {
    console.error("Failed to delete tasks:", e);
    return false;
  }
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    titleBarStyle: "hiddenInset",
    backgroundColor: "#0a0a1a",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  // In dev, load from Vite dev server; in prod, load built files
  if (process.env.VITE_DEV_SERVER_URL) {
    win.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    win.loadFile(path.join(__dirname, "../dist/index.html"));
  }
}

// IPC handlers for storage
ipcMain.handle("storage:get", (_event, key) => {
  const data = loadTasks();
  return data ? { value: JSON.stringify(data) } : null;
});

ipcMain.handle("storage:set", (_event, key, value) => {
  const tasks = JSON.parse(value);
  return saveTasks(tasks);
});

ipcMain.handle("storage:delete", (_event, key) => {
  return deleteTasks();
});

app.whenReady().then(createWindow);

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
