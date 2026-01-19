import { app, BrowserWindow } from 'electron';
import path from 'path';
import { setupIPCHandlers, cleanupIPCHandlers } from './ipc-handlers';
import { logger } from './services/logger';

// Load environment variables
import dotenv from 'dotenv';
dotenv.config();

// Disable hardware acceleration for better compatibility
app.disableHardwareAcceleration();

// Log application start
logger.info('Main', 'Application starting', {
  version: app.getVersion(),
  platform: process.platform,
  electron: process.versions.electron,
  node: process.versions.node,
});

let mainWindow: BrowserWindow | null = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 1024,
    minHeight: 600,
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.js'),
      nodeIntegration: false,
      contextIsolation: true,
    },
    backgroundColor: '#0a0e27',
    show: false,
  });

  // Show window when ready to avoid visual flash
  mainWindow.once('ready-to-show', () => {
    mainWindow?.show();
    logger.info('Main', 'Main window shown');
  });

  // Load the app
  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../../dist/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  logger.info('Main', 'App ready event received');

  // Initialize IPC handlers with Riot API key
  const apiKey = process.env.RIOT_API_KEY;
  if (!apiKey || apiKey === 'RGAPI-your-api-key-here') {
    logger.warn('Main', 'Riot API key not configured!', {
      message: 'Please add RIOT_API_KEY to your .env file',
      url: 'https://developer.riotgames.com/',
    });
  } else {
    try {
      setupIPCHandlers(apiKey);
      logger.info('Main', 'Riot API handlers initialized successfully');
    } catch (error) {
      logger.error('Main', 'Failed to initialize Riot API handlers', error);
    }
  }

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  logger.info('Main', 'All windows closed');
  cleanupIPCHandlers();
  if (process.platform !== 'darwin') {
    logger.info('Main', 'Application quitting');
    app.quit();
  }
});

// Handle uncaught errors
process.on('uncaughtException', (error) => {
  logger.fatal('Process', 'Uncaught exception', error);
  console.error('Uncaught Exception:', error);
});

process.on('unhandledRejection', (reason, promise) => {
  logger.fatal('Process', 'Unhandled promise rejection', {
    reason,
    promise,
  });
  console.error('Unhandled Rejection:', reason);
});
