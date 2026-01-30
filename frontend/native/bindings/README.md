# Native C++ Addon for Windows Integration

This directory contains C++ native addon code for Windows OS integration using Node-API (N-API).

## Features

- **Windows Version Detection**: Get detailed Windows OS version information
- **Windows Startup**: Add/remove application from Windows startup
- **Windows Registry**: Read/write Windows registry values
- **Native Notifications**: Display Windows native notifications

## Prerequisites

### Windows Build Tools

```bash
npm install --global windows-build-tools
# OR
npm install --global --production windows-build-tools
```

### Visual Studio Build Tools

- Visual Studio 2019 or later with C++ development tools
- Windows SDK

## Building the Addon

### Install Dependencies

```bash
cd frontend
npm install
```

### Build Native Addon

```bash
npm run rebuild-native
```

Or manually:

```bash
cd native/bindings
node-gyp configure
node-gyp build
```

## Usage in Electron Main Process

```typescript
import { NativeService } from './services/native/NativeService';

const nativeService = new NativeService();

// Get Windows version
const version = await nativeService.executeNativeFunction('getWindowsVersion');

// Set Windows startup
await nativeService.executeNativeFunction('setWindowsStartup', true);

// Show notification
await nativeService.executeNativeFunction('showNotification', 'Title', 'Message');
```

## API Reference

### `getWindowsVersion()`

Returns the Windows OS version as a string.

**Returns**: `Promise<string>`

**Example**:
```javascript
const version = await nativeAddon.getWindowsVersion();
console.log(version); // "10.0.19041"
```

### `setWindowsStartup(enable: boolean)`

Add or remove application from Windows startup.

**Parameters**:
- `enable` (boolean): true to add, false to remove

**Returns**: `Promise<boolean>` - Success status

**Example**:
```javascript
const success = await nativeAddon.setWindowsStartup(true);
```

### `showNotification(title: string, message: string)`

Display a native Windows notification.

**Parameters**:
- `title` (string): Notification title
- `message` (string): Notification message

**Returns**: `Promise<boolean>` - Success status

**Example**:
```javascript
await nativeAddon.showNotification('Update Available', 'New version is ready to install');
```

## Architecture

```
native/bindings/
├── binding.gyp          # Node-GYP build configuration
├── src/
│   ├── native_addon.cc  # Main N-API entry point
│   ├── windows_api.cc   # Windows API implementations
│   └── windows_api.h    # Windows API header
└── build/
    └── Release/
        └── native_addon.node  # Compiled binary
```

## Error Handling

All native functions include error handling and will throw JavaScript exceptions on failure:

```typescript
try {
  await nativeService.executeNativeFunction('setWindowsStartup', true);
} catch (error) {
  console.error('Native function failed:', error);
}
```

## Platform Support

- ✅ Windows 10/11 (x64)
- ⚠️ Windows 7/8 (Limited support)
- ❌ macOS (Stub implementations)
- ❌ Linux (Stub implementations)

## Troubleshooting

### Build Errors

If you encounter build errors:

1. Ensure Visual Studio Build Tools are installed
2. Try rebuilding with verbose output:
   ```bash
   node-gyp rebuild --verbose
   ```

### Runtime Errors

If the addon fails to load:

1. Check that the addon was built for the correct Electron version
2. Rebuild for Electron:
   ```bash
   npm run rebuild-native
   ```

## Contributing

When adding new native functions:

1. Add function declaration in `windows_api.h`
2. Implement in `windows_api.cc`
3. Expose via N-API in `native_addon.cc`
4. Add TypeScript types in `NativeService.ts`
5. Update this README

## Security Considerations

- Native addons have full system access
- Always validate inputs before passing to native code
- Use IPC layer to control access from renderer process
- Never expose native addon directly to renderer
