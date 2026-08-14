import { app, BrowserWindow, ipcMain, dialog } from 'electron';
import * as path from 'path';
import * as fs from 'fs';

let mainWindow: BrowserWindow | null = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    backgroundColor: '#050a14', // darkSlate
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;
  if (isDev) {
    // Attempt loading DevServer. In production / built packages, it loads from file.
    mainWindow.loadURL('http://localhost:5173').catch(() => {
      if (mainWindow) {
        mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
      }
    });
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// Select active path / open directory handler
ipcMain.handle('select-directory', async () => {
  if (!mainWindow) return null;
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openDirectory'],
  });
  if (result.canceled || result.filePaths.length === 0) {
    return null;
  }
  return result.filePaths[0];
});

// Settings storage configurations
const SETTINGS_FILE = path.join(app.getPath('userData'), 'gameforge_settings.json');

ipcMain.handle('load-settings', async () => {
  try {
    if (fs.existsSync(SETTINGS_FILE)) {
      const data = fs.readFileSync(SETTINGS_FILE, 'utf-8');
      return JSON.parse(data);
    }
  } catch (e) {
    console.error('Failed to load settings from storage', e);
  }
  
  // Return default API settings structure
  return {
    vramLimitGb: 8,
    executionMode: 'offline',
    apiProviders: [
      {
        id: 'openai',
        name: 'OpenAI',
        apiKey: '',
        baseUrl: 'https://api.openai.com/v1',
        modelName: 'gpt-4',
        status: 'inactive'
      },
      {
        id: 'stability',
        name: 'Stability AI',
        apiKey: '',
        baseUrl: 'https://api.stability.ai/v1',
        modelName: 'stable-diffusion-xl-1024-v1-0',
        status: 'inactive'
      },
      {
        id: 'replicate',
        name: 'Replicate',
        apiKey: '',
        baseUrl: 'https://api.replicate.com/v1',
        modelName: 'stability-ai/sdxl',
        status: 'inactive'
      }
    ]
  };
});

ipcMain.handle('save-settings', async (_, settings) => {
  try {
    fs.writeFileSync(SETTINGS_FILE, JSON.stringify(settings, null, 2), 'utf-8');
    return { success: true };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
});
