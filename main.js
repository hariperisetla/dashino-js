// main.js
const { app, BrowserWindow, ipcMain, dialog } = require("electron");
const fs = require("fs");
const path = require("path");

let win;

const createWindow = () => {
  win = new BrowserWindow({
    width: 1000,
    height: 700,
    icon: path.join(__dirname, "assets", "dashino-logo.ico"),
    frame: false,
    titleBarStyle: "hidden",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      nodeIntegration: false, // ✅ disables Node.js in renderer
      contextIsolation: true, // ✅ required for `contextBridge`
    },
  });

  win.loadFile("index.html");
};

// Handle folder select
ipcMain.handle("dialog:selectFolder", async () => {
  const result = await dialog.showOpenDialog({
    properties: ["openDirectory"],
  });

  // If user selected a folder, return its path
  return result.canceled ? null : result.filePaths[0];
});

const dataFilePath = path.join(app.getPath("userData"), "repos.json");

ipcMain.handle("scan:projects", async (_event, folderPath) => {
  const subDirs = fs
    .readdirSync(folderPath, { withFileTypes: true })
    .filter((dirent) => dirent.isDirectory())
    .map((dirent) => dirent.name);

  const gitRepos = subDirs.filter((dir) =>
    fs.existsSync(path.join(folderPath, dir, ".git"))
  );

  const newProjects = gitRepos.map((name) => ({
    name,
    path: path.join(folderPath, name),
  }));

  // Load existing projects
  let existingProjects = [];
  if (fs.existsSync(dataFilePath)) {
    const content = fs.readFileSync(dataFilePath);
    existingProjects = JSON.parse(content);
  }

  // Merge and remove duplicates based on path
  const combined = [...existingProjects, ...newProjects];
  const uniqueProjects = Array.from(
    new Map(combined.map((p) => [p.path, p])).values()
  );

  // Save merged list
  fs.writeFileSync(dataFilePath, JSON.stringify(uniqueProjects, null, 2));

  return uniqueProjects;
});

ipcMain.handle("repos:load", () => {
  if (fs.existsSync(dataFilePath)) {
    const content = fs.readFileSync(dataFilePath);
    return JSON.parse(content);
  }
  return [];
});

// Window control handlers
ipcMain.on("window:minimize", () => {
  win.minimize();
});

ipcMain.on("window:toggleMaximize", () => {
  if (win.isMaximized()) {
    win.unmaximize();
  } else {
    win.maximize();
  }
});

ipcMain.on("window:close", () => {
  win.close();
});

if (require("electron-squirrel-startup")) app.quit();

app.whenReady().then(createWindow);
