import { BrowserWindow, BrowserWindowConstructorOptions, app } from 'electron';
import * as path from 'path';
import { BaseWindow } from './BaseWindow';
import { APP_CONFIG } from '../config/app.config';

/**
 * Simple page window that opens a specific renderer page via ?page=<name>
 * Used for secondary windows like Settings / Logs to keep multi-window UX clear.
 */
export class PageWindow extends BaseWindow {
  private readonly page: string;

  constructor(page: string) {
    const isDev = process.env.NODE_ENV === 'development';
    const appPath = app.getAppPath();
    const preloadPath = isDev
      ? path.join(__dirname, '../preload/index.js')
      : path.join(appPath, 'out/preload/index.js');
    const iconPath = isDev
      ? path.join(__dirname, '../../resources/icon.png')
      : path.join(appPath, 'resources/icon.png');

    const options: BrowserWindowConstructorOptions = {
      width: APP_CONFIG.PAGE_WINDOW.width,
      height: APP_CONFIG.PAGE_WINDOW.height,
      minWidth: APP_CONFIG.PAGE_WINDOW.minWidth,
      minHeight: APP_CONFIG.PAGE_WINDOW.minHeight,
      show: false,
      title: `${APP_CONFIG.APP_NAME} - ${page}`,
      autoHideMenuBar: true,
      backgroundColor: '#0f172a',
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
    this.page = page;
  }

  async create(): Promise<void> {
    this.window = new BrowserWindow(this.options);

    const isDev = process.env.NODE_ENV === 'development';
    const appPath = app.getAppPath();

    // Load with explicit page query to keep renderer routing simple
    if (process.env.ELECTRON_RENDERER_URL) {
      await this.window.loadURL(`${process.env.ELECTRON_RENDERER_URL}?page=${this.page}`);
    } else {
      const htmlPath = isDev
        ? path.join(__dirname, '../renderer/index.html')
        : path.join(appPath, 'out/renderer/index.html');

      await this.window.loadFile(htmlPath, { search: `?page=${this.page}` });
    }

    this.window.once('ready-to-show', () => {
      this.show();
    });

    this.window.on('closed', () => {
      this.window = null;
    });
  }
}

