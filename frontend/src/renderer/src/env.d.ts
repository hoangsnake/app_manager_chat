/// <reference types="vite/client" />

// Global type definitions for Electron API exposed via preload script

interface ElectronAPI {
  // Window Management
  window: {
    minimize: () => void
    maximize: () => void
    close: () => void
    showOverlay: () => void
    hideOverlay: () => void
    toggleTaskbar: () => Promise<{ skip: boolean }>
    showTray: () => Promise<{ shown: boolean }>
    getState: () => Promise<{
      main: { exists: boolean; visible: boolean; skipTaskbar: boolean }
      overlay: { exists: boolean; visible: boolean }
      tray: { exists: boolean; visible: boolean }
      taskbar?: {
        progress: number | null
        overlayIcon: { icon: string | null; description?: string } | null
        flashFrame: boolean
        badgeCount: number
      }
    }>
    setTaskbarProgress: (progress: number | null) => Promise<{ progress: number | null }>
    setTaskbarOverlayIcon: (icon: string | null, description?: string) => Promise<{ overlayIcon: { icon: string | null; description?: string } | null }>
    flashFrame: (flag?: boolean) => Promise<{ flashing: boolean }>
    setBadgeCount: (count: number) => Promise<{ badgeCount: number }>
    openPage: (page: string, id?: string) => Promise<{ page: string; id: string; exists: boolean }>
    closePage: (id: string) => Promise<{ id: string; closed: boolean }>
    closeAllPages: () => Promise<{ closedAll: boolean }>
  }

  // Update Management
  update: {
    check: () => Promise<{
      hasUpdate: boolean
      currentVersion: string
      latestVersion?: {
        version: string
        downloadUrl: string
        checksum: string
        isMandatory: boolean
        releaseNotes: string
        fileSize: number
      }
      isMandatory?: boolean
    }>
    download: () => Promise<boolean>
    install: () => void
    getStatus: () => Promise<{
      checking: boolean
      downloading: boolean
      downloaded: boolean
      error?: string
      progress?: number
    }>
    onProgress?: (callback: (progress: number) => void) => () => void
  }

  // App Info
  app: {
    getVersion: () => Promise<string>
    getPlatform: () => Promise<string>
    getSystemInfo: () => Promise<{
      platform: string
      arch: string
      cpus: number
      totalMemory: number
      freeMemory: number
      username?: string
      computerName?: string
      systemDirectory?: string
      windowsDirectory?: string
      totalPhysicalMemory?: number
      availablePhysicalMemory?: number
      runtime?: {
        electron: string
        chrome: string
        node: string
      }
    }>
    getPerformance: () => Promise<{
      cpu: number
      memory: {
        totalPhysical: number
        availablePhysical: number
        usagePercent: number
      } | null
      disk: {
        totalBytes: number
        freeBytes: number
        usagePercent: number
      } | null
      processCount: number
      activeWindow: string
      idleTime: number
      timestamp: number
    }>
    quit: () => Promise<void>
  }

  // Native C++ APIs
  native: {
    execute: (functionName: string, ...args: any[]) => Promise<any>
    isAvailable: () => Promise<boolean>
    getWindowsVersion: () => Promise<string>
    setWindowsStartup: (enable: boolean) => Promise<boolean>
    showNotification: (title: string, message: string) => Promise<void>
    getRegistryValue: (key: string, valueName: string) => Promise<string | null>
    setRegistryValue: (key: string, valueName: string, value: string) => Promise<boolean>
  }

  // Task APIs (IPC bridge)
  tasks: {
    list: (filters?: any) => Promise<any[]>
    create: (payload: any) => Promise<any>
    update: (id: string, patch: any) => Promise<any>
    delete: (id: string) => Promise<{ ok: boolean }>
    stats: () => Promise<any>
    search: (term: string) => Promise<any[]>
    export: (format: 'json' | 'csv') => Promise<{ saved: boolean; path?: string }>
    import: (format: 'json' | 'csv') => Promise<{ imported: number }>
    onQuickAdd: (callback: () => void) => () => void
    onShowToday: (callback: () => void) => () => void
    onReminder: (callback: (data: any) => void) => () => void
    onOpenDetail: (callback: (payload: { taskId: string }) => void) => () => void
  }
}

declare global {
  interface Window {
    electronAPI: ElectronAPI
  }
}

export { }

