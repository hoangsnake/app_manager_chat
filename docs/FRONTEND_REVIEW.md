# 📋 Frontend Electron App - Review Checklist & Terminology Guide

> **Mục đích**: File này giúp bạn review và hiểu rõ từng phần trong `frontend/` - Electron Desktop Application  
> **Cách dùng**: Đánh dấu ✅ vào các mục bạn đã hiểu/đã review, ghi chú nếu cần

---

## 📚 Mục lục

1. [Tổng quan về Frontend](#1-tổng-quan-về-frontend)
2. [Cấu trúc thư mục Root Level](#2-cấu-trúc-thư-mục-root-level)
3. [Source Code - src/](#3-source-code---src)
4. [Build Output & Runtime](#4-build-output--runtime)
5. [Configuration Files](#5-configuration-files)
6. [Scripts & Utilities](#6-scripts--utilities)
7. [Native Addons](#7-native-addons)
8. [Thuật ngữ chuyên ngành](#8-thuật-ngữ-chuyên-ngành)

---

## 1. Tổng quan về Frontend

### ✅ Checklist hiểu biết cơ bản

- [ ] **Frontend là gì?**
  - `frontend/` không chỉ là UI, mà là **toàn bộ Electron Desktop Application**
  - Bao gồm: Main Process, Preload, Renderer (React UI), Native Addons, Build Config

- [ ] **Electron Architecture - 3 Process chính:**
  - **Main Process**: Chạy Node.js, quản lý app lifecycle, tạo windows
  - **Renderer Process**: Chạy Chromium, hiển thị UI (React)
  - **Preload Script**: Bridge an toàn giữa Main và Renderer

- [ ] **Build Flow:**
  - Source code (`src/`) → Build tool (electron-vite) → Output (`out/`) → Package (electron-builder) → Installer (`dist/`)

---

## 2. Cấu trúc thư mục Root Level

### 2.1 Thư mục Source Code

#### ✅ `src/` - Source code chính
- [ ] **Vị trí**: `frontend/src/`
- [ ] **Mục đích**: Chứa toàn bộ source code TypeScript/React
- [ ] **Cấu trúc con**:
  - `src/main/` - Main Process code
  - `src/preload/` - Preload scripts
  - `src/renderer/` - React UI code
  - `src/shared/` - Code dùng chung giữa các process

#### ✅ `resources/` - Static Resources
- [ ] **Vị trí**: `frontend/resources/`
- [ ] **Mục đích**: Chứa icon, image, static files không cần build
- [ ] **Files hiện có**:
  - `icon.png` - App icon (sẽ được convert sang .ico/.icns)
  - `tray-icon.svg` - Icon cho system tray
- [ ] **Khi nào dùng**: Electron-builder sẽ copy vào app package

#### ✅ `scripts/` - Utility Scripts
- [ ] **Vị trí**: `frontend/scripts/`
- [ ] **Mục đích**: Scripts tự động hóa (sync version, convert icon, build wrapper)
- [ ] **Files**:
  - `sync-version.js` - Đồng bộ version giữa package.json và các nơi khác
  - `convert-icon.js` - Convert icon PNG → ICO/ICNS
  - `convert-png-to-ico.js` - Convert PNG → ICO cho Windows
  - `build.js` - Wrapper script cho build process
- [ ] **Khi nào chạy**: Khi bạn chạy `npm run version:sync`, `npm run icon:sync`, etc.

#### ✅ `native/` - Native C++ Addons
- [ ] **Vị trí**: `frontend/native/bindings/`
- [ ] **Mục đích**: Chứa C++ code để gọi Windows API
- [ ] **Cấu trúc**:
  - `binding.gyp` - Config cho node-gyp (build tool)
  - `src/*.cc, *.h` - C++ source code
  - `package.json` - Package riêng cho native module
- [ ] **Khi nào build**: Khi chạy `npm run build-native` hoặc `npm run rebuild-native`

### 2.2 Thư mục Build Output (KHÔNG SỬA CODE Ở ĐÂY)

#### ✅ `out/` - Electron-Vite Build Output
- [ ] **Vị trí**: `frontend/out/`
- [ ] **Mục đích**: Output của `electron-vite build`
- [ ] **Cấu trúc**:
  - `out/main/` - Compiled Main Process (từ `src/main/`)
  - `out/preload/` - Compiled Preload (từ `src/preload/`)
  - `out/renderer/` - Compiled Renderer bundle (từ `src/renderer/`)
- [ ] **Khi nào tạo**: Khi chạy `npm run build` hoặc `npm run dev`
- [ ] **Lưu ý**: 
  - ⚠️ **KHÔNG SỬA CODE TRỰC TIẾP** trong `out/`
  - Có thể xóa sạch, sẽ được build lại
  - Đã được ignore trong `.gitignore`

#### ✅ `build/` - Electron-Builder Intermediate
- [ ] **Vị trí**: `frontend/build/`
- [ ] **Mục đích**: Intermediate files khi electron-builder đóng gói app
- [ ] **Khi nào tạo**: Khi chạy `npm run pack` hoặc `npm run dist*`
- [ ] **Lưu ý**: 
  - Output tạm, có thể xóa
  - Đã được ignore trong `.gitignore`

#### ✅ `dist/` - Final Installer Output
- [ ] **Vị trí**: `frontend/dist/`
- [ ] **Mục đích**: Chứa installer file cuối cùng (.exe, .dmg, .AppImage)
- [ ] **Khi nào tạo**: Khi chạy `npm run dist`, `npm run dist:win`, etc.
- [ ] **Lưu ý**: 
  - Đây là sản phẩm cuối để phân phối
  - Đã được ignore trong `.gitignore`

#### ✅ `node_modules/` - Dependencies
- [ ] **Vị trí**: `frontend/node_modules/`
- [ ] **Mục đích**: Tất cả npm packages được cài đặt
- [ ] **Khi nào tạo**: Khi chạy `npm install`
- [ ] **Lưu ý**: 
  - Không sửa code trong đây
  - Có thể xóa và `npm install` lại
  - Đã được ignore trong `.gitignore`

### 2.3 Thư mục Development Tools

#### ✅ `.vscode/` - VS Code Configuration
- [ ] **Vị trí**: `frontend/.vscode/`
- [ ] **Mục đích**: Cấu hình riêng cho VS Code workspace
- [ ] **Files**:
  - `launch.json` - Debug configuration (F5 để debug Electron)
  - `settings.json` - Workspace settings (path alias, format, etc.)
  - `extensions.json` - Recommended extensions
- [ ] **Khi nào dùng**: Chỉ khi mở `frontend/` trong VS Code
- [ ] **Lưu ý**: Có thể commit để team dùng chung, hoặc ignore nếu quá cá nhân

---

## 3. Source Code - src/

### 3.1 Main Process - `src/main/`

#### ✅ Entry Point
- [ ] **File**: `src/main/index.ts`
- [ ] **Mục đích**: Entry point của Main Process, Electron sẽ load file này đầu tiên
- [ ] **Nội dung chính**:
  - Khởi tạo Application class
  - Register IPC handlers
  - Tạo windows
  - Setup global shortcuts
  - Initialize services (Update, Native, System, Task)
- [ ] **Khi nào chạy**: Khi Electron app khởi động

#### ✅ Configuration
- [ ] **File**: `src/main/config/app.config.ts`
- [ ] **Mục đích**: Chứa constants, config cho app (URL, paths, environment)
- [ ] **Ví dụ**: API URL, update server URL, app paths

#### ✅ IPC System - `src/main/ipc/`

##### IPC Registry
- [ ] **File**: `src/main/ipc/ipc.registry.ts`
- [ ] **Mục đích**: Đăng ký tất cả IPC handlers (điểm trung tâm)
- [ ] **Cách hoạt động**: 
  - Import tất cả handlers
  - Register với `ipcMain.handle()` hoặc `ipcMain.on()`
  - Map channel name → handler function

##### IPC Types
- [ ] **File**: `src/main/ipc/ipc.types.ts`
- [ ] **Mục đích**: TypeScript types cho IPC messages (request/response types)
- [ ] **Lưu ý**: Đảm bảo type-safe giữa main và renderer

##### IPC Handlers - `src/main/ipc/handlers/`
- [ ] **File**: `src/main/ipc/handlers/base.handler.ts`
  - Base class cho các handler khác
- [ ] **File**: `src/main/ipc/handlers/window.handler.ts`
  - Xử lý IPC về window management (minimize, maximize, close, overlay, tray)
- [ ] **File**: `src/main/ipc/handlers/update.handler.ts`
  - Xử lý IPC về auto-update (check, download, install, status)
- [ ] **File**: `src/main/ipc/handlers/task.handler.ts`
  - Xử lý IPC về task management (CRUD tasks)
- [ ] **File**: `src/main/ipc/handlers/app.handler.ts`
  - Xử lý IPC về app info (version, platform, quit)

#### ✅ Window Management - `src/main/window/`

##### Window Manager
- [ ] **File**: `src/main/window/WindowManager.ts`
- [ ] **Mục đích**: Quản lý tất cả windows (singleton pattern)
- [ ] **Chức năng**:
  - Tạo, đóng, quản lý windows
  - Track window state
  - Window lifecycle

##### Window Types
- [ ] **File**: `src/main/window/BaseWindow.ts`
  - Base class cho tất cả windows
- [ ] **File**: `src/main/window/MainWindow.ts`
  - Main window (hiển thị trong taskbar)
- [ ] **File**: `src/main/window/OverlayWindow.ts`
  - Overlay window (always-on-top, không có taskbar)
- [ ] **File**: `src/main/window/TrayWindow.ts`
  - System tray window (ẩn, chỉ hiện khi click tray icon)
- [ ] **File**: `src/main/window/PageWindow.ts`
  - Page window (có thể là dynamic window cho các page khác nhau)
- [ ] **File**: `src/main/window/WindowManager.ts`
  - Manager để quản lý tất cả window types

#### ✅ Services - `src/main/services/`

##### Update Service
- [ ] **File**: `src/main/services/update/UpdateService.ts`
- [ ] **Mục đích**: Logic auto-update (check, download, verify, install)
- [ ] **Chức năng**:
  - Check update từ server
  - Download update file
  - Verify checksum (SHA-256)
  - Install và restart app
  - Periodic background check

##### Native Service
- [ ] **File**: `src/main/services/native/NativeService.ts`
- [ ] **Mục đích**: Wrapper cho C++ native addon
- [ ] **Chức năng**:
  - Load native module (.node file)
  - Expose native functions cho IPC
  - Error handling

##### System Service
- [ ] **File**: `src/main/services/system/SystemService.ts`
- [ ] **Mục đích**: Lấy thông tin hệ thống (OS, CPU, memory, etc.)
- [ ] **Chức năng**:
  - Get system info
  - Get performance metrics
  - Platform detection

##### Task Service
- [ ] **File**: `src/main/services/task/TaskService.ts`
- [ ] **Mục đích**: Quản lý tasks (CRUD, storage)
- [ ] **Chức năng**:
  - Create, read, update, delete tasks
  - Persist to storage (có thể là file hoặc database)
  - Task filtering, sorting

##### Taskbar Service
- [ ] **File**: `src/main/services/taskbar/TaskbarService.ts`
- [ ] **Mục đích**: Tương tác với Windows taskbar
- [ ] **Chức năng**:
  - Set progress bar
  - Set overlay icon
  - Set badge count
  - Flash frame

### 3.2 Preload - `src/preload/`

#### ✅ Preload Script
- [ ] **File**: `src/preload/index.ts`
- [ ] **Mục đích**: Bridge an toàn giữa Main Process và Renderer Process
- [ ] **Cách hoạt động**:
  - Chạy trong context đặc biệt (có Node.js APIs nhưng không có DOM)
  - Dùng `contextBridge.exposeInMainWorld()` để expose API cho renderer
  - Wrapper `ipcRenderer` calls thành functions an toàn
- [ ] **Ví dụ API exposed**:
  - `window.electron.window.minimize()`
  - `window.electron.update.check()`
  - `window.electron.system.getInfo()`
- [ ] **Khi nào chạy**: Mỗi khi BrowserWindow được tạo (nếu config có `preload`)

#### ✅ Preload Type Definitions
- [ ] **File**: `src/preload/preload.d.ts`
- [ ] **Mục đích**: TypeScript definitions cho APIs được expose
- [ ] **Lưu ý**: Renderer (React) sẽ dùng file này để có type hints

### 3.3 Renderer - `src/renderer/`

#### ✅ HTML Entry
- [ ] **File**: `src/renderer/index.html`
- [ ] **Mục đích**: HTML file gốc cho renderer process
- [ ] **Nội dung**: 
  - Root `<div id="root">` cho React
  - Script tag load React bundle
- [ ] **Khi nào dùng**: Electron sẽ load file này khi tạo BrowserWindow

#### ✅ React Application - `src/renderer/src/`

##### Entry Point
- [ ] **File**: `src/renderer/src/main.tsx`
- [ ] **Mục đích**: Entry point của React app
- [ ] **Nội dung**: 
  - Import React, ReactDOM
  - Render `<App />` vào DOM
  - Setup React Router (nếu có)

##### Root Component
- [ ] **File**: `src/renderer/src/App.tsx`
- [ ] **Mục đích**: Root component của React app
- [ ] **Nội dung**: 
  - Layout chính
  - Routing
  - Global state management (nếu có)

##### Pages - `src/renderer/src/pages/`
- [ ] **File**: `src/renderer/src/pages/Dashboard.tsx` - Trang dashboard
- [ ] **File**: `src/renderer/src/pages/Tasks.tsx` - Trang quản lý tasks
- [ ] **File**: `src/renderer/src/pages/Settings.tsx` - Trang settings
- [ ] **File**: `src/renderer/src/pages/SystemInfo.tsx` - Trang thông tin hệ thống
- [ ] **File**: `src/renderer/src/pages/Logs.tsx` - Trang logs
- [ ] **File**: `src/renderer/src/pages/Tools.tsx` - Trang tools
- [ ] **File**: `src/renderer/src/pages/About.tsx` - Trang about

##### Components - `src/renderer/src/components/`
- [ ] **File**: `src/renderer/src/components/Navigation.tsx` - Navigation bar
- [ ] **File**: `src/renderer/src/components/TaskSidebar.tsx` - Sidebar hiển thị tasks
- [ ] **File**: `src/renderer/src/components/TaskDetailPanel.tsx` - Panel chi tiết task
- [ ] **File**: `src/renderer/src/components/QuickAddTask.tsx` - Component thêm task nhanh
- [ ] **File**: `src/renderer/src/components/Statistics.tsx` - Component thống kê
- [ ] **File**: `src/renderer/src/components/CalendarView.tsx` - Calendar view
- [ ] **File**: `src/renderer/src/components/ProjectManager.tsx` - Quản lý projects
- [ ] **File**: `src/renderer/src/components/TagManager.tsx` - Quản lý tags
- [ ] **File**: `src/renderer/src/components/AutoUpdate.tsx` - UI cho auto-update
- [ ] **File**: `src/renderer/src/components/VersionInfo.tsx` - Hiển thị version
- [ ] **File**: `src/renderer/src/components/Versions.tsx` - List versions
- [ ] **File**: `src/renderer/src/components/PerformanceMonitor.tsx` - Monitor performance
- [ ] **File**: `src/renderer/src/components/NativeModule.tsx` - Test native module
- [ ] **File**: `src/renderer/src/components/WindowControls.tsx` - Window control buttons
- [ ] **File**: `src/renderer/src/components/layout/` - Layout components
- [ ] **File**: `src/renderer/src/components/features/` - Feature-specific components

##### Hooks - `src/renderer/src/hooks/`
- [ ] **File**: `src/renderer/src/hooks/useElectron.ts`
- [ ] **Mục đích**: Custom React hook để gọi Electron APIs
- [ ] **Cách dùng**: 
  ```typescript
  const { window, update, system } = useElectron();
  window.minimize();
  ```

##### Services - `src/renderer/src/services/`
- [ ] **File**: `src/renderer/src/services/dataService.ts`
  - Service quản lý data (có thể là local storage, API calls)
- [ ] **File**: `src/renderer/src/services/reminderService.ts`
  - Service quản lý reminders/notifications

##### Types - `src/renderer/src/types/`
- [ ] **File**: `src/renderer/src/types/task.ts`
- [ ] **Mục đích**: TypeScript types cho Task entity

##### Utils - `src/renderer/src/utils/`
- [ ] **File**: `src/renderer/src/utils/i18n.ts`
  - Internationalization (đa ngôn ngữ)
- [ ] **File**: `src/renderer/src/utils/quickAddParser.ts`
  - Parser cho quick add task (parse text input)

##### Assets - `src/renderer/src/assets/`
- [ ] **File**: `src/renderer/src/assets/main.css` - Main stylesheet
- [ ] **File**: `src/renderer/src/assets/base.css` - Base styles
- [ ] **File**: `src/renderer/src/assets/electron.svg` - Electron logo
- [ ] **File**: `src/renderer/src/assets/wavy-lines.svg` - SVG graphics

##### Environment Types
- [ ] **File**: `src/renderer/src/env.d.ts`
- [ ] **Mục đích**: TypeScript definitions cho Vite environment variables

### 3.4 Shared - `src/shared/`

#### ✅ Constants
- [ ] **File**: `src/shared/constants/ipc.channels.ts`
- [ ] **Mục đích**: Single source of truth cho IPC channel names
- [ ] **Nội dung**: 
  - Tất cả channel names dạng `'app:domain:action'`
  - Ví dụ: `'app:window:minimize'`, `'app:update:check'`
- [ ] **Lưu ý**: 
  - Import bởi main, preload, và renderer
  - Tránh hardcode string, dễ typo

#### ✅ Types
- [ ] **File**: `src/shared/types/ipc.types.ts`
  - Types cho IPC messages (request/response)
- [ ] **File**: `src/shared/types/task.types.ts`
  - Types cho Task entity (dùng chung main + renderer)
- [ ] **File**: `src/shared/types/index.ts`
  - Export tất cả types

#### ✅ Index
- [ ] **File**: `src/shared/index.ts`
- [ ] **Mục đích**: Export tất cả shared code

---

## 4. Build Output & Runtime

### ✅ Build Flow

- [ ] **Step 1: TypeScript Compilation**
  - `tsc --noEmit` (typecheck) hoặc `electron-vite build`
  - Input: `src/**/*.ts`, `src/**/*.tsx`
  - Output: `out/main/`, `out/preload/`, `out/renderer/`

- [ ] **Step 2: Bundling**
  - electron-vite dùng Rollup/Vite để bundle
  - Tree-shaking, minification
  - Output: Single JS files hoặc chunks

- [ ] **Step 3: Packaging**
  - electron-builder đọc `electron-builder.yml`
  - Copy files từ `out/`, `resources/`, `native/bindings/build/Release/*.node`
  - Tạo installer (.exe, .dmg, .AppImage)
  - Output: `dist/`

### ✅ Runtime Flow

- [ ] **App Startup:**
  1. Electron load `out/main/index.js` (Main Process)
  2. Main Process tạo BrowserWindow với `preload: 'out/preload/index.js'`
  3. Preload script chạy, expose APIs qua `contextBridge`
  4. BrowserWindow load `out/renderer/index.html`
  5. React app mount vào DOM
  6. Renderer gọi `window.electron.*` APIs (qua preload) → IPC → Main Process

---

## 5. Configuration Files

### 5.1 Build Configuration

#### ✅ `electron.vite.config.ts`
- [ ] **Mục đích**: Config cho electron-vite (build tool)
- [ ] **Nội dung chính**:
  - `main`: Config cho Main Process build
    - `outDir: 'out/main'`
    - `input: 'src/main/index.ts'`
    - `alias: { '@shared', '@main' }`
  - `preload`: Config cho Preload build
    - `outDir: 'out/preload'`
    - `input: 'src/preload/index.ts'`
    - `alias: { '@shared' }`
  - `renderer`: Config cho Renderer build
    - `outDir: 'out/renderer'`
    - `input: 'src/renderer/index.html'`
    - `plugins: [react()]`
    - `alias: { '@shared', '@renderer' }`
- [ ] **Khi nào dùng**: Khi chạy `npm run dev`, `npm run build`

#### ✅ `electron-builder.yml`
- [ ] **Mục đích**: Config cho electron-builder (packaging tool)
- [ ] **Nội dung chính**:
  - `appId`, `productName`: App metadata
  - `directories`: `output: dist`, `buildResources: build`
  - `files`: Files cần include trong package
  - `publish`: Auto-update config (provider, URL)
  - `win`, `mac`, `linux`: Platform-specific config
    - `target`: Installer type (nsis, dmg, AppImage, deb)
    - `icon`: Icon file path
  - `nsis`: NSIS installer config (Windows)
  - `asar: true`: Archive app files
- [ ] **Khi nào dùng**: Khi chạy `npm run pack`, `npm run dist*`

#### ✅ `dev-app-update.yml`
- [ ] **Mục đích**: Config cho electron-updater trong dev/test
- [ ] **Nội dung**: Update server URL, provider
- [ ] **Khi nào dùng**: Khi app chạy và check update

### 5.2 TypeScript Configuration

#### ✅ `tsconfig.json`
- [ ] **Mục đích**: Config cho TypeScript compiler
- [ ] **Nội dung**:
  - `target`: ES version (ES2020, ES2022, etc.)
  - `module`: Module system (ESNext, CommonJS)
  - `lib`: Library types (DOM, ES2020, etc.)
  - `paths`: Path aliases (`@shared`, `@main`, `@renderer`)
  - `strict`: Strict mode
- [ ] **Khi nào dùng**: Khi chạy `tsc` hoặc `npm run typecheck`

### 5.3 Code Quality Configuration

#### ✅ `eslint.config.mjs`
- [ ] **Mục đích**: Config cho ESLint (linter)
- [ ] **Nội dung**: Rules cho code style, errors, imports
- [ ] **Khi nào dùng**: Khi chạy ESLint hoặc editor có ESLint extension

#### ✅ `.prettierrc.yaml` + `.prettierignore`
- [ ] **Mục đích**: Config cho Prettier (formatter)
- [ ] **Nội dung**: 
  - `.prettierrc.yaml`: Format rules (indent, quotes, semicolons)
  - `.prettierignore`: Files không format
- [ ] **Khi nào dùng**: Khi chạy Prettier hoặc editor có Prettier extension

#### ✅ `.editorconfig`
- [ ] **Mục đích**: Config chung cho editors (indent, newline, encoding)
- [ ] **Khi nào dùng**: Khi editor hỗ trợ EditorConfig

### 5.4 Package Management

#### ✅ `package.json`
- [ ] **Mục đích**: NPM package manifest
- [ ] **Nội dung chính**:
  - `name`, `version`, `description`
  - `main: "./out/main/index.js"` - Entry point cho Electron
  - `scripts`: NPM scripts
    - `dev`: Development mode
    - `build`: Build production
    - `typecheck`: Type check
    - `pack`, `dist*`: Package app
    - `build-native`, `rebuild-native`: Build native addon
    - `version:sync`, `icon:sync`, `icon:convert`: Utility scripts
  - `dependencies`: Runtime dependencies
    - `electron`, `electron-updater`, `axios`, `semver`
  - `devDependencies`: Dev-only dependencies
    - `electron-vite`, `electron-builder`, `typescript`, `react`, `vite`

#### ✅ `.npmrc`
- [ ] **Mục đích**: Config cho npm (registry, cache, proxy, mirrors)
- [ ] **Nội dung**: 
  - Electron mirror (nếu dùng mirror)
  - electron-builder binaries mirror
- [ ] **Khi nào dùng**: Khi chạy `npm install`

### 5.5 Git Configuration

#### ✅ `.gitignore`
- [ ] **Mục đích**: Files/folders không commit vào Git
- [ ] **Nội dung**: 
  - `node_modules/`
  - `out/`, `dist/`, `build/`
  - `.DS_Store`, `*.log`

---

## 6. Scripts & Utilities

### ✅ Scripts trong `package.json`

- [ ] **`npm run dev`**
  - Command: `electron-vite dev`
  - Mục đích: Chạy app ở development mode với hot-reload
  - Output: Build vào `out/` (có thể là in-memory)

- [ ] **`npm run build`**
  - Command: `npm run typecheck && electron-vite build`
  - Mục đích: Build production
  - Output: `out/main/`, `out/preload/`, `out/renderer/`

- [ ] **`npm run typecheck`**
  - Command: `tsc --noEmit`
  - Mục đích: Check TypeScript types không build
  - Output: Console errors nếu có type errors

- [ ] **`npm run preview`**
  - Command: `electron-vite preview`
  - Mục đích: Preview build output

- [ ] **`npm run pack`**
  - Command: `electron-builder --dir`
  - Mục đích: Package app nhưng không tạo installer
  - Output: `dist/` (unpacked app)

- [ ] **`npm run dist`**
  - Command: `electron-builder`
  - Mục đích: Tạo installer cho tất cả platforms
  - Output: `dist/*.exe`, `*.dmg`, `*.AppImage`

- [ ] **`npm run dist:win`**, `dist:mac`, `dist:linux`**
  - Command: `electron-builder --win/mac/linux`
  - Mục đích: Tạo installer cho platform cụ thể

- [ ] **`npm run postinstall`**
  - Command: `electron-builder install-app-deps`
  - Mục đích: Cài native dependencies sau khi `npm install`
  - Khi nào chạy: Tự động sau `npm install`

- [ ] **`npm run build-native`**
  - Command: `cd native/bindings && node-gyp configure && node-gyp build`
  - Mục đích: Build C++ native addon lần đầu

- [ ] **`npm run rebuild-native`**
  - Command: `cd native/bindings && node-gyp rebuild`
  - Mục đích: Rebuild native addon (nhanh hơn build-native)

- [ ] **`npm run version:sync`**
  - Command: `node scripts/sync-version.js`
  - Mục đích: Đồng bộ version giữa package.json và các nơi khác

- [ ] **`npm run icon:sync`**
  - Command: `node scripts/convert-icon.js`
  - Mục đích: Convert icon sang các format cần thiết

- [ ] **`npm run icon:convert`**
  - Command: `node scripts/convert-png-to-ico.js`
  - Mục đích: Convert PNG → ICO

---

## 7. Native Addons

### ✅ Cấu trúc Native Addon

- [ ] **`native/bindings/binding.gyp`**
  - Mục đích: Config cho node-gyp (build tool cho C++ addons)
  - Nội dung: 
    - Source files (`.cc`, `.h`)
    - Target name
    - Include directories
    - Libraries to link

- [ ] **`native/bindings/src/native_addon.cc`**
  - Mục đích: Entry point của native addon
  - Nội dung: 
    - Export functions cho Node.js
    - Wrapper cho C++ functions

- [ ] **`native/bindings/src/system_monitor.cc/h`**
  - Mục đích: C++ code để monitor system (CPU, memory, etc.)

- [ ] **`native/bindings/src/windows_api.cc/h`**
  - Mục đích: C++ code để gọi Windows API (Registry, Startup, Notifications)

- [ ] **`native/bindings/package.json`**
  - Mục đích: Package riêng cho native module
  - Nội dung: 
    - `gypfile: true` - Báo cho npm biết có binding.gyp
    - Dependencies cho build (nếu có)

### ✅ Build Process

- [ ] **node-gyp configure**
  - Tạo build files (Makefile, Visual Studio project)
  - Dựa trên `binding.gyp`

- [ ] **node-gyp build**
  - Compile C++ code
  - Link libraries
  - Output: `build/Release/*.node` (binary file)

- [ ] **Load trong Electron**
  - Main Process: `require('./native/bindings/build/Release/addon.node')`
  - Expose qua NativeService → IPC → Renderer

---

## 8. Thuật ngữ chuyên ngành

### 8.1 Electron Core Concepts

- [ ] **Main Process**
  - **Định nghĩa**: Process chính của Electron, chạy Node.js
  - **Vai trò**: 
    - Quản lý app lifecycle
    - Tạo và quản lý BrowserWindows
    - Tương tác với OS (file system, native APIs)
    - Xử lý IPC từ Renderer
  - **File**: `src/main/index.ts` → `out/main/index.js`

- [ ] **Renderer Process**
  - **Định nghĩa**: Process hiển thị UI, chạy Chromium
  - **Vai trò**: 
    - Render HTML/CSS/JS (React app)
    - Không có quyền truy cập Node.js APIs trực tiếp
    - Giao tiếp với Main qua IPC (qua Preload)
  - **File**: `src/renderer/**` → `out/renderer/**`

- [ ] **Preload Script**
  - **Định nghĩa**: Script chạy trước khi renderer load, trong context đặc biệt
  - **Vai trò**: 
    - Bridge an toàn giữa Main và Renderer
    - Expose APIs qua `contextBridge`
    - Tránh renderer truy cập trực tiếp Node.js APIs (security)
  - **File**: `src/preload/index.ts` → `out/preload/index.js`

- [ ] **BrowserWindow**
  - **Định nghĩa**: Class trong Electron để tạo native window
  - **Vai trò**: 
    - Tạo cửa sổ desktop
    - Load HTML/URL
    - Quản lý window state (minimize, maximize, close)

- [ ] **IPC (Inter-Process Communication)**
  - **Định nghĩa**: Cơ chế giao tiếp giữa Main Process và Renderer Process
  - **Cách hoạt động**: 
    - Renderer gửi message qua `ipcRenderer.send()` hoặc `ipcRenderer.invoke()`
    - Main nhận qua `ipcMain.on()` hoặc `ipcMain.handle()`
    - Preload expose wrapper functions
  - **Ví dụ**: 
    - Channel: `'app:window:minimize'`
    - Renderer: `window.electron.window.minimize()`
    - Preload: `ipcRenderer.send(IPC_CHANNELS.WINDOW_MINIMIZE)`
    - Main: `ipcMain.on(IPC_CHANNELS.WINDOW_MINIMIZE, handler)`

- [ ] **Context Bridge**
  - **Định nghĩa**: API của Electron để expose an toàn APIs từ Preload → Renderer
  - **Cách dùng**: 
    ```typescript
    contextBridge.exposeInMainWorld('electron', {
      window: { minimize: () => ipcRenderer.send(...) }
    });
    ```
  - **Lý do**: Security - renderer không thể truy cập Node.js APIs trực tiếp

### 8.2 Build Tools

- [ ] **electron-vite**
  - **Định nghĩa**: Build tool cho Electron apps, dựa trên Vite
  - **Vai trò**: 
    - Build Main, Preload, Renderer riêng biệt
    - Hot-reload trong dev
    - Tree-shaking, minification
  - **Config**: `electron.vite.config.ts`

- [ ] **Vite**
  - **Định nghĩa**: Build tool nhanh cho frontend (thay thế Webpack)
  - **Vai trò**: 
    - Dev server với HMR (Hot Module Replacement)
    - Build production với Rollup
  - **Dùng cho**: Renderer (React app)

- [ ] **Rollup**
  - **Định nghĩa**: Module bundler (dùng bởi Vite)
  - **Vai trò**: 
    - Bundle JS modules
    - Tree-shaking (loại bỏ code không dùng)
    - Code splitting

- [ ] **electron-builder**
  - **Định nghĩa**: Tool đóng gói Electron app thành installer
  - **Vai trò**: 
    - Tạo installer (.exe, .dmg, .AppImage)
    - Code signing
    - Auto-update setup
  - **Config**: `electron-builder.yml`

- [ ] **TypeScript (tsc)**
  - **Định nghĩa**: Type checker và compiler cho TypeScript
  - **Vai trò**: 
    - Check types
    - Compile TS → JS
  - **Config**: `tsconfig.json`

### 8.3 Packaging Terms

- [ ] **NSIS (Nullsoft Scriptable Install System)**
  - **Định nghĩa**: Installer system cho Windows
  - **Dùng cho**: Windows installer (.exe)
  - **Config**: `nsis:` trong `electron-builder.yml`

- [ ] **DMG (Disk Image)**
  - **Định nghĩa**: Installer format cho macOS
  - **Dùng cho**: macOS installer
  - **Config**: `dmg:` trong `electron-builder.yml`

- [ ] **AppImage**
  - **Định nghĩa**: Portable app format cho Linux
  - **Dùng cho**: Linux installer
  - **Config**: `linux.target: AppImage`

- [ ] **ASAR (Atom Shell Archive)**
  - **Định nghĩa**: Archive format cho Electron app files
  - **Vai trò**: 
    - Đóng gói app files thành 1 file
    - Tránh user sửa code
  - **Config**: `asar: true` trong `electron-builder.yml`

### 8.4 Native Development

- [ ] **Native Addon**
  - **Định nghĩa**: Module Node.js/Electron viết bằng C/C++
  - **Vai trò**: 
    - Hiệu năng cao
    - Truy cập OS APIs
  - **Output**: `.node` file (binary)

- [ ] **node-gyp**
  - **Định nghĩa**: Build tool để compile C++ addons cho Node.js
  - **Vai trò**: 
    - Generate build files (Makefile, VS project)
    - Compile C++ code
    - Link libraries
  - **Config**: `binding.gyp`

- [ ] **binding.gyp**
  - **Định nghĩa**: Config file cho node-gyp
  - **Nội dung**: 
    - Source files
    - Include directories
    - Libraries

### 8.5 React & Frontend

- [ ] **React**
  - **Định nghĩa**: UI library cho JavaScript/TypeScript
  - **Vai trò**: 
    - Component-based UI
    - State management
    - Virtual DOM

- [ ] **JSX/TSX**
  - **Định nghĩa**: Syntax extension để viết HTML-like code trong JS/TS
  - **Ví dụ**: `<div>Hello</div>` trong `.tsx` file

- [ ] **Hooks**
  - **Định nghĩa**: Functions trong React để dùng state và lifecycle
  - **Ví dụ**: `useState`, `useEffect`, `useElectron` (custom)

- [ ] **Component**
  - **Định nghĩa**: Reusable UI piece trong React
  - **Ví dụ**: `<TaskSidebar />`, `<Navigation />`

### 8.6 Development Tools

- [ ] **ESLint**
  - **Định nghĩa**: Linter cho JavaScript/TypeScript
  - **Vai trò**: 
    - Tìm lỗi code
    - Enforce code style
  - **Config**: `eslint.config.mjs`

- [ ] **Prettier**
  - **Định nghĩa**: Code formatter
  - **Vai trò**: 
    - Format code tự động
    - Consistent style
  - **Config**: `.prettierrc.yaml`

- [ ] **Hot Module Replacement (HMR)**
  - **Định nghĩa**: Cập nhật code trong dev mà không reload page
  - **Vai trò**: 
    - Dev experience tốt hơn
    - Giữ state khi sửa code

### 8.7 Auto-Update

- [ ] **electron-updater**
  - **Định nghĩa**: Library để implement auto-update trong Electron
  - **Vai trò**: 
    - Check update từ server
    - Download update
    - Install và restart
  - **Config**: `publish:` trong `electron-builder.yml`

- [ ] **Update Server**
  - **Định nghĩa**: Server cung cấp update info và files
  - **Vai trò**: 
    - API endpoint check version
    - Host update files
    - Verify checksum

- [ ] **Checksum (SHA-256)**
  - **Định nghĩa**: Hash để verify file integrity
  - **Vai trò**: 
    - Đảm bảo file download không bị corrupt
    - Security

### 8.8 System Integration

- [ ] **System Tray**
  - **Định nghĩa**: Icon trong system tray (taskbar area)
  - **Vai trò**: 
    - App chạy background
    - Quick access menu

- [ ] **Taskbar Progress**
  - **Định nghĩa**: Progress bar trên Windows taskbar
  - **Vai trò**: 
    - Hiển thị progress (download, install)
    - Visual feedback

- [ ] **Overlay Icon**
  - **Định nghĩa**: Icon overlay trên taskbar icon
  - **Vai trò**: 
    - Status indicator
    - Notification

- [ ] **Badge Count**
  - **Định nghĩa**: Số hiển thị trên app icon (macOS, Linux)
  - **Vai trò**: 
    - Notification count
    - Unread messages

---

## 📝 Notes & Questions

### Ghi chú của bạn:

```
[Viết ghi chú ở đây khi review]
```

### Câu hỏi cần làm rõ:

1. 
2. 
3. 

---

## ✅ Tổng kết Review

- [ ] Đã hiểu cấu trúc tổng thể của frontend
- [ ] Đã hiểu Main Process và vai trò
- [ ] Đã hiểu Preload và cách hoạt động
- [ ] Đã hiểu Renderer (React) và cách giao tiếp với Main
- [ ] Đã hiểu IPC system
- [ ] Đã hiểu Build flow (electron-vite → electron-builder)
- [ ] Đã hiểu Native addons
- [ ] Đã hiểu các thuật ngữ chuyên ngành

**Ngày review**: _______________  
**Người review**: _______________

---

## 🔗 References

- [Electron Documentation](https://www.electronjs.org/docs)
- [electron-vite Documentation](https://evite.netlify.app/)
- [electron-builder Documentation](https://www.electron.build/)
- [React Documentation](https://react.dev/)
