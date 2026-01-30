import { BrowserWindow, BrowserWindowConstructorOptions, app } from 'electron';
import * as path from 'path';
import { BaseWindow } from './BaseWindow';
import { APP_CONFIG } from '../config/app.config';

export class MainWindow extends BaseWindow {
  constructor() {
    // Get correct paths for production vs development
    const isDev = process.env.NODE_ENV === 'development';
    const appPath = app.getAppPath();
    
    // Preload path - in production, it's in app.asar or app.asar.unpacked
    const preloadPath = isDev
      ? path.join(__dirname, '../preload/index.js')
      : path.join(appPath, 'out/preload/index.js');
    const iconPath = isDev
      ? path.join(__dirname, '../../resources/icon.png')
      : path.join(appPath, 'resources/icon.png');

    const options: BrowserWindowConstructorOptions = {
      width: APP_CONFIG.MAIN_WINDOW.width,
      height: APP_CONFIG.MAIN_WINDOW.height,
      minWidth: APP_CONFIG.MAIN_WINDOW.minWidth,
      minHeight: APP_CONFIG.MAIN_WINDOW.minHeight,
      show: false,
      autoHideMenuBar: true,
      icon: iconPath,
      webPreferences: {
        preload: preloadPath,
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: false,
        webSecurity: true,
        // Disable background throttling to prevent GPU process issues
        backgroundThrottling: false,
      },
      // Taskbar visible
      skipTaskbar: false,
    };

    super(options);
  }

  async create(): Promise<void> {
    this.window = new BrowserWindow(this.options);

    // Ready to show optimization
    this.window.once('ready-to-show', () => {
      this.show();
    });

    // Load renderer
    const isDev = process.env.NODE_ENV === 'development';
    
    if (process.env.ELECTRON_RENDERER_URL) {
      // Development mode with Vite dev server
      await this.window.loadURL(process.env.ELECTRON_RENDERER_URL);
    } else {
      // Production mode - load from app.asar
      const appPath = app.getAppPath();
      const htmlPath = isDev
        ? path.join(__dirname, '../renderer/index.html')
        : path.join(appPath, 'out/renderer/index.html');
      
      console.log('[MainWindow] Loading HTML...');
      console.log('  - App path:', appPath);
      console.log('  - __dirname:', __dirname);
      console.log('  - isDev:', isDev);
      console.log('  - HTML path:', htmlPath);
      
      try {
        await this.window.loadFile(htmlPath);
        console.log('✅ Successfully loaded HTML from:', htmlPath);
      } catch (error: any) {
        console.error('❌ Failed to load HTML file:', error.message);
        console.error('  Error details:', error);
        
        // Fallback: try alternative paths
        const altPaths = [
          path.join(appPath, 'out/renderer/index.html'),
          path.join(process.resourcesPath || appPath, 'app/out/renderer/index.html'),
          path.join(__dirname, '../../out/renderer/index.html'),
        ];
        
        let loaded = false;
        for (const altPath of altPaths) {
          try {
            console.log('  🔄 Trying alternative path:', altPath);
            await this.window.loadFile(altPath);
            console.log('  ✅ Successfully loaded from:', altPath);
            loaded = true;
            break;
          } catch (e: any) {
            console.error('  ❌ Failed:', altPath, e.message);
          }
        }
        
        if (!loaded) {
          console.error('❌ Could not load HTML from any path!');
          // Show error to user
          this.window.webContents.once('did-fail-load', (event, errorCode, errorDescription) => {
            console.error('WebContents failed to load:', errorCode, errorDescription);
          });
        }
      }
    }

    // Open DevTools in development
    if (isDev) {
      this.window.webContents.openDevTools();
    }

    // Handle window close
    this.window.on('closed', () => {
      this.window = null;
    });
  }
}

