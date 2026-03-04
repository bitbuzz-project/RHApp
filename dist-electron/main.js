import { app, ipcMain, dialog, BrowserWindow } from "electron";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import path from "node:path";
import fs from "node:fs";
const require$1 = createRequire(import.meta.url);
const __dirname$1 = path.dirname(fileURLToPath(import.meta.url));
const XLSX = require$1("xlsx");
process.env.APP_ROOT = path.join(__dirname$1, "..");
const VITE_DEV_SERVER_URL = process.env["VITE_DEV_SERVER_URL"];
const MAIN_DIST = path.join(process.env.APP_ROOT, "dist-electron");
const RENDERER_DIST = path.join(process.env.APP_ROOT, "dist");
process.env.VITE_PUBLIC = VITE_DEV_SERVER_URL ? path.join(process.env.APP_ROOT, "public") : RENDERER_DIST;
let win;
const DATA_PATH = path.join(app.getPath("userData"), "rh_database.json");
function readDatabase() {
  try {
    if (!fs.existsSync(DATA_PATH)) {
      return { personnel: [] };
    }
    const content = fs.readFileSync(DATA_PATH, "utf-8");
    return JSON.parse(content);
  } catch (error) {
    console.error("Erreur lecture BDD:", error);
    return { personnel: [] };
  }
}
function saveDatabase(data) {
  try {
    fs.writeFileSync(DATA_PATH, JSON.stringify(data, null, 2), "utf-8");
  } catch (error) {
    console.error("Erreur sauvegarde BDD:", error);
  }
}
function createWindow() {
  win = new BrowserWindow({
    width: 1300,
    height: 900,
    title: "RH Faculté Hassan 1er - Settat",
    icon: path.join(process.env.VITE_PUBLIC, "electron-vite.svg"),
    webPreferences: {
      preload: path.join(__dirname$1, "preload.mjs"),
      contextIsolation: true,
      nodeIntegration: false
    }
  });
  if (VITE_DEV_SERVER_URL) {
    win.loadURL(VITE_DEV_SERVER_URL);
  } else {
    win.loadFile(path.join(RENDERER_DIST, "index.html"));
  }
}
ipcMain.handle("get-personnel", () => {
  const db = readDatabase();
  return db.personnel;
});
ipcMain.handle("import-excel", async () => {
  const { canceled, filePaths } = await dialog.showOpenDialog({
    properties: ["openFile"],
    filters: [{ name: "Excel", extensions: ["xlsx", "xls"] }]
  });
  if (canceled) return { success: false, message: "Annulé" };
  try {
    const workbook = XLSX.readFile(filePaths[0]);
    let allPersonnel = [];
    workbook.SheetNames.forEach((sheetName) => {
      const worksheet = workbook.Sheets[sheetName];
      const data = XLSX.utils.sheet_to_json(worksheet);
      const normalizedSource = sheetName.toLowerCase().includes("prof") ? "prof" : "foncionner";
      const taggedData = data.map((row) => ({
        ...row,
        source_feuille: normalizedSource
      }));
      allPersonnel = [...allPersonnel, ...taggedData];
    });
    saveDatabase({ personnel: allPersonnel });
    return { success: true, count: allPersonnel.length };
  } catch (error) {
    console.error("Erreur import:", error);
    return { success: false, message: error.message };
  }
});
ipcMain.handle("update-agent", async (_event, updatedAgent) => {
  try {
    const db = readDatabase();
    const index = db.personnel.findIndex((a) => a.PPR === updatedAgent.PPR);
    if (index !== -1) {
      db.personnel[index] = updatedAgent;
      saveDatabase(db);
      return { success: true };
    }
    return { success: false, message: "Agent non trouvé" };
  } catch (error) {
    return { success: false, message: error.message };
  }
});
ipcMain.handle("delete-agent", async (_event, ppr) => {
  try {
    const db = readDatabase();
    db.personnel = db.personnel.filter((a) => a.PPR !== ppr);
    saveDatabase(db);
    return { success: true };
  } catch (error) {
    return { success: false, message: error.message };
  }
});
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
    win = null;
  }
});
app.whenReady().then(createWindow);
export {
  MAIN_DIST,
  RENDERER_DIST,
  VITE_DEV_SERVER_URL
};
