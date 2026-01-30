import { contextBridge, ipcRenderer } from 'electron';
import { IPC_CHANNELS } from '@shared/constants';

// Expose safe APIs to renderer
const api = {
  // Window APIs
  window: {
    minimize: () => ipcRenderer.send(IPC_CHANNELS.WINDOW_MINIMIZE),
    maximize: () => ipcRenderer.send(IPC_CHANNELS.WINDOW_MAXIMIZE),
    close: () => ipcRenderer.send(IPC_CHANNELS.WINDOW_CLOSE),
    showOverlay: () => ipcRenderer.send(IPC_CHANNELS.WINDOW_SHOW_OVERLAY),
    hideOverlay: () => ipcRenderer.send(IPC_CHANNELS.WINDOW_HIDE_OVERLAY),
    toggleTaskbar: () => ipcRenderer.invoke(IPC_CHANNELS.WINDOW_TOGGLE_TASKBAR),
    showTray: () => ipcRenderer.invoke(IPC_CHANNELS.WINDOW_SHOW_TRAY),
    getState: () => ipcRenderer.invoke(IPC_CHANNELS.WINDOW_GET_STATE),
    setTaskbarProgress: (progress: number | null) =>
      ipcRenderer.invoke(IPC_CHANNELS.WINDOW_SET_TASKBAR_PROGRESS, progress),
    setTaskbarOverlayIcon: (icon: string | null, description?: string) =>
      ipcRenderer.invoke(IPC_CHANNELS.WINDOW_SET_TASKBAR_OVERLAY_ICON, { icon, description }),
    flashFrame: (flag: boolean = true) =>
      ipcRenderer.invoke(IPC_CHANNELS.WINDOW_FLASH_FRAME, { flag }),
    setBadgeCount: (count: number) =>
      ipcRenderer.invoke(IPC_CHANNELS.WINDOW_SET_BADGE_COUNT, { count }),
    openPage: (page: string, id?: string) =>
      ipcRenderer.invoke(IPC_CHANNELS.WINDOW_OPEN_PAGE, { page, id }),
    closePage: (id: string) => ipcRenderer.invoke(IPC_CHANNELS.WINDOW_CLOSE_PAGE, { id }),
    closeAllPages: () => ipcRenderer.invoke(IPC_CHANNELS.WINDOW_CLOSE_ALL_PAGES),
  },

  // Update APIs
  update: {
    check: () => ipcRenderer.invoke(IPC_CHANNELS.UPDATE_CHECK),
    download: () => ipcRenderer.invoke(IPC_CHANNELS.UPDATE_DOWNLOAD),
    install: () => ipcRenderer.send(IPC_CHANNELS.UPDATE_INSTALL),
    getStatus: () => ipcRenderer.invoke(IPC_CHANNELS.UPDATE_STATUS),
    onProgress: (callback: (progress: number) => void) => {
      ipcRenderer.on(IPC_CHANNELS.UPDATE_PROGRESS, (_event, progress: number) => {
        callback(progress);
      });
      // Return cleanup function
      return () => {
        ipcRenderer.removeAllListeners(IPC_CHANNELS.UPDATE_PROGRESS);
      };
    },
    onUpdateAvailable: (callback: (updateInfo: unknown) => void) => {
      ipcRenderer.on(IPC_CHANNELS.UPDATE_AVAILABLE, (_event, updateInfo: unknown) => {
        callback(updateInfo);
      });
      // Return cleanup function
      return () => {
        ipcRenderer.removeAllListeners(IPC_CHANNELS.UPDATE_AVAILABLE);
      };
    },
  },

  // App APIs
  app: {
    getVersion: () => ipcRenderer.invoke(IPC_CHANNELS.APP_GET_VERSION),
    getPlatform: () => ipcRenderer.invoke(IPC_CHANNELS.APP_GET_PLATFORM),
    getSystemInfo: () => ipcRenderer.invoke(IPC_CHANNELS.SYSTEM_GET_INFO),
    getPerformance: () => ipcRenderer.invoke(IPC_CHANNELS.SYSTEM_GET_PERFORMANCE),
    quit: () => ipcRenderer.invoke(IPC_CHANNELS.APP_QUIT),
  },

  // Native APIs
  native: {
    execute: (functionName: string, ...args: unknown[]) =>
      ipcRenderer.invoke(IPC_CHANNELS.NATIVE_EXECUTE, functionName, ...args),
    isAvailable: () => ipcRenderer.invoke(IPC_CHANNELS.NATIVE_IS_AVAILABLE),
    getStatus: () => ipcRenderer.invoke(IPC_CHANNELS.NATIVE_GET_STATUS),
    getWindowsVersion: () => ipcRenderer.invoke(IPC_CHANNELS.NATIVE_GET_WINDOWS_VERSION),
    setWindowsStartup: (enable: boolean) =>
      ipcRenderer.invoke(IPC_CHANNELS.NATIVE_SET_WINDOWS_STARTUP, enable),
    showNotification: (title: string, message: string) =>
      ipcRenderer.invoke(IPC_CHANNELS.NATIVE_SHOW_NOTIFICATION, title, message),
    getRegistryValue: (key: string, valueName: string) =>
      ipcRenderer.invoke(IPC_CHANNELS.NATIVE_GET_REGISTRY_VALUE, key, valueName),
    setRegistryValue: (key: string, valueName: string, value: string) =>
      ipcRenderer.invoke(IPC_CHANNELS.NATIVE_SET_REGISTRY_VALUE, key, valueName, value),
  },

  // Task APIs
  tasks: {
    list: (filters?: unknown) => ipcRenderer.invoke(IPC_CHANNELS.TASKS_LIST, filters),
    create: (payload: unknown) => ipcRenderer.invoke(IPC_CHANNELS.TASKS_CREATE, payload),
    update: (id: string, patch: unknown) => ipcRenderer.invoke(IPC_CHANNELS.TASKS_UPDATE, id, patch),
    delete: (id: string) => ipcRenderer.invoke(IPC_CHANNELS.TASKS_DELETE, id),
    stats: () => ipcRenderer.invoke(IPC_CHANNELS.TASKS_STATS),
    search: (term: string) => ipcRenderer.invoke(IPC_CHANNELS.TASKS_SEARCH, term),
    export: (format: 'json' | 'csv') => ipcRenderer.invoke(IPC_CHANNELS.TASKS_EXPORT, format),
    import: (format: 'json' | 'csv') => ipcRenderer.invoke(IPC_CHANNELS.TASKS_IMPORT, format),
    onQuickAdd: (callback: () => void) => {
      const handler = () => callback();
      ipcRenderer.on(IPC_CHANNELS.TASKS_OPEN_QUICK_ADD, handler);
      return () => ipcRenderer.removeListener(IPC_CHANNELS.TASKS_OPEN_QUICK_ADD, handler);
    },
    onShowToday: (callback: () => void) => {
      const handler = () => callback();
      ipcRenderer.on(IPC_CHANNELS.TASKS_SHOW_TODAY, handler);
      return () => ipcRenderer.removeListener(IPC_CHANNELS.TASKS_SHOW_TODAY, handler);
    },
    onReminder: (callback: (data: unknown) => void) => {
      const handler = (_e: unknown, data: unknown) => callback(data);
      ipcRenderer.on(IPC_CHANNELS.TASKS_REMINDER, handler);
      return () => ipcRenderer.removeListener(IPC_CHANNELS.TASKS_REMINDER, handler);
    },
    onOpenDetail: (callback: (payload: { taskId: string }) => void) => {
      const handler = (_e: unknown, payload: { taskId: string }) => callback(payload);
      ipcRenderer.on(IPC_CHANNELS.TASKS_OPEN_DETAIL, handler);
      return () => ipcRenderer.removeListener(IPC_CHANNELS.TASKS_OPEN_DETAIL, handler);
    },
  },
};

// Expose API to renderer process
try {
  contextBridge.exposeInMainWorld('electronAPI', api);
  console.log('electronAPI exposed successfully:', Object.keys(api));
} catch (error) {
  console.error('Error exposing electronAPI:', error);
  // Fallback if context isolation is not enabled
  if (typeof window !== 'undefined') {
    (window as Window & { electronAPI?: typeof api }).electronAPI = api;
    console.log('electronAPI exposed to window (fallback)');
  }
}

// Type definition for renderer
export type ElectronAPI = typeof api;
