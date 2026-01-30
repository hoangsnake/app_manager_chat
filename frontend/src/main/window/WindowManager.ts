import { MainWindow } from './MainWindow';
import { OverlayWindow } from './OverlayWindow';
import { TrayWindow } from './TrayWindow';
import { IWindow } from './BaseWindow';
import { PageWindow } from './PageWindow';
import { TaskbarService } from '../services/taskbar/TaskbarService';

export enum WindowType {
  MAIN = 'main',
  OVERLAY = 'overlay',
  TRAY = 'tray',
}

export class WindowManager {
  private static instance: WindowManager;
  private windows: Map<WindowType, IWindow> = new Map();
  private pageWindows: Map<string, { page: string; window: PageWindow }> = new Map();
  private skipTaskbarState: boolean = false;
  private taskbarService: TaskbarService;

  private constructor() {
    this.taskbarService = TaskbarService.getInstance();
  }

  static getInstance(): WindowManager {
    if (!WindowManager.instance) {
      WindowManager.instance = new WindowManager();
    }
    return WindowManager.instance;
  }

  async createWindow(type: WindowType): Promise<void> {
    if (this.windows.has(type)) {
      console.log(`Window ${type} already exists`);
      return;
    }

    let window: IWindow;

    switch (type) {
      case WindowType.MAIN:
        window = new MainWindow();
        break;
      case WindowType.OVERLAY:
        window = new OverlayWindow();
        break;
      case WindowType.TRAY:
        window = new TrayWindow();
        break;
      default:
        throw new Error(`Unknown window type: ${type}`);
    }

    await window.create();
    this.windows.set(type, window);
  }

  getWindow(type: WindowType): IWindow | undefined {
    return this.windows.get(type);
  }

  showWindow(type: WindowType): void {
    const window = this.windows.get(type);
    if (window) {
      window.show();
    }
  }

  hideWindow(type: WindowType): void {
    const window = this.windows.get(type);
    if (window) {
      window.hide();
    }
  }

  toggleMainTaskbar(): { skip: boolean } {
    const main = this.windows.get(WindowType.MAIN)?.getWindow();
    if (!main) {
      throw new Error('Main window not available');
    }
    this.skipTaskbarState = !this.skipTaskbarState;
    main.setSkipTaskbar(this.skipTaskbarState);
    return { skip: this.skipTaskbarState };
  }

  getWindowState() {
    const main = this.windows.get(WindowType.MAIN)?.getWindow();
    const overlay = this.windows.get(WindowType.OVERLAY)?.getWindow();
    const tray = this.windows.get(WindowType.TRAY)?.getWindow();
    const pages = Array.from(this.pageWindows.entries()).map(([id, item]) => {
      const win = item.window.getWindow();
      return {
        id,
        page: item.page,
        exists: !!win && !win.isDestroyed(),
        visible: !!win && win.isVisible(),
      };
    });

    const taskbarState = this.taskbarService.getState();

    return {
      main: {
        exists: !!main && !main.isDestroyed(),
        visible: !!main && main.isVisible(),
        skipTaskbar: this.skipTaskbarState,
      },
      overlay: {
        exists: !!overlay && !overlay.isDestroyed(),
        visible: !!overlay && overlay.isVisible(),
      },
      tray: {
        exists: !!tray && !tray.isDestroyed(),
        visible: !!tray && tray.isVisible(),
      },
      pages,
      taskbar: taskbarState,
    };
  }

  destroyWindow(type: WindowType): void {
    const window = this.windows.get(type);
    if (window) {
      window.destroy();
      this.windows.delete(type);
    }
  }

  destroyAllWindows(): void {
    this.windows.forEach((window) => {
      window.destroy();
    });
    this.windows.clear();

    this.pageWindows.forEach((pageWindow) => {
      // Backward compatibility: pageWindow could be PageWindow or { window: PageWindow }
      const winInstance: any = (pageWindow as any).window ?? pageWindow;
      if (winInstance?.destroy) {
        try {
          winInstance.destroy();
        } catch (e) {
          console.error('Failed to destroy page window', e);
        }
      }
    });
    this.pageWindows.clear();
  }

  closeAllPageWindows() {
    this.pageWindows.forEach((pageWindow) => {
      const winInstance: any = (pageWindow as any).window ?? pageWindow;
      if (winInstance?.destroy) {
        try {
          winInstance.destroy();
        } catch (e) {
          console.error('Failed to destroy page window', e);
        }
      }
    });
    this.pageWindows.clear();
    return { closedAll: true };
  }

  async initializeDefaultWindows(): Promise<void> {
    // Create main window by default
    await this.createWindow(WindowType.MAIN);
    
    // Create tray window (hidden by default)
    await this.createWindow(WindowType.TRAY);
    
    // Overlay window can be created on demand
  }

  async openPageWindow(page: string, id?: string) {
    const windowId = id || `${page}-${Date.now()}`;

    if (this.pageWindows.has(windowId)) {
      const existing = this.pageWindows.get(windowId)!;
      existing.window.show();
      existing.window.getWindow()?.focus();
      return { page, id: windowId, exists: true };
    }

    const pageWindow = new PageWindow(page);
    await pageWindow.create();
    this.pageWindows.set(windowId, { page, window: pageWindow });

    pageWindow.getWindow()?.on('closed', () => {
      this.pageWindows.delete(windowId);
    });

    return { page, id: windowId, exists: false };
  }

  closePageWindow(id: string) {
    const pageWindow = this.pageWindows.get(id);
    if (pageWindow) {
      pageWindow.window.destroy();
      this.pageWindows.delete(id);
      return { id, closed: true };
    }
    return { id, closed: false };
  }

  setTaskbarProgress(progress: number | null) {
    const main = this.windows.get(WindowType.MAIN)?.getWindow();
    if (!main) {
      throw new Error('Main window not available');
    }

    this.taskbarService.setProgress(main, progress);
    return { progress: this.taskbarService.getState().progress };
  }

  setTaskbarOverlayIcon(icon: string | null, description?: string) {
    const main = this.windows.get(WindowType.MAIN)?.getWindow();
    if (!main) {
      throw new Error('Main window not available');
    }

    this.taskbarService.setOverlayIcon(main, icon, description);
    return { overlayIcon: this.taskbarService.getState().overlayIcon };
  }

  flashFrame(flag: boolean = true) {
    const main = this.windows.get(WindowType.MAIN)?.getWindow();
    if (!main) {
      throw new Error('Main window not available');
    }

    this.taskbarService.flashFrame(main, flag);
    return { flashing: flag };
  }

  setBadgeCount(count: number) {
    const main = this.windows.get(WindowType.MAIN)?.getWindow();
    if (!main) {
      throw new Error('Main window not available');
    }

    this.taskbarService.setBadgeCount(main, count);
    return { badgeCount: this.taskbarService.getState().badgeCount };
  }

  resetTaskbar() {
    const main = this.windows.get(WindowType.MAIN)?.getWindow();
    if (!main) {
      throw new Error('Main window not available');
    }

    this.taskbarService.reset(main);
    return { reset: true };
  }
}

