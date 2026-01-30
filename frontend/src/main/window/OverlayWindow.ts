import { BrowserWindow, BrowserWindowConstructorOptions, screen, app } from 'electron';
import * as path from 'path';
import { BaseWindow } from './BaseWindow';
import { APP_CONFIG } from '../config/app.config';

export class OverlayWindow extends BaseWindow {
  constructor() {
    const primaryDisplay = screen.getPrimaryDisplay();
    const { width: screenWidth, height: screenHeight } = primaryDisplay.workAreaSize;

    // Get correct paths for production vs development
    const isDev = process.env.NODE_ENV === 'development';
    const appPath = app.getAppPath();
    const preloadPath = isDev
      ? path.join(__dirname, '../preload/index.js')
      : path.join(appPath, 'out/preload/index.js');
    const iconPath = isDev
      ? path.join(__dirname, '../../resources/icon.png')
      : path.join(appPath, 'resources/icon.png');

    const options: BrowserWindowConstructorOptions = {
      width: APP_CONFIG.OVERLAY_WINDOW.width,
      height: APP_CONFIG.OVERLAY_WINDOW.height,
      minWidth: 360,
      minHeight: 420,
      x: screenWidth - APP_CONFIG.OVERLAY_WINDOW.width - 20,
      y: 20,
      show: false,
      frame: false,
      transparent: true,
      alwaysOnTop: true,
      skipTaskbar: true, // Not visible in taskbar
      resizable: true,
      icon: iconPath,
      webPreferences: {
        preload: preloadPath,
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: false,
        webSecurity: true,
        // Disable background throttling to prevent GPU process issues
        backgroundThrottling: false,
      },
    };

    super(options);
  }

  async create(): Promise<void> {
    this.window = new BrowserWindow(this.options);

    // Load overlay specific page
    const isDev = process.env.NODE_ENV === 'development';
    
    if (process.env.ELECTRON_RENDERER_URL) {
      await this.window.loadURL(`${process.env.ELECTRON_RENDERER_URL}#overlay`);
    } else {
      const appPath = app.getAppPath();
      const htmlPath = isDev
        ? path.join(__dirname, '../renderer/index.html')
        : path.join(appPath, 'out/renderer/index.html');
      
      try {
        await this.window.loadFile(htmlPath, { hash: 'overlay' });
      } catch (error) {
        console.error('Failed to load overlay HTML:', error);
        const altPath = path.join(appPath, 'renderer/index.html');
        await this.window.loadFile(altPath, { hash: 'overlay' });
      }
    }

    // Keep window always on top
    this.window.setAlwaysOnTop(true, 'screen-saver');

    this.window.on('closed', () => {
      this.window = null;
    });
  }
}

