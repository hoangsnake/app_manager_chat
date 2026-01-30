import { ipcMain, BrowserWindow } from 'electron';
import { IPC_CHANNELS } from '../ipc.types';
import { WindowManager, WindowType } from '../../window/WindowManager';

export class WindowIpcHandler {
  private windowManager: WindowManager;

  constructor(windowManager: WindowManager) {
    this.windowManager = windowManager;
    this.registerHandlers();
  }

  private registerHandlers(): void {
    // Minimize window
    ipcMain.on(IPC_CHANNELS.WINDOW_MINIMIZE, (event) => {
      const window = BrowserWindow.fromWebContents(event.sender);
      window?.minimize();
    });

    // Maximize/Restore window
    ipcMain.on(IPC_CHANNELS.WINDOW_MAXIMIZE, (event) => {
      const window = BrowserWindow.fromWebContents(event.sender);
      if (window?.isMaximized()) {
        window.restore();
      } else {
        window?.maximize();
      }
    });

    // Close window
    ipcMain.on(IPC_CHANNELS.WINDOW_CLOSE, (event) => {
      const window = BrowserWindow.fromWebContents(event.sender);
      window?.close();
    });

    // Show overlay window
    ipcMain.on(IPC_CHANNELS.WINDOW_SHOW_OVERLAY, async () => {
      const overlay = this.windowManager.getWindow(WindowType.OVERLAY);
      if (!overlay) {
        await this.windowManager.createWindow(WindowType.OVERLAY);
      }
      this.windowManager.showWindow(WindowType.OVERLAY);
    });

    // Hide overlay window
    ipcMain.on(IPC_CHANNELS.WINDOW_HIDE_OVERLAY, () => {
      this.windowManager.hideWindow(WindowType.OVERLAY);
    });

    // Toggle main window taskbar visibility
    ipcMain.handle(IPC_CHANNELS.WINDOW_TOGGLE_TASKBAR, () => {
      return this.windowManager.toggleMainTaskbar();
    });

    // Show tray popover
    ipcMain.handle(IPC_CHANNELS.WINDOW_SHOW_TRAY, async () => {
      const tray = this.windowManager.getWindow(WindowType.TRAY);
      if (!tray) {
        await this.windowManager.createWindow(WindowType.TRAY);
      }
      this.windowManager.showWindow(WindowType.TRAY);
      return { shown: true };
    });

    ipcMain.handle(IPC_CHANNELS.WINDOW_GET_STATE, () => {
      return this.windowManager.getWindowState();
    });

    // Taskbar progress (Windows taskbar integration)
    ipcMain.handle(IPC_CHANNELS.WINDOW_SET_TASKBAR_PROGRESS, (_event, progress: number | null) => {
      return this.windowManager.setTaskbarProgress(progress);
    });

    // Set overlay icon on taskbar
    ipcMain.handle(
      IPC_CHANNELS.WINDOW_SET_TASKBAR_OVERLAY_ICON,
      (_event, payload: { icon: string | null; description?: string }) => {
        return this.windowManager.setTaskbarOverlayIcon(payload.icon, payload.description);
      },
    );

    // Flash window frame to attract attention
    ipcMain.handle(IPC_CHANNELS.WINDOW_FLASH_FRAME, (_event, payload: { flag: boolean }) => {
      return this.windowManager.flashFrame(payload.flag);
    });

    // Set badge count (macOS/Linux)
    ipcMain.handle(IPC_CHANNELS.WINDOW_SET_BADGE_COUNT, (_event, payload: { count: number }) => {
      return this.windowManager.setBadgeCount(payload.count);
    });

    // Open standalone page window (e.g., settings/logs)
    ipcMain.handle(IPC_CHANNELS.WINDOW_OPEN_PAGE, (_event, payload: { page: string; id?: string }) => {
      return this.windowManager.openPageWindow(payload.page, payload.id);
    });

    ipcMain.handle(IPC_CHANNELS.WINDOW_CLOSE_PAGE, (_event, payload: { id: string }) => {
      return this.windowManager.closePageWindow(payload.id);
    });

    ipcMain.handle(IPC_CHANNELS.WINDOW_CLOSE_ALL_PAGES, () => {
      return this.windowManager.closeAllPageWindows();
    });
  }
}

