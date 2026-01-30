export const APP_CONFIG = {
  APP_NAME: 'ElectronAutoUpdateApp',
  APP_VERSION: '1.2.5',
  
  // Update Server Configuration
  UPDATE_SERVER_URL: process.env.UPDATE_SERVER_URL || 'http://localhost:3000',
  UPDATE_CHECK_INTERVAL: 3600000, // 1 hour in milliseconds
  
  // Window Configuration
  MAIN_WINDOW: {
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
  },
  
  OVERLAY_WINDOW: {
    width: 420,
    height: 520,
  },
  
  TRAY_WINDOW: {
    width: 300,
    height: 400,
  },

  PAGE_WINDOW: {
    width: 1000,
    height: 700,
    minWidth: 720,
    minHeight: 560,
  },
  
  // Platform
  PLATFORM: process.platform === 'win32' ? 'windows' : process.platform === 'darwin' ? 'macos' : 'linux',

  // Auto start
  AUTO_START: true,
} as const;

