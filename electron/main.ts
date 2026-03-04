import { app, BrowserWindow, ipcMain, dialog } from 'electron'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import fs from 'node:fs'

const require = createRequire(import.meta.url)
const __dirname = path.dirname(fileURLToPath(import.meta.url))

// XLSX est sécurisé (pas de module natif bloquant)
const XLSX = require('xlsx')

process.env.APP_ROOT = path.join(__dirname, '..')

export const VITE_DEV_SERVER_URL = process.env['VITE_DEV_SERVER_URL']
export const MAIN_DIST = path.join(process.env.APP_ROOT, 'dist-electron')
export const RENDERER_DIST = path.join(process.env.APP_ROOT, 'dist')

process.env.VITE_PUBLIC = VITE_DEV_SERVER_URL ? path.join(process.env.APP_ROOT, 'public') : RENDERER_DIST

let win: BrowserWindow | null

/**
 * Chemin vers la base de données JSON située dans le dossier AppData/Local de l'utilisateur.
 * Cela garantit que les données persistent après les mises à jour.
 */
const DATA_PATH = path.join(app.getPath('userData'), 'rh_database.json');

// --- LOGIQUE DE PERSISTANCE JSON ---

/**
 * Lit la base de données et retourne un objet structuré.
 * Si le fichier n'existe pas, retourne une liste vide.
 */
function readDatabase() {
  try {
    if (!fs.existsSync(DATA_PATH)) {
      return { personnel: [] };
    }
    const content = fs.readFileSync(DATA_PATH, 'utf-8');
    return JSON.parse(content);
  } catch (error) {
    console.error("Erreur lecture BDD:", error);
    return { personnel: [] };
  }
}

/**
 * Enregistre l'objet global dans le fichier JSON.
 */
function saveDatabase(data: any) {
  try {
    fs.writeFileSync(DATA_PATH, JSON.stringify(data, null, 2), 'utf-8');
  } catch (error) {
    console.error("Erreur sauvegarde BDD:", error);
  }
}

// --- INITIALISATION DE L'INTERFACE ---

function createWindow() {
  win = new BrowserWindow({
    width: 1300,
    height: 900,
    title: "RH Faculté Hassan 1er - Settat",
    icon: path.join(process.env.VITE_PUBLIC, 'electron-vite.svg'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.mjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  if (VITE_DEV_SERVER_URL) {
    win.loadURL(VITE_DEV_SERVER_URL)
  } else {
    win.loadFile(path.join(RENDERER_DIST, 'index.html'))
  }
}

// --- GESTIONNAIRES DE COMMUNICATION (IPC) ---

/**
 * 1. Récupérer tout le personnel pour l'affichage du Dashboard.
 */
ipcMain.handle('get-personnel', () => {
  const db = readDatabase();
  return db.personnel;
});

/**
 * 2. Importer un fichier Excel et fusionner toutes ses feuilles (prof + foncionner).
 */
ipcMain.handle('import-excel', async () => {
  const { canceled, filePaths } = await dialog.showOpenDialog({
    properties: ['openFile'],
    filters: [{ name: 'Excel', extensions: ['xlsx', 'xls'] }]
  });

  if (canceled) return { success: false, message: "Annulé" };

  try {
    const workbook = XLSX.readFile(filePaths[0]);
    let allPersonnel: any[] = [];

    // On parcourt chaque onglet du fichier Excel envoyé par l'utilisateur
    workbook.SheetNames.forEach(sheetName => {
      const worksheet = workbook.Sheets[sheetName];
      const data = XLSX.utils.sheet_to_json(worksheet);
      
      // On normalise le nom de la source pour le filtrage côté React
      const normalizedSource = sheetName.toLowerCase().includes('prof') ? 'prof' : 'foncionner';
      
      const taggedData = data.map((row: any) => ({
        ...row,
        source_feuille: normalizedSource
      }));
      
      allPersonnel = [...allPersonnel, ...taggedData];
    });

    // On enregistre les données dans la structure { personnel: [...] }
    saveDatabase({ personnel: allPersonnel });

    return { success: true, count: allPersonnel.length };
  } catch (error: any) {
    console.error("Erreur import:", error);
    return { success: false, message: error.message };
  }
});

/**
 * 3. Mettre à jour les informations d'un agent spécifique via son PPR.
 */
ipcMain.handle('update-agent', async (_event, updatedAgent) => {
  try {
    const db = readDatabase();
    const index = db.personnel.findIndex((a: any) => a.PPR === updatedAgent.PPR);
    
    if (index !== -1) {
      db.personnel[index] = updatedAgent;
      saveDatabase(db);
      return { success: true };
    }
    return { success: false, message: "Agent non trouvé" };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
});

/**
 * 4. Supprimer un agent de la base de données.
 */
ipcMain.handle('delete-agent', async (_event, ppr) => {
  try {
    const db = readDatabase();
    db.personnel = db.personnel.filter((a: any) => a.PPR !== ppr);
    saveDatabase(db);
    return { success: true };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
});

// --- CYCLE DE VIE ---

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
    win = null
  }
})

app.whenReady().then(createWindow)