import { BrowserWindow, BrowserWindowConstructorOptions, Tray, Menu, nativeImage, app, nativeTheme } from 'electron';
import * as path from 'path';
import { BaseWindow } from './BaseWindow';
import { APP_CONFIG } from '../config/app.config';
import { IPC_CHANNELS } from '../ipc/ipc.types';

export class TrayWindow extends BaseWindow {
  private tray: Tray | null = null;

  constructor() {
    // Get correct paths for production vs development
    const isDev = process.env.NODE_ENV === 'development';
    const appPath = app.getAppPath();
    const preloadPath = isDev
      ? path.join(__dirname, '../preload/index.js')
      : path.join(appPath, 'out/preload/index.js');

    const options: BrowserWindowConstructorOptions = {
      width: APP_CONFIG.TRAY_WINDOW.width,
      height: APP_CONFIG.TRAY_WINDOW.height,
      show: false,
      frame: false,
      skipTaskbar: true, // Not visible in taskbar
      resizable: false,
      icon: isDev
        ? path.join(__dirname, '../../resources/icon.png')
        : path.join(appPath, 'resources/icon.png'),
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

    // Load tray specific page
    const isDev = process.env.NODE_ENV === 'development';
    
    if (process.env.ELECTRON_RENDERER_URL) {
      await this.window.loadURL(`${process.env.ELECTRON_RENDERER_URL}#tray`);
    } else {
      const appPath = app.getAppPath();
      const htmlPath = isDev
        ? path.join(__dirname, '../renderer/index.html')
        : path.join(appPath, 'out/renderer/index.html');
      
      try {
        await this.window.loadFile(htmlPath, { hash: 'tray' });
      } catch (error) {
        console.error('Failed to load tray HTML:', error);
        const altPath = path.join(appPath, 'renderer/index.html');
        await this.window.loadFile(altPath, { hash: 'tray' });
      }
    }

    // Create system tray
    this.createTray();

    // Hide window when it loses focus
    this.window.on('blur', () => {
      this.hide();
    });

    this.window.on('closed', () => {
      if (this.tray) {
        this.tray.destroy();
        this.tray = null;
      }
      this.window = null;
    });
  }

  private createTray(): void {
    const isDev = process.env.NODE_ENV === 'development';
    const appPath = app.getAppPath();
    // Use project logo for tray (PNG) for best Windows compatibility
    const trayIconPath = isDev
      ? path.join(__dirname, '../../resources/icon.png')
      : path.join(appPath, 'resources/icon.png');

    let trayIcon = nativeImage.createFromPath(trayIconPath);
    if (trayIcon.isEmpty()) {
      console.warn('[Tray] Failed to load icon.png, using empty icon');
      trayIcon = nativeImage.createEmpty();
    }

    // Resize to tray-friendly size
    this.tray = new Tray(trayIcon.resize({ width: 20, height: 20 }));
    this.tray.setToolTip(APP_CONFIG.APP_NAME);

    const contextMenu = Menu.buildFromTemplate([
      {
        label: 'Show App',
        click: () => {
          this.show();
          BrowserWindow.getAllWindows().forEach((win) => {
            if (!win.isDestroyed()) {
              win.webContents.send(IPC_CHANNELS.TASKS_OPEN_QUICK_ADD);
            }
          });
        },
      },
      {
        label: 'Quick Add Task',
        click: () => {
          BrowserWindow.getAllWindows().forEach((win) => {
            if (!win.isDestroyed()) {
              win.show();
              win.focus();
              win.webContents.send(IPC_CHANNELS.TASKS_OPEN_QUICK_ADD);
            }
          });
        },
      },
      {
        label: 'Check for Updates',
        click: () => {
          // Will trigger update check via IPC
          this.window?.webContents.send('app:update:check-manual');
        },
      },
      { type: 'separator' },
      {
        label: 'Quit',
        click: () => {
          app.quit();
        },
      },
    ]);

    this.tray.setContextMenu(contextMenu);

    this.tray.on('click', () => {
      this.toggleWindow();
    });
  }

  private toggleWindow(): void {
    if (this.window?.isVisible()) {
      this.hide();
    } else {
      this.show();
      this.positionWindowNearTray();
    }
  }

  private positionWindowNearTray(): void {
    if (!this.window || !this.tray) return;

    const trayBounds = this.tray.getBounds();
    const windowBounds = this.window.getBounds();

    // Position window near tray icon
    const x = Math.round(
      trayBounds.x + trayBounds.width / 2 - windowBounds.width / 2,
    );
    const y = Math.round(trayBounds.y + trayBounds.height + 4);

    this.window.setPosition(x, y, false);
  }

  destroy(): void {
    if (this.tray) {
      this.tray.destroy();
      this.tray = null;
    }
    super.destroy();
  }
}

