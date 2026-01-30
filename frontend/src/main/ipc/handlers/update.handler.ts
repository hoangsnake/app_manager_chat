import { ipcMain, BrowserWindow } from 'electron';
import { IPC_CHANNELS } from '../ipc.types';
import { UpdateService } from '../../services/update/UpdateService';

export class UpdateIpcHandler {
  private updateService: UpdateService;
  private mainWindow: BrowserWindow | null = null;

  constructor(updateService: UpdateService) {
    this.updateService = updateService;
    this.setupProgressCallback();
    this.registerHandlers();
  }

  private setupProgressCallback(): void {
    // Set callback để emit progress events đến renderer
    this.updateService.setProgressCallback((progress: number) => {
      // Emit progress event đến tất cả windows
      BrowserWindow.getAllWindows().forEach((window) => {
        if (!window.isDestroyed()) {
          window.webContents.send(IPC_CHANNELS.UPDATE_PROGRESS, progress);
        }
      });
    });

    // Set callback để emit update available events đến renderer
    this.updateService.setUpdateAvailableCallback((updateInfo) => {
      // Emit update available event đến tất cả windows
      BrowserWindow.getAllWindows().forEach((window) => {
        if (!window.isDestroyed()) {
          window.webContents.send(IPC_CHANNELS.UPDATE_AVAILABLE, updateInfo);
        }
      });
    });
  }

  private registerHandlers(): void {
    console.log('  📝 Registering Update IPC handlers...');
    
    // Check for updates
    ipcMain.handle(IPC_CHANNELS.UPDATE_CHECK, async () => {
      console.log('  📥 IPC: UPDATE_CHECK called');
      try {
        return await this.updateService.checkForUpdates();
      } catch (error: any) {
        console.error('Error occurred in handler for \'app:update:check\':', error);
        // Re-throw with user-friendly message
        throw error;
      }
    });
    console.log(`  ✅ Registered: ${IPC_CHANNELS.UPDATE_CHECK}`);

    // Download update
    ipcMain.handle(IPC_CHANNELS.UPDATE_DOWNLOAD, async () => {
      return await this.updateService.downloadUpdate();
    });

    // Install update and restart
    ipcMain.on(IPC_CHANNELS.UPDATE_INSTALL, () => {
      this.updateService.installAndRestart();
    });

    // Get update status
    ipcMain.handle(IPC_CHANNELS.UPDATE_STATUS, async () => {
      return this.updateService.getUpdateStatus();
    });
  }
}

