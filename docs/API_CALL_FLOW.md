# 📡 Giải thích chi tiết: Cách gọi API từ Backend trong Electron App

## 🎯 Tổng quan

Trong Electron, có **2 process chính**:
1. **Renderer Process** (Frontend - React): Chạy trong browser window, không thể gọi API trực tiếp
2. **Main Process** (Backend - Node.js): Có quyền truy cập đầy đủ, có thể gọi HTTP API

**Vấn đề**: Renderer process (React) không thể gọi API trực tiếp vì lý do bảo mật.

**Giải pháp**: Sử dụng **IPC (Inter-Process Communication)** để giao tiếp giữa 2 process.

---

## 🔄 Luồng hoạt động (Flow)

```
┌─────────────────────────────────────────────────────────────┐
│ 1. RENDERER PROCESS (React Component)                        │
│    AutoUpdate.tsx                                            │
│                                                              │
│    window.electronAPI.update.check()                        │
│         │                                                     │
│         ▼                                                     │
└─────────┼─────────────────────────────────────────────────────┘
          │
          │ IPC Message: 'app:update:check'
          │
          ▼
┌─────────────────────────────────────────────────────────────┐
│ 2. PRELOAD SCRIPT (Bridge)                                   │
│    preload/index.ts                                          │
│                                                              │
│    ipcRenderer.invoke(IPC_CHANNELS.UPDATE_CHECK)           │
│         │                                                     │
│         ▼                                                     │
└─────────┼─────────────────────────────────────────────────────┘
          │
          │ Electron IPC Channel
          │
          ▼
┌─────────────────────────────────────────────────────────────┐
│ 3. MAIN PROCESS (IPC Handler)                                 │
│    handlers/update.handler.ts                               │
│                                                              │
│    ipcMain.handle(IPC_CHANNELS.UPDATE_CHECK, ...)           │
│         │                                                     │
│         ▼                                                     │
└─────────┼─────────────────────────────────────────────────────┘
          │
          │ Call Service Method
          │
          ▼
┌─────────────────────────────────────────────────────────────┐
│ 4. MAIN PROCESS (Service)                                    │
│    services/update/UpdateService.ts                         │
│                                                              │
│    async checkForUpdates() {                                 │
│      const response = await axios.post(                      │
│        'http://localhost:3000/api/update/check',            │
│        { currentVersion, platform }                          │
│      )                                                       │
│      return response.data                                    │
│    }                                                         │
│         │                                                     │
│         ▼                                                     │
└─────────┼─────────────────────────────────────────────────────┘
          │
          │ HTTP Request
          │
          ▼
┌─────────────────────────────────────────────────────────────┐
│ 5. BACKEND SERVER (NestJS)                                  │
│    backend/src/modules/update/                              │
│                                                              │
│    POST /api/update/check                                    │
│    { currentVersion, platform }                             │
│         │                                                     │
│         ▼                                                     │
│    Return: { hasUpdate, latestVersion, ... }                 │
│         │                                                     │
└─────────┼─────────────────────────────────────────────────────┘
          │
          │ HTTP Response
          │
          ▼
┌─────────────────────────────────────────────────────────────┐
│ 6. Response đi ngược lại qua các layer                        │
│    Backend → UpdateService → IPC Handler → Preload → React  │
│                                                              │
│    Kết quả trả về cho React component                        │
└─────────────────────────────────────────────────────────────┘
```

---

## 📝 Chi tiết từng bước

### **Bước 1: React Component (Renderer Process)**

**File**: `frontend/src/renderer/src/components/AutoUpdate.tsx`

```typescript
// React component gọi API thông qua electronAPI
const handleCheckForUpdates = async () => {
  setIsChecking(true)
  
  try {
    // Gọi API thông qua electronAPI (được expose từ preload)
    if (window.electronAPI?.update?.check) {
      const result = await window.electronAPI.update.check()
      
      // result chứa dữ liệu từ backend
      if (result.hasUpdate && result.latestVersion) {
        setUpdateInfo(result.latestVersion)
        // ...
      }
    }
  } catch (error) {
    console.error('Error checking for updates:', error)
  }
}
```

**Lưu ý**: 
- `window.electronAPI` được expose từ **preload script**
- React component **KHÔNG THỂ** gọi `axios` trực tiếp vì lý do bảo mật

---

### **Bước 2: Preload Script (Bridge)**

**File**: `frontend/src/preload/index.ts`

```typescript
// Preload script expose API an toàn cho renderer
const api = {
  update: {
    // Gọi IPC channel để gửi message đến main process
    check: () => ipcRenderer.invoke(IPC_CHANNELS.UPDATE_CHECK),
    download: () => ipcRenderer.invoke(IPC_CHANNELS.UPDATE_DOWNLOAD),
    // ...
  }
}

// Expose API ra window object
contextBridge.exposeInMainWorld('electronAPI', api)
```

**Giải thích**:
- `ipcRenderer.invoke()` gửi message đến main process và **chờ response**
- `IPC_CHANNELS.UPDATE_CHECK` là tên channel: `'app:update:check'`
- `contextBridge.exposeInMainWorld()` expose API ra `window.electronAPI` một cách an toàn

---

### **Bước 3: IPC Handler (Main Process)**

**File**: `frontend/src/main/ipc/handlers/update.handler.ts`

```typescript
export class UpdateIpcHandler {
  private updateService: UpdateService

  constructor(updateService: UpdateService) {
    this.updateService = updateService
    this.registerHandlers()
  }

  private registerHandlers(): void {
    // Đăng ký handler để lắng nghe IPC messages từ renderer
    ipcMain.handle(IPC_CHANNELS.UPDATE_CHECK, async () => {
      console.log('📥 IPC: UPDATE_CHECK called')
      
      // Gọi service method để thực hiện logic
      return await this.updateService.checkForUpdates()
    })
  }
}
```

**Giải thích**:
- `ipcMain.handle()` đăng ký handler cho IPC channel
- Khi renderer gọi `ipcRenderer.invoke('app:update:check')`, handler này sẽ được trigger
- Handler gọi `updateService.checkForUpdates()` và trả về kết quả

---

### **Bước 4: Service Layer (Main Process)**

**File**: `frontend/src/main/services/update/UpdateService.ts`

```typescript
import axios from 'axios'
import { APP_CONFIG } from '../../config/app.config'

export class UpdateService {
  async checkForUpdates(): Promise<UpdateInfo> {
    console.log('Checking for updates...')
    
    try {
      // GỌI API TRỰC TIẾP TỪ MAIN PROCESS
      const response = await axios.post(
        `${APP_CONFIG.UPDATE_SERVER_URL}/api/update/check`,
        {
          currentVersion: APP_CONFIG.APP_VERSION,
          platform: APP_CONFIG.PLATFORM,
        },
        {
          timeout: 10000,
        }
      )

      // response.data chứa dữ liệu từ backend
      this.updateInfo = response.data
      console.log('Update check result:', this.updateInfo)

      return this.updateInfo
    } catch (error: any) {
      console.error('Error checking for updates:', error.message)
      throw error
    }
  }
}
```

**Giải thích**:
- **Đây là nơi gọi API thực sự** - sử dụng `axios` để gọi HTTP request
- `APP_CONFIG.UPDATE_SERVER_URL` = `'http://localhost:3000'` (backend server)
- Endpoint: `POST /api/update/check`
- Request body: `{ currentVersion, platform }`
- Response: `{ hasUpdate, latestVersion, ... }`

---

### **Bước 5: Backend Server (NestJS)**

**File**: `backend/src/modules/update/controller/update.controller.ts`

```typescript
@Controller('api/update')
export class UpdateController {
  @Post('check')
  async checkForUpdate(@Body() body: { currentVersion: string, platform: string }) {
    // Logic kiểm tra version
    const latestVersion = await this.updateService.getLatestVersion(body.platform)
    
    return {
      hasUpdate: compareVersions(latestVersion, body.currentVersion) > 0,
      currentVersion: body.currentVersion,
      latestVersion: {
        version: latestVersion,
        downloadUrl: '...',
        releaseNotes: '...',
        // ...
      }
    }
  }
}
```


## 🎨 Sơ đồ kiến trúc

```
┌──────────────────────────────────────────────────────────────┐
│                    RENDERER PROCESS                           │
│  ┌────────────────────────────────────────────────────────┐  │
│  │  React Component (AutoUpdate.tsx)                     │  │
│  │  - UI Components                                       │  │
│  │  - State Management                                    │  │
│  │  - window.electronAPI.update.check()                  │  │
│  └────────────────────────────────────────────────────────┘  │
│                           │                                    │
│                           │ IPC (via preload)                  │
│                           ▼                                    │
└──────────────────────────────────────────────────────────────┘
                            │
                            │ IPC Channel: 'app:update:check'
                            │
┌──────────────────────────────────────────────────────────────┐
│                     MAIN PROCESS                              │
│  ┌────────────────────────────────────────────────────────┐  │
│  │  IPC Handler (update.handler.ts)                       │  │
│  │  - ipcMain.handle()                                    │  │
│  │  - Receive IPC messages                                │  │
│  └────────────────────────────────────────────────────────┘  │
│                           │                                    │
│                           │ Call Service                       │
│                           ▼                                    │
│  ┌────────────────────────────────────────────────────────┐  │
│  │  Service (UpdateService.ts)                             │  │
│  │  - Business Logic                                       │  │
│  │  - axios.post('http://localhost:3000/api/update/check') │  │
│  └────────────────────────────────────────────────────────┘  │
│                           │                                    │
│                           │ HTTP Request                      │
│                           ▼                                    │
└──────────────────────────────────────────────────────────────┘
                            │
                            │ HTTP POST
                            │
┌──────────────────────────────────────────────────────────────┐
│                    BACKEND SERVER (NestJS)                    │
│  ┌────────────────────────────────────────────────────────┐  │
│  │  Controller (update.controller.ts)                     │  │
│  │  @Post('check')                                        │  │
│  │  - Receive request                                     │  │
│  │  - Call service                                        │  │
│  │  - Return response                                     │  │
│  └────────────────────────────────────────────────────────┘  │
│  ┌────────────────────────────────────────────────────────┐  │
│  │  Service (update.service.ts)                            │  │
│  │  - Database queries                                     │  │
│  │  - Business logic                                      │  │
│  └────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────┘
```

## 📚 Tài liệu tham khảo

- [Electron IPC Documentation](https://www.electronjs.org/docs/latest/api/ipc-main)
- [Context Isolation](https://www.electronjs.org/docs/latest/tutorial/context-isolation)
- [Preload Scripts](https://www.electronjs.org/docs/latest/tutorial/tutorial-preload)

**<>====================>**

1. TONG QUAN CAU TRUC THU MUC

Clean Architecture cho Electron:

      [ React UI ]
          ↓
      [ Hook / Service ]
          ↓
      [ Preload (Bridge) ]
          ↓
      [ IPC Handler ]
          ↓
      [ Main Service ]
          ↓
      [ OS / Native / Window / Update ]

Nếu hiểu được flow này → hiểu dự án.

---

**Điểm mấu chốt**: Câu chốt cần nhớ:
- **UI KHÔNG BAO GIỜ chạm OS**
- **Main KHÔNG BAO GIỜ render UI**
- **Preload KHÔNG BAO GIỜ xử lý logic**

frontend/
│
├── src/                          [SOURCE CODE CHINH]
│   │
│   ├── main/                     [MAIN PROCESS - Node.js]
│   │   ├── index.ts              # Entry point
│   │   ├── config/
│   │   │   └── app.config.ts     # Cau hinh app
│   │   ├── ipc/
│   │   │   ├── ipc.registry.ts   # Dang ky IPC handlers
│   │   │   ├── ipc.types.ts      # Types
│   │   │   └── handlers/
│   │   │       ├── app.handler.ts
│   │   │       ├── window.handler.ts
│   │   │       ├── update.handler.ts
│   │   │       ├── native.handler.ts
│   │   │       └── task.handler.ts
│   │   ├── services/
│   │   │   ├── update/UpdateService.ts
│   │   │   ├── native/NativeService.ts
│   │   │   ├── system/SystemService.ts
│   │   │   ├── task/TaskService.ts
│   │   │   └── taskbar/TaskbarService.ts
│   │   └── window/
│   │       ├── BaseWindow.ts
│   │       ├── MainWindow.ts
│   │       ├── OverlayWindow.ts
│   │       ├── TrayWindow.ts
│   │       ├── PageWindow.ts
│   │       └── WindowManager.ts
│   │
│   ├── preload/                  [PRELOAD SCRIPT - Bridge]
│   │   ├── index.ts              # contextBridge API
│   │   └── preload.d.ts          # Type definitions
│   │
│   ├── renderer/                 [RENDERER PROCESS - React]
│   │   ├── index.html            # HTML template
│   │   └── src/
│   │       ├── main.tsx          # React entry
│   │       ├── App.tsx           # Root component
│   │       ├── env.d.ts          # Environment types
│   │       ├── assets/
│   │       │   └── main.css
│   │       ├── components/
│   │       │   ├── AutoUpdate.tsx
│   │       │   ├── CalendarView.tsx
│   │       │   ├── Navigation.tsx
│   │       │   ├── NativeModule.tsx
│   │       │   ├── PerformanceMonitor.tsx
│   │       │   ├── ProjectManager.tsx
│   │       │   ├── QuickAddTask.tsx
│   │       │   ├── Statistics.tsx
│   │       │   ├── TagManager.tsx
│   │       │   ├── TaskDetailPanel.tsx
│   │       │   ├── TaskSidebar.tsx
│   │       │   ├── VersionInfo.tsx
│   │       │   └── WindowControls.tsx
│   │       ├── pages/
│   │       │   ├── Dashboard.tsx
│   │       │   ├── Tasks.tsx
│   │       │   ├── Settings.tsx
│   │       │   ├── SystemInfo.tsx
│   │       │   ├── Tools.tsx
│   │       │   ├── Logs.tsx
│   │       │   └── About.tsx
│   │       ├── hooks/
│   │       │   ├── index.ts
│   │       │   └── useElectron.ts
│   │       ├── services/
│   │       │   ├── dataService.ts
│   │       │   └── reminderService.ts
│   │       └── types/
│   │           └── task.ts
│   │
│   └── shared/                   [SHARED - Dung chung]
│       ├── index.ts
│       ├── constants/
│       │   ├── index.ts
│       │   └── ipc.channels.ts   # IPC channel names
│       └── types/
│
├── native/                       [NATIVE C++ MODULE]
│   └── bindings/
│       ├── binding.gyp          # node-gyp config
│       └── src/
│           ├── system_monitor.h
│           └── system_monitor.cc
│
├── build/                        [Build resources]
├── resources/                    [App resources (icons)]
├── scripts/                      [Utility scripts]
├── electron-builder.yml          [Packaging config]
├── electron.vite.config.ts       [Vite config]
├── package.json                  [Dependencies]
└── tsconfig.json                 [TypeScript config]



## 🔑 Các điểm quan trọng

### **1. Tại sao không gọi API trực tiếp từ React?**

- **Bảo mật**: Renderer process chạy trong browser, có thể bị tấn công
- **CORS**: Browser có CORS policy nghiêm ngặt
- **Quyền truy cập**: Main process có quyền truy cập đầy đủ hệ thống

### **2. IPC là gì?**

- **IPC = Inter-Process Communication**
- Cơ chế giao tiếp giữa 2 process trong Electron
- **2 loại**:
  - `ipcRenderer.invoke()` / `ipcMain.handle()`: Request-Response (async)
  - `ipcRenderer.send()` / `ipcMain.on()`: One-way message (fire and forget)

### **3. Preload Script là gì?**

- Script chạy **trước khi** renderer load
- Có quyền truy cập cả `ipcRenderer` và `window`
- Dùng `contextBridge` để expose API an toàn cho renderer

### **4. Tại sao cần Service Layer?**

- **Tách biệt concerns**: IPC handler chỉ xử lý IPC, Service xử lý business logic
- **Tái sử dụng**: Service có thể được gọi từ nhiều nơi
- **Dễ test**: Service có thể test độc lập

---

## 🔍 Ví dụ cụ thể: Luồng dữ liệu

### **Khi user click "Kiểm tra cập nhật"**

1. **User click button** → `handleCheckForUpdates()` được gọi

2. **React gọi**: 
   ```typescript
   const result = await window.electronAPI.update.check()
   ```

3. **Preload forward**:
   ```typescript
   ipcRenderer.invoke('app:update:check')
   ```

4. **IPC Handler nhận**:
   ```typescript
   ipcMain.handle('app:update:check', async () => {
     return await this.updateService.checkForUpdates()
   })
   ```

5. **Service gọi HTTP API**:
   ```typescript
   const response = await axios.post(
     'http://localhost:3000/api/update/check',
     { currentVersion: '1.2.3', platform: 'windows' }
   )
   ```

6. **Backend xử lý và trả về**:
   ```json
   {
     "hasUpdate": true,
     "currentVersion": "1.2.3",
     "latestVersion": {
       "version": "1.2.4",
       "downloadUrl": "http://...",
       "releaseNotes": "Bug fixes"
     }
   }
   ```

7. **Response đi ngược lại**:
   - Backend → UpdateService → IPC Handler → Preload → React
   - React nhận `result` và update UI

---

==> Hiểu đc cách UI update
## ✅ Tóm tắt

1. **React** gọi `window.electronAPI.update.check()`
2. **Preload** forward qua `ipcRenderer.invoke()`
3. **IPC Handler** nhận message và gọi Service
4. **Service** gọi HTTP API bằng `axios`
5. **Backend** xử lý và trả về response
6. **Response** đi ngược lại qua các layer đến React
7. **React** update UI với dữ liệu mới

**Điểm mấu chốt**: Main process là nơi duy nhất có thể gọi HTTP API trực tiếp!

<------->

==>1️⃣ HIỂU ĐƠN GIẢN: HOOK TRONG ELECTRON LÀ GÌ?
 =>**Nguyên tắc VÀNG (nhớ 3 dòng này là đủ)**
🔹 Hook chỉ dùng ở Renderer (React)
🔹 Hook KHÔNG gọi ipcRenderer trực tiếp
🔹 Hook luôn bọc window.electronAPI (preload)

👉 Hook = chỗ viết logic
👉 Component = chỗ vẽ UI
-Trong Electron + React:
-Component: chỉ lo hiển thị (button, text, list…)
-Hook: lo gọi Electron, IPC, lấy dữ liệu, xử lý async
📌 Nghĩ đơn giản:
-Component hỏi → Hook đi lấy → Component vẽ lại
=> TÓM LẠI
**Điểm mấu chốt**: Trong Electron + React, Hook là người “đi lấy dữ liệu và xử lý logic”, còn Component chỉ “ngồi chờ dữ liệu rồi vẽ UI”.

Flow:
  Component
    ↓ (call)
  Custom Hook
    ↓ (call)
  window.electronAPI (preload)
    ↓
  IPC → Main → Service
    ↓
  Result
    ↓
  Hook setState
    ↓
  Component re-render
**Điểm mấu chốt**: Hook là cầu nối giữa UI và Electron


==>2️⃣️ Khi nào UI bị block & cách tránh
❌ Nguyên nhân
-Logic nặng trong Renderer
-Sync API
-Render list lớn

✅ Giải pháp
-Đẩy logic sang Main
-Async IPC
-Virtual list
-useMemo / useCallback
-Tách component
