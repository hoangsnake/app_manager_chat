import { app } from 'electron';
import * as os from 'os';
import * as path from 'path';

export interface SystemInfo {
  platform: string;
  arch: string;
  version: string;
  hostname: string;
  cpus: number;
  totalMemory: number;
  freeMemory: number;
  username?: string;
  computerName?: string;
  systemDirectory?: string;
  windowsDirectory?: string;
  totalPhysicalMemory?: number;
  availablePhysicalMemory?: number;
  runtime?: {
    electron: string;
    chrome: string;
    node: string;
  };
}

interface MemoryInfo {
  totalPhysical: number;
  availablePhysical: number;
  totalVirtual: number;
  availableVirtual: number;
  usagePercent: number;
}

interface DiskInfo {
  totalBytes: number;
  freeBytes: number;
  usagePercent: number;
}

interface NativeAddon {
  getWindowsVersion: () => string;
  setWindowsStartup: (enable: boolean) => boolean;
  showNotification: (title: string, message: string) => boolean;
  getRegistryValue: (key: string, valueName: string) => string;
  setRegistryValue: (key: string, valueName: string, value: string) => boolean;
  getCpuUsage: () => number;
  getMemoryInfo: () => MemoryInfo;
  getDiskInfo: (drive?: string) => DiskInfo;
  getProcessCount: () => number;
  getActiveWindowTitle: () => string;
  getIdleTime: () => number;
}

export class NativeService {
  private nativeAddon: NativeAddon | null = null;
  private loadedFromPath?: string;
  private attemptedPaths: string[] = [];
  private lastError?: string;

  constructor() {
    this.loadNativeAddon();
  }

  private loadNativeAddon(): void {
    try {
      // Try to load native C++ addon if exists
      // For Windows native integration
      if (process.platform === 'win32') {
        // Try multiple possible paths
        const possiblePaths = [
          path.join(__dirname, '../../../native/bindings/build/Release/native_addon.node'),
          path.join(process.resourcesPath, 'native/bindings/build/Release/native_addon.node'),
          path.join(app.getAppPath(), 'native/bindings/build/Release/native_addon.node'),
        ];

        for (const addonPath of possiblePaths) {
          this.attemptedPaths.push(addonPath);
          try {
            this.nativeAddon = require(addonPath);
            this.loadedFromPath = addonPath;
            console.log(`Native addon loaded successfully from: ${addonPath}`);
            break;
          } catch (err) {
            // Continue to next path
            this.lastError = (err as Error).message;
          }
        }

        if (!this.nativeAddon) {
          console.log('Native addon not found in any expected location, using fallback');
        }
      } else {
        console.log('Native addon is only available on Windows');
      }
    } catch (error: any) {
      console.error('Error loading native addon:', error.message);
      this.lastError = error.message;
      console.log('Using fallback implementations');
    }
  }

  async getSystemInfo(): Promise<SystemInfo> {
    const systemRoot = process.env.SystemRoot || process.env.windir || 'C:\\Windows';
    const systemDir = systemRoot ? `${systemRoot}\\system32` : undefined;
    const user = os.userInfo();

    return {
      platform: process.platform,
      arch: process.arch,
      version: os.release(),
      hostname: os.hostname(),
      cpus: os.cpus().length,
      totalMemory: os.totalmem(),
      freeMemory: os.freemem(),
      totalPhysicalMemory: os.totalmem(),
      availablePhysicalMemory: os.freemem(),
      username: user.username,
      computerName: os.hostname(),
      systemDirectory: systemDir,
      windowsDirectory: systemRoot,
      runtime: {
        electron: process.versions.electron || '',
        chrome: process.versions.chrome || '',
        node: process.versions.node || '',
      },
    };
  }

  async executeNativeFunction(functionName: string, ...args: any[]): Promise<any> {
    if (!this.nativeAddon) {
      throw new Error('Native addon not loaded');
    }

    // Execute native C++ function
    try {
      if (typeof (this.nativeAddon as any)[functionName] === 'function') {
        return await (this.nativeAddon as any)[functionName](...args);
      } else {
        throw new Error(`Function ${functionName} not found in native addon`);
      }
    } catch (error: any) {
      console.error('Native function execution error:', error);
      throw error;
    }
  }

  // Windows-specific native operations
  async getWindowsVersion(): Promise<string> {
    if (process.platform !== 'win32') {
      throw new Error('This function is only available on Windows');
    }

    if (this.nativeAddon) {
      try {
        return this.nativeAddon.getWindowsVersion();
      } catch (error) {
        console.error('Error getting Windows version from native addon:', error);
      }
    }

    // Fallback to Node.js OS info
    return os.release();
  }

  async setWindowsStartup(enable: boolean): Promise<boolean> {
    if (process.platform !== 'win32') {
      throw new Error('This function is only available on Windows');
    }

    if (this.nativeAddon) {
      try {
        const result = this.nativeAddon.setWindowsStartup(enable);
        console.log(`Windows startup ${enable ? 'enabled' : 'disabled'}: ${result}`);
        return result;
      } catch (error) {
        console.error('Error setting Windows startup:', error);
        throw error;
      }
    }

    console.warn('Native addon not available, cannot set Windows startup');
    return false;
  }

  async showWindowsNotification(title: string, message: string): Promise<boolean> {
    if (process.platform !== 'win32') {
      throw new Error('This function is only available on Windows');
    }

    if (this.nativeAddon) {
      try {
        return this.nativeAddon.showNotification(title, message);
      } catch (error) {
        console.error('Error showing notification:', error);
        return false;
      }
    }

    console.warn('Native addon not available, cannot show notification');
    return false;
  }

  async getRegistryValue(key: string, valueName: string): Promise<string> {
    if (process.platform !== 'win32') {
      throw new Error('This function is only available on Windows');
    }

    if (this.nativeAddon) {
      try {
        return this.nativeAddon.getRegistryValue(key, valueName);
      } catch (error) {
        console.error('Error getting registry value:', error);
        return '';
      }
    }

    console.warn('Native addon not available, cannot get registry value');
    return '';
  }

  async setRegistryValue(key: string, valueName: string, value: string): Promise<boolean> {
    if (process.platform !== 'win32') {
      throw new Error('This function is only available on Windows');
    }

    if (this.nativeAddon) {
      try {
        return this.nativeAddon.setRegistryValue(key, valueName, value);
      } catch (error) {
        console.error('Error setting registry value:', error);
        return false;
      }
    }

    console.warn('Native addon not available, cannot set registry value');
    return false;
  }

  isNativeAddonAvailable(): boolean {
    return this.nativeAddon !== null;
  }

  getStatus() {
    return {
      platform: process.platform,
      available: this.isNativeAddonAvailable(),
      loadedFromPath: this.loadedFromPath || null,
      attemptedPaths: this.attemptedPaths,
      lastError: this.lastError || null,
    };
  }

  async getCpuUsage(): Promise<number> {
    if (this.nativeAddon) {
      try {
        return this.nativeAddon.getCpuUsage();
      } catch (error) {
        console.error('Error getting CPU usage:', error);
      }
    }
    return 0;
  }

  async getMemoryInfo(): Promise<MemoryInfo | null> {
    if (this.nativeAddon) {
      try {
        return this.nativeAddon.getMemoryInfo();
      } catch (error) {
        console.error('Error getting memory info:', error);
      }
    }
    return null;
  }

  async getDiskInfo(drive: string = 'C:\\'): Promise<DiskInfo | null> {
    if (this.nativeAddon) {
      try {
        return this.nativeAddon.getDiskInfo(drive);
      } catch (error) {
        console.error('Error getting disk info:', error);
      }
    }
    return null;
  }

  async getProcessCount(): Promise<number> {
    if (this.nativeAddon) {
      try {
        return this.nativeAddon.getProcessCount();
      } catch (error) {
        console.error('Error getting process count:', error);
      }
    }
    return 0;
  }

  async getActiveWindowTitle(): Promise<string> {
    if (this.nativeAddon) {
      try {
        return this.nativeAddon.getActiveWindowTitle();
      } catch (error) {
        console.error('Error getting active window title:', error);
      }
    }
    return '';
  }

  async getIdleTime(): Promise<number> {
    if (this.nativeAddon) {
      try {
        return this.nativeAddon.getIdleTime();
      } catch (error) {
        console.error('Error getting idle time:', error);
      }
    }
    return 0;
  }

  async getPerformanceSnapshot() {
    return {
      cpu: await this.getCpuUsage(),
      memory: await this.getMemoryInfo(),
      disk: await this.getDiskInfo(),
      processCount: await this.getProcessCount(),
      activeWindow: await this.getActiveWindowTitle(),
      idleTime: await this.getIdleTime(),
      timestamp: Date.now(),
    };
  }

  stop(): void {
    // Cleanup if needed
    // Currently no cleanup required
  }
}

