import { ipcMain } from 'electron';
import { IPC_CHANNELS } from '../ipc.types';
import { APP_CONFIG } from '../../config/app.config';
import { NativeService } from '../../services/native/NativeService';

export class AppIpcHandler {
  private nativeService: NativeService;

  constructor(nativeService: NativeService) {
    this.nativeService = nativeService;
    this.registerHandlers();
  }

  private registerHandlers(): void {
    console.log('  📝 Registering App IPC handlers...');

    // Get app version
    ipcMain.handle(IPC_CHANNELS.APP_GET_VERSION, () => {
      console.log('  📥 IPC: APP_GET_VERSION called');
      return APP_CONFIG.APP_VERSION;
    });
    console.log(`  ✅ Registered: ${IPC_CHANNELS.APP_GET_VERSION}`);

    // Get platform
    ipcMain.handle(IPC_CHANNELS.APP_GET_PLATFORM, () => {
      console.log('  📥 IPC: APP_GET_PLATFORM called');
      return APP_CONFIG.PLATFORM;
    });
    console.log(`  ✅ Registered: ${IPC_CHANNELS.APP_GET_PLATFORM}`);

    // Quit app (from renderer or tray)
    ipcMain.handle(IPC_CHANNELS.APP_QUIT, () => {
      console.log('  📥 IPC: APP_QUIT called');
      // Ensure clean shutdown
      this.nativeService.stop();
      // Allow before-quit listeners to run
      setImmediate(() => {
        const { app } = require('electron');
        app.quit();
      });
      return { quitting: true };
    });

    // Get system info
    ipcMain.handle(IPC_CHANNELS.SYSTEM_GET_INFO, async () => {
      return await this.nativeService.getSystemInfo();
    });

    // Execute native function
    ipcMain.handle(IPC_CHANNELS.NATIVE_EXECUTE, async (_event, functionName: string, ...args: any[]) => {
      return await this.nativeService.executeNativeFunction(functionName, ...args);
    });

    // Check if native addon is available
    ipcMain.handle(IPC_CHANNELS.NATIVE_IS_AVAILABLE, () => {
      console.log('  📥 IPC: NATIVE_IS_AVAILABLE called');
      return this.nativeService.isNativeAddonAvailable();
    });
    console.log(`  ✅ Registered: ${IPC_CHANNELS.NATIVE_IS_AVAILABLE}`);

    // Native addon status for diagnostics
    ipcMain.handle(IPC_CHANNELS.NATIVE_GET_STATUS, () => {
      return this.nativeService.getStatus();
    });

    // Windows Native Functions
    ipcMain.handle(IPC_CHANNELS.NATIVE_GET_WINDOWS_VERSION, async () => {
      return await this.nativeService.getWindowsVersion();
    });

    ipcMain.handle(IPC_CHANNELS.NATIVE_SET_WINDOWS_STARTUP, async (_event, enable: boolean) => {
      return await this.nativeService.setWindowsStartup(enable);
    });

    ipcMain.handle(IPC_CHANNELS.NATIVE_SHOW_NOTIFICATION, async (_event, title: string, message: string) => {
      return await this.nativeService.showWindowsNotification(title, message);
    });

    ipcMain.handle(IPC_CHANNELS.NATIVE_GET_REGISTRY_VALUE, async (_event, key: string, valueName: string) => {
      return await this.nativeService.getRegistryValue(key, valueName);
    });

    ipcMain.handle(IPC_CHANNELS.NATIVE_SET_REGISTRY_VALUE, async (_event, key: string, valueName: string, value: string) => {
      return await this.nativeService.setRegistryValue(key, valueName, value);
    });

    ipcMain.handle(IPC_CHANNELS.SYSTEM_GET_PERFORMANCE, async () => {
      return await this.nativeService.getPerformanceSnapshot();
    });
    console.log(`  ✅ Registered: ${IPC_CHANNELS.SYSTEM_GET_PERFORMANCE}`);
  }
}

