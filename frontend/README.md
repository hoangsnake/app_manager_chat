# Electron Auto Update App (Frontend)

Desktop application built with Electron + React featuring auto update, multiple window types, and native Windows integration.

## 🏗️ Architecture

```
frontend/
├── src/
│   ├── main/                    # Electron Main Process
│   │   ├── window/              # Window management
│   │   │   ├── WindowManager.ts
│   │   │   ├── MainWindow.ts    # Taskbar window
│   │   │   ├── OverlayWindow.ts # Always-on-top window
│   │   │   └── TrayWindow.ts    # System tray window
│   │   ├── ipc/                 # IPC communication
│   │   │   ├── ipc.registry.ts
│   │   │   └── handlers/
│   │   ├── services/
│   │   │   ├── update/          # Auto update service
│   │   │   ├── native/          # Native C++ adapter
│   │   │   └── system/          # System-level features
│   │   └── config/
│   ├── preload/                 # Preload scripts
│   │   └── index.ts             # Context bridge
│   ├── renderer/                # React UI
│   │   └── src/
│   │       ├── App.tsx
│   │       └── App.css
│   └── native/
│       └── bindings/            # C++ native addons
└── package.json
```

## 🚀 Features

### Window Management
- **Main Window**: Standard application window (visible in taskbar)
- **Overlay Window**: Always-on-top floating window (not in taskbar)
- **Tray Window**: System tray integration with context menu

### Auto Update
- Check for updates from backend server
- Download updates with progress tracking
- Verify download integrity (SHA-256 checksum)
- Install and restart application
- Periodic background update checks

### Native Integration
- Windows OS API integration via C++ addons
- System information retrieval
- Registry operations (startup configuration)
- Power management monitoring

## 📋 Prerequisites

- Node.js >= 18.x
- npm or yarn
- For building C++ addons (optional):
  - Python 3.x
  - Visual Studio Build Tools (Windows)
  - node-gyp

## 🔧 Installation

```bash
cd frontend
npm install
```

## 🏃 Running

### Development Mode

```bash
npm run dev
```

This starts the Electron app with hot-reload for renderer process.

### Build

```bash
npm run build
```

Builds the application for production.

## 📦 Packaging

### Package for Current Platform

```bash
npm run dist
```

### Platform-Specific

```bash
# Windows
npm run dist:win

# macOS
npm run dist:mac

# Linux
npm run dist:linux
```

Output will be in `dist/` directory.

## 🔌 IPC Channels

### Window Management
- `app:window:minimize` - Minimize current window
- `app:window:maximize` - Maximize/restore current window
- `app:window:close` - Close current window
- `app:window:show-overlay` - Show overlay window
- `app:window:hide-overlay` - Hide overlay window

### Update Management
- `app:update:check` - Check for available updates
- `app:update:download` - Download update
- `app:update:install` - Install update and restart
- `app:update:status` - Get current update status

### System/Native
- `app:system:get-info` - Get system information
- `app:native:execute` - Execute native C++ function
- `app:info:version` - Get app version
- `app:info:platform` - Get platform

## 🛠️ Configuration

Edit `src/main/config/app.config.ts`:

```typescript
export const APP_CONFIG = {
  APP_NAME: 'ElectronAutoUpdateApp',
  APP_VERSION: '1.0.0',
  UPDATE_SERVER_URL: 'http://localhost:3000',
  UPDATE_CHECK_INTERVAL: 3600000, // 1 hour
  // ... other configs
};
```

## 🔐 Security

- Context isolation enabled
- Node integration disabled in renderer
- Sandbox mode enabled
- Content Security Policy enforced
- All IPC communication validated

## 🏭 Production Build Process

1. Build the application:
   ```bash
   npm run build
   ```

2. Package for distribution:
   ```bash
   npm run dist:win
   ```

3. Upload the installer to MinIO via backend

4. Create version record in database

## 📚 API Usage from Renderer

```typescript
// Check for updates
const updateInfo = await window.electronAPI.update.check();

// Download update
await window.electronAPI.update.download();

// Install update
window.electronAPI.update.install();

// Get app version
const version = await window.electronAPI.app.getVersion();

// Get system info
const sysInfo = await window.electronAPI.app.getSystemInfo();

// Execute native function (if addon loaded)
const result = await window.electronAPI.native.execute('functionName', arg1, arg2);
```

## 🧪 Development

### Project Structure Conventions

- Main process = Backend of desktop app
- Renderer process = Frontend (React)
- Preload = Secure bridge between main and renderer
- Services = Business logic layer
- IPC Handlers = Thin controllers

### Adding New Windows

1. Create window class extending `BaseWindow`
2. Implement `create()`, `show()`, `hide()`, `destroy()`
3. Register in `WindowManager`
4. Add type to `WindowType` enum

### Adding New IPC Channels

1. Add channel constant to `ipc.types.ts`
2. Create handler in `ipc/handlers/`
3. Register handler in `ipc.registry.ts`
4. Expose API in `preload/index.ts`
5. Update TypeScript types

## 🐛 Debugging

### Main Process

```bash
npm run start:dev
```

Then use Chrome DevTools for main process debugging.

### Renderer Process

DevTools automatically opens in development mode.

### Native Addon

Use Visual Studio debugger or add console logs in C++ code.

## 📖 Additional Resources

- [Electron Documentation](https://www.electronjs.org/docs)
- [electron-builder](https://www.electron.build/)
- [Node-API (N-API)](https://nodejs.org/api/n-api.html)
