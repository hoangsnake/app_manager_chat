# Electron Desktop App with Auto Update

> Production-ready Electron + React desktop application with automatic update system, powered by NestJS backend.

[![Electron](https://img.shields.io/badge/Electron-28.x-blue)](https://www.electronjs.org/)
[![React](https://img.shields.io/badge/React-18.x-blue)](https://reactjs.org/)
[![NestJS](https://img.shields.io/badge/NestJS-10.x-red)](https://nestjs.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue)](https://www.typescriptlang.org/)

## 🎯 Features

### Core Features
- ✅ **Auto Update System** - Automatic version checking and seamless updates
- ✅ **Multiple Window Types** - Main, Overlay (always on top), and Tray windows
- ✅ **Native C++ Integration** - Direct Windows OS API access
- ✅ **Secure IPC** - Safe communication between processes
- ✅ **Version Management** - Semantic versioning with backend control
- ✅ **MinIO Storage** - Secure file storage for updates
- ✅ **PostgreSQL Database** - Robust version tracking
- ✅ **Professional Packaging** - NSIS installer for Windows

### Technical Features
- 🏗️ Clean Architecture (SOLID principles)
- 🔒 Context Isolation & Sandbox enabled
- 🎨 Modern React UI with Hooks
- 📦 Modular structure (Frontend/Backend separation)
- 🧪 Type-safe with TypeScript
- 🚀 Production-ready build system

## 📁 Project Structure

```
app-desktop-auto-update/
├── frontend/                    # Electron + React Desktop App
│   ├── electron/
│   │   ├── main/               # Electron Main Process
│   │   │   ├── window/         # Window Management
│   │   │   ├── ipc/            # IPC Handlers
│   │   │   ├── services/       # Business Logic
│   │   │   │   ├── update/     # Auto Update Service
│   │   │   │   ├── native/     # Native C++ Integration
│   │   │   │   └── system/     # System Services
│   │   │   └── config/         # Configuration
│   │   └── preload/            # Preload Scripts
│   ├── renderer/               # React UI
│   │   └── src/
│   │       ├── pages/          # Page Components
│   │       ├── components/     # Reusable Components
│   │       └── assets/         # Static Assets
│   ├── native/                 # C++ Native Addons
│   │   └── bindings/
│   │       └── src/            # Windows API Integration
│   └── package.json
│
├── backend/                     # NestJS Auto Update Server
│   ├── src/
│   │   ├── modules/
│   │   │   └── update/         # Update Module
│   │   │       ├── controller/ # REST API Controllers
│   │   │       ├── service/    # Business Logic
│   │   │       ├── repository/ # Database Access
│   │   │       └── dto/        # Data Transfer Objects
│   │   ├── infrastructure/
│   │   │   ├── minio/          # MinIO Integration
│   │   │   └── postgres/       # PostgreSQL Integration
│   │   └── shared/             # Shared Code
│   ├── tools/                  # CLI Tools
│   │   └── upload-version.ts   # Version Upload Tool
│   └── package.json
│
├── docs/                        # Documentation
│   ├── QUICK_START.md
│   ├── ARCHITECTURE.md
│   └── DEPLOYMENT.md
│
└── README.md                    # This file
```

## 🚀 Quick Start

### Prerequisites

- **Node.js**: v18.x or higher
- **npm**: v9.x or higher
- **PostgreSQL**: v14 or higher
- **MinIO**: Latest version
- **Windows Build Tools** (for native addons):
  ```bash
  npm install --global windows-build-tools
  ```

### 1. Clone Repository

```bash
git clone <repository-url>
cd app-desktop-auto-update
```

### 2. Setup Backend

```bash
cd backend
npm install

# Create .env file
cp .env.sample .env

# Edit .env with your configuration
# Then start PostgreSQL and MinIO

# Run backend
npm run start:dev
```

Backend will run on `http://localhost:3000`

### 3. Setup Frontend

```bash
cd frontend
npm install

# Build native addons (Windows only)
npm run rebuild-native

# Run in development mode
npm run dev
```

### 4. Build for Production

```bash
# Frontend - Build installer
cd frontend
npm run build
npm run dist:win  # Windows installer

# Backend - Build for production
cd backend
npm run build
npm run start:prod
```

## 📖 Detailed Documentation

- [**Quick Start Guide**](./docs/QUICK_START.md) - Get started quickly
- [**Quick Test Guide**](./docs/QUICK_TEST.md) - Test auto update in 5 minutes ⚡
- [**Real Test Guide**](./docs/TEST_AUTO_UPDATE_REAL.md) - Complete test guide like real app 🧪
- [**Architecture**](./docs/ARCHITECTURE.md) - System design and architecture
- [**Deployment Guide**](./docs/DEPLOYMENT.md) - Production deployment
- [**API Status**](./docs/API_COMPLETION_STATUS.md) - API completion status
- [**Native C++ Bindings**](./frontend/native/bindings/README.md) - Windows integration
- [**Backend README**](./backend/README.md) - Backend API documentation
- [**Frontend README**](./frontend/README.md) - Frontend development

## 🏗️ Architecture Overview

### Frontend (Electron + React)

```
┌─────────────────────────────────────────┐
│           Renderer Process              │
│    (React UI - Context Isolated)        │
└───────────────┬─────────────────────────┘
                │ IPC via contextBridge
┌───────────────▼─────────────────────────┐
│            Preload Layer                │
│        (Safe API Exposure)              │
└───────────────┬─────────────────────────┘
                │ IPC Communication
┌───────────────▼─────────────────────────┐
│           Main Process                  │
│  ┌─────────────────────────────────┐   │
│  │    Window Manager               │   │
│  │  - Main Window                  │   │
│  │  - Overlay Window               │   │
│  │  - Tray Window                  │   │
│  └─────────────────────────────────┘   │
│  ┌─────────────────────────────────┐   │
│  │    Services Layer               │   │
│  │  - Update Service               │   │
│  │  - Native Service               │   │
│  │  - System Service               │   │
│  └─────────────────────────────────┘   │
│  ┌─────────────────────────────────┐   │
│  │    Native C++ Addon             │   │
│  │  - Windows API                  │   │
│  └─────────────────────────────────┘   │
└─────────────────────────────────────────┘
```

### Backend (NestJS)

```
┌─────────────────────────────────────────┐
│          REST API Layer                 │
│   (Controllers - Thin Layer)            │
└───────────────┬─────────────────────────┘
                │
┌───────────────▼─────────────────────────┐
│        Business Logic Layer             │
│          (Services)                     │
└────┬──────────────────────────┬─────────┘
     │                          │
┌────▼──────────┐     ┌─────────▼────────┐
│  PostgreSQL   │     │      MinIO       │
│  (Metadata)   │     │ (File Storage)   │
└───────────────┘     └──────────────────┘
```

## 🔄 Auto Update Flow

1. **Check Update**: Frontend calls `/api/update/check` with current version
2. **Server Decision**: Backend compares with latest version in database
3. **Download**: If update available, get presigned MinIO URL
4. **Verify**: Checksum validation before installation
5. **Install**: Launch installer and restart app

```
Frontend                    Backend
   │                           │
   │──── POST /check ─────────>│
   │     {currentVersion}      │
   │                           │
   │<──── Response ────────────│
   │     {hasUpdate, latest}   │
   │                           │
   │──── GET download URL ────>│
   │                           │
   │<──── Presigned URL ───────│
   │                           │
   │──── Download file ────────>│
   │                           │
   │  Verify checksum          │
   │  Install & Restart        │
```

## 🪟 Window Types

### Main Window
- Full-featured application window
- Visible in taskbar
- Resizable and maximizable

### Overlay Window
- Always on top
- Transparent background
- Perfect for widgets/HUD

### Tray Window
- System tray integration
- Hidden from taskbar
- Quick access menu

## 🔌 API Endpoints

### Update APIs

#### Check for Updates
```http
POST /api/update/check
Content-Type: application/json

{
  "currentVersion": "1.0.0",
  "platform": "windows"
}
```

#### Get Version List
```http
GET /api/update/publist?platform=windows&limit=10&offset=0
```

#### Upload New Version
```http
POST /api/update/upload
Content-Type: multipart/form-data

file: <installer-file>
version: "1.0.1"
platform: "windows"
isMandatory: false
releaseNotes: "Bug fixes"
```

## 🛠️ Development

### Frontend Development

```bash
cd frontend

# Run dev server
npm run dev

# Build for production
npm run build

# Create installer
npm run dist:win

# Type checking
npm run typecheck

# Rebuild native addons
npm run rebuild-native
```

### Backend Development

```bash
cd backend

# Run in development mode
npm run start:dev

# Build for production
npm run build

# Upload new version
npm run upload -- --file path/to/installer.exe --version 1.0.1 --platform windows
```

## 📦 Building & Packaging

### Create Windows Installer

```bash
cd frontend
npm run build
npm run dist:win
```

Output: `frontend/dist/ElectronAutoUpdateApp-Setup-{version}.exe`

### Upload to Update Server

```bash
cd backend
npm run upload -- \
  --file ../frontend/dist/ElectronAutoUpdateApp-Setup-1.0.1.exe \
  --version 1.0.1 \
  --platform windows \
  --release-notes "Bug fixes and improvements"
```

## 🔐 Security

- ✅ Context Isolation enabled
- ✅ Sandbox enabled
- ✅ Node Integration disabled in renderer
- ✅ Preload scripts as API gateway
- ✅ Checksum verification for updates
- ✅ Presigned URLs with expiry
- ✅ Input validation on all APIs

## 🧪 Testing

### Quick Test Auto Update (5 minutes)
```powershell
# See: docs/QUICK_TEST.md for quick guide
# Or use automated script:
.\scripts\test-auto-update.ps1
```

### Complete Test Guide
See [**TEST_AUTO_UPDATE_REAL.md**](./docs/TEST_AUTO_UPDATE_REAL.md) for complete step-by-step guide to test auto update like a real app.

### Frontend Unit Tests
```bash
cd frontend
npm test
```

### Backend Tests
```bash
cd backend
npm test
npm run test:e2e
```

### Test APIs
```bash
cd backend
# Test checkUpdate API
npm run test-api:check -- --version 1.0.0 --platform windows

# Test pubList API
npm run test-api:publist -- --platform windows --limit 10

# Test all APIs
npm run test-api:all -- --version 1.0.0 --platform windows
```

## 🐛 Troubleshooting

### Native Addon Build Fails

1. Install Windows Build Tools:
   ```bash
   npm install --global windows-build-tools
   ```

2. Rebuild:
   ```bash
   npm run rebuild-native
   ```

### Update Check Fails

1. Ensure backend is running
2. Check `UPDATE_SERVER_URL` in `app.config.ts`
3. Verify PostgreSQL and MinIO are accessible

### Window Not Showing

1. Check DevTools console for errors
2. Verify preload script loaded correctly
3. Check window configuration

## 📝 Environment Variables

### Backend (.env)

```env
NODE_ENV=development
PORT=3000

# PostgreSQL
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_DATABASE=autoupdate_db

# MinIO
MINIO_ENDPOINT=localhost
MINIO_PORT=9000
MINIO_USE_SSL=false
MINIO_ACCESS_KEY=minioadmin
MINIO_SECRET_KEY=minioadmin
MINIO_BUCKET=app-updates
```

### Frontend

Configure in `frontend/src/main/config/app.config.ts`:

```typescript
export const APP_CONFIG = {
  UPDATE_SERVER_URL: 'http://localhost:3000',
  UPDATE_CHECK_INTERVAL: 3600000, // 1 hour
  // ...
};
```

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License.

## 👥 Authors

- Your Name

## 🙏 Acknowledgments

- Electron team for the amazing framework
- NestJS team for the backend framework
- MinIO team for object storage solution

---

**Built with ❤️ using Electron, React, and NestJS**
