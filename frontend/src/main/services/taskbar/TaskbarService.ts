import { BrowserWindow, nativeImage, app } from 'electron';
import * as path from 'path';

export interface TaskbarOverlayIcon {
  icon: string | null; // Path to icon file or null to remove
  description?: string; // Tooltip text
}

export interface TaskbarState {
  progress: number | null;
  overlayIcon: TaskbarOverlayIcon | null;
  flashFrame: boolean;
  badgeCount: number;
}

/**
 * Service to manage Windows Taskbar features:
 * - Progress bar
 * - Overlay icon (notification badge)
 * - Flash frame (attention)
 * - Badge count (macOS/Linux)
 */
export class TaskbarService {
  private static instance: TaskbarService;
  private state: TaskbarState = {
    progress: null,
    overlayIcon: null,
    flashFrame: false,
    badgeCount: 0,
  };

  private constructor() {}

  static getInstance(): TaskbarService {
    if (!TaskbarService.instance) {
      TaskbarService.instance = new TaskbarService();
    }
    return TaskbarService.instance;
  }

  /**
   * Set progress bar on taskbar (0.0 to 1.0, or null to remove)
   */
  setProgress(window: BrowserWindow | null, progress: number | null): void {
    if (!window || window.isDestroyed()) {
      throw new Error('Window not available');
    }

    this.state.progress = progress;

    if (progress === null || progress < 0) {
      window.setProgressBar(-1); // Remove progress
    } else {
      // Clamp between 0 and 1
      const clampedProgress = Math.max(0, Math.min(1, progress));
      window.setProgressBar(clampedProgress);
    }
  }

  /**
   * Set overlay icon on taskbar (Windows/Linux)
   * @param icon Path to icon file (PNG recommended) or null to remove
   * @param description Tooltip text
   */
  setOverlayIcon(
    window: BrowserWindow | null,
    icon: string | null,
    description?: string,
  ): void {
    if (!window || window.isDestroyed()) {
      throw new Error('Window not available');
    }

    if (icon === null) {
      window.setOverlayIcon(null, '');
      this.state.overlayIcon = null;
      return;
    }

    // Resolve icon path
    const isDev = process.env.NODE_ENV === 'development';
    const appPath = app.getAppPath();
    let iconPath: string;

    if (path.isAbsolute(icon)) {
      iconPath = icon;
    } else {
      // Relative path - try multiple locations
      const possiblePaths = [
        isDev
          ? path.join(__dirname, '../../../resources', icon)
          : path.join(appPath, 'resources', icon),
        isDev
          ? path.join(__dirname, '../../resources', icon)
          : path.join(appPath, 'out/resources', icon),
        path.join(process.resourcesPath || appPath, 'resources', icon),
      ];

      iconPath = possiblePaths.find((p) => {
        try {
          const fs = require('fs');
          return fs.existsSync(p);
        } catch {
          return false;
        }
      }) || icon;
    }

    try {
      const overlayImage = nativeImage.createFromPath(iconPath);
      if (overlayImage.isEmpty()) {
        console.warn(`[Taskbar] Failed to load overlay icon: ${iconPath}`);
        window.setOverlayIcon(null, '');
        this.state.overlayIcon = null;
        return;
      }

      // Resize to small overlay size (typically 16x16 or 32x32)
      const resized = overlayImage.resize({ width: 16, height: 16 });
      window.setOverlayIcon(resized, description || '');
      this.state.overlayIcon = { icon, description };
    } catch (error) {
      console.error(`[Taskbar] Error setting overlay icon: ${error}`);
      window.setOverlayIcon(null, '');
      this.state.overlayIcon = null;
    }
  }

  /**
   * Flash window frame to attract attention (Windows/Linux)
   */
  flashFrame(window: BrowserWindow | null, flag: boolean = true): void {
    if (!window || window.isDestroyed()) {
      throw new Error('Window not available');
    }

    this.state.flashFrame = flag;
    window.flashFrame(flag);
  }

  /**
   * Stop flashing window frame
   */
  stopFlashing(window: BrowserWindow | null): void {
    this.flashFrame(window, false);
  }

  /**
   * Set badge count (macOS/Linux) - shows number on dock/taskbar icon
   */
  setBadgeCount(window: BrowserWindow | null, count: number): void {
    if (!window || window.isDestroyed()) {
      throw new Error('Window not available');
    }

    this.state.badgeCount = count;

    if (count <= 0) {
      app.setBadgeCount(0);
    } else {
      app.setBadgeCount(count);
    }
  }

  /**
   * Get current taskbar state
   */
  getState(): TaskbarState {
    return { ...this.state };
  }

  /**
   * Reset all taskbar features
   */
  reset(window: BrowserWindow | null): void {
    if (!window || window.isDestroyed()) {
      return;
    }

    this.setProgress(window, null);
    this.setOverlayIcon(window, null);
    this.flashFrame(window, false);
    this.setBadgeCount(window, 0);
  }
}

