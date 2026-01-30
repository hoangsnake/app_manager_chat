import { app, BrowserWindow, globalShortcut } from 'electron';
import { WindowManager } from './window/WindowManager';
import { IpcRegistry } from './ipc/ipc.registry';
import { UpdateService } from './services/update/UpdateService';
import { NativeService } from './services/native/NativeService';
import { SystemService } from './services/system/SystemService';
import { TaskService } from './services/task/TaskService';
import { IPC_CHANNELS } from './ipc/ipc.types';
import { WindowType } from './window/WindowManager';
import { APP_CONFIG } from './config/app.config';

class Application {
  private windowManager: WindowManager;
  private ipcRegistry: IpcRegistry;
  private updateService: UpdateService;
  private nativeService: NativeService;
  private systemService: SystemService;
  private taskService: TaskService;

  constructor() {
    this.windowManager = WindowManager.getInstance();
    this.ipcRegistry = IpcRegistry.getInstance();
    this.updateService = new UpdateService();
    this.nativeService = new NativeService();
    this.systemService = new SystemService();
    this.taskService = new TaskService();
  }

  async initialize(): Promise<void> {
    console.log('Initializing application...');

    console.log('Step 0: Preparing task storage...');
    await this.taskService.initialize();

    // Register all IPC handlers FIRST (trước khi tạo window)
    console.log('Step 1: Registering IPC handlers...');
    this.ipcRegistry.registerAll(
      this.windowManager,
      this.updateService,
      this.nativeService,
      this.taskService,
    );
    console.log('Step 1: IPC handlers registered ✅');

    // Create default windows AFTER handlers are registered
    console.log('Step 2: Creating default windows...');
    await this.windowManager.initializeDefaultWindows();
    console.log('Step 2: Default windows created ✅');

    this.registerGlobalShortcuts();

    // Start auto update check
    console.log('Step 3: Starting auto update check...');
    this.updateService.startAutoUpdateCheck();
    console.log('Step 3: Auto update check started ✅');

    console.log('✅ Application initialized successfully');
  }

  setupAppEvents(): void {
    // Quit when all windows are closed
    app.on('window-all-closed', () => {
      if (process.platform !== 'darwin') {
        app.quit();
      }
    });

    // Re-create window on activation (macOS)
    app.on('activate', async () => {
      const mainWindow = this.windowManager.getWindow('main' as any);
      if (!mainWindow || mainWindow.isDestroyed()) {
        await this.windowManager.createWindow('main' as any);
      }
    });

    // Before quit cleanup
    app.on('before-quit', () => {
      console.log('Application is quitting...');
      // Stop auto update check to clear interval
      this.updateService.stopAutoUpdateCheck();
      globalShortcut.unregisterAll();
      // Destroy all windows
      this.windowManager.destroyAllWindows();
    });

    // Auto start on Windows if configured
    app.on('ready', () => {
      if (process.platform === 'win32' && APP_CONFIG.AUTO_START) {
        this.nativeService.setWindowsStartup(true).catch((err) => {
          console.warn('Failed to enable auto start:', err);
        });
      }
    });
  }

  private registerGlobalShortcuts(): void {
    const showMainAndFocus = () => {
      const mainWindow = this.windowManager.getWindow(WindowType.MAIN)?.getWindow();
      if (mainWindow) {
        mainWindow.show();
        mainWindow.focus();
      }
      BrowserWindow.getAllWindows().forEach((window) => {
        if (!window.isDestroyed()) {
          window.webContents.send(IPC_CHANNELS.TASKS_OPEN_QUICK_ADD);
        }
      });
    };

    const showTodayTasks = () => {
      BrowserWindow.getAllWindows().forEach((window) => {
        if (!window.isDestroyed()) {
          window.webContents.send(IPC_CHANNELS.TASKS_SHOW_TODAY);
        }
      });
    };

    globalShortcut.register('CommandOrControl+Shift+T', showMainAndFocus);
    globalShortcut.register('CommandOrControl+Shift+D', showTodayTasks);
  }
}

// Main application entry point
async function main() {
  try {
    // Configure cache directory before app is ready to avoid access errors
    if (process.platform === 'win32') {
      const path = require('path');
      const os = require('os');
      // Use user's AppData directory for cache to avoid permission issues
      const userDataPath = app.getPath('userData');
      const cachePath = path.join(userDataPath, 'cache');
      app.setPath('cache', cachePath);
      app.setPath('userCache', cachePath);
    }

    // Disable GPU acceleration if causing issues (can be re-enabled if needed)
    // app.disableHardwareAcceleration();

    // Wait for app to be ready
    await app.whenReady();

    console.log('Electron app is ready');

    // Create and initialize application
    const application = new Application();
    application.setupAppEvents();
    await application.initialize();

  } catch (error) {
    console.error('Failed to start application:', error);
    app.quit();
  }
}

// Start the application
main();

