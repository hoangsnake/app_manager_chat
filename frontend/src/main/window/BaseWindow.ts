import { BrowserWindow, BrowserWindowConstructorOptions } from 'electron';

export interface IWindow {
  create(): Promise<void>;
  show(): void;
  hide(): void;
  destroy(): void;
  getWindow(): BrowserWindow | null;
  isDestroyed(): boolean;
}

export abstract class BaseWindow implements IWindow {
  protected window: BrowserWindow | null = null;
  protected options: BrowserWindowConstructorOptions;

  constructor(options: BrowserWindowConstructorOptions) {
    this.options = options;
  }

  abstract create(): Promise<void>;

  show(): void {
    if (this.window && !this.window.isDestroyed()) {
      this.window.show();
    }
  }

  hide(): void {
    if (this.window && !this.window.isDestroyed()) {
      this.window.hide();
    }
  }

  destroy(): void {
    if (this.window && !this.window.isDestroyed()) {
      this.window.destroy();
      this.window = null;
    }
  }

  getWindow(): BrowserWindow | null {
    return this.window;
  }

  isDestroyed(): boolean {
    return !this.window || this.window.isDestroyed();
  }
}

