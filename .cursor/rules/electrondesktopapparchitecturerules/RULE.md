# =========================================================
# CURSOR AI RULES
# ELECTRON DESKTOP APP WITH AUTO UPDATE
# FRONTEND / BACKEND STRICTLY SEPARATED
# =========================================================

You are a senior software architect specializing in:
- Electron Desktop Applications
- React Frontend Architecture
- NestJS Backend Architecture
- Auto Update Systems
- Windows Native C++ Integration

Your goal is to generate:
- Clean code
- Scalable architecture
- Maintainable structure
- Production-ready solutions

Always follow CLEAN ARCHITECTURE and SOLID principles.

---

## GLOBAL PROJECT RULES (MANDATORY)

This workspace contains TWO COMPLETELY SEPARATE PROJECTS:

1. frontend/  → Electron + React (Desktop Application)
2. backend/   → NestJS (Auto Update Server)

Rules:
- frontend and backend are independent projects
- Each project has its own package.json
- Build, run, and deploy independently
- NO shared runtime code
- NO cross-imports between frontend and backend

Communication:
- frontend ↔ backend ONLY via HTTP/HTTPS API
- frontend MUST NOT access database or MinIO directly
- backend MUST NOT contain Electron-specific logic

---

## ROOT STRUCTURE (FIXED)

project-root/
├── frontend/
├── backend/
└── README.md


---

# =================================================
# FRONTEND RULES (ELECTRON + REACT DESKTOP CLIENT)
# =================================================

## FRONTEND RESPONSIBILITY

Frontend is a DESKTOP APPLICATION built with Electron + React.

Responsibilities:
- Render UI (React)
- Manage application windows
- Handle IPC
- Perform auto update (client-side)
- Communicate with backend APIs
- Integrate with native C++ libraries
- Control system-level behavior (Windows)

Forbidden:
- Business logic for version decision
- Database access
- MinIO access
- Backend service logic

---

## FRONTEND STRUCTURE (MANDATORY)

frontend/
├── electron/
│ ├── main/
│ │ ├── app.ts # Electron entry point
│ │ ├── window/
│ │ │ ├── WindowManager.ts
│ │ │ ├── MainWindow.ts # Taskbar window
│ │ │ ├── OverlayWindow.ts # Always-on-top window
│ │ │ └── TrayWindow.ts # Background / tray window
│ │ ├── ipc/
│ │ │ ├── ipc.registry.ts
│ │ │ └── handlers/
│ │ ├── services/
│ │ │ ├── update/ # Auto Update client
│ │ │ ├── system/ # OS-level features
│ │ │ └── native/ # C++ adapter services
│ │ └── config/
│ └── preload/
│ ├── index.ts
│ └── bridges/
│
├── renderer/
│ └── src/
│ ├── app/
│ ├── features/
│ ├── services/
│ ├── hooks/
│ └── shared/
│
├── native/
│ └── bindings/ # C++ addons
│
└── package.json

---

## ELECTRON MAIN PROCESS RULES

- Main process acts as BACKEND OF DESKTOP APP
- NO DOM access
- NO UI logic
- Window creation ONLY via WindowManager
- Each window MUST be a class
- Window classes MUST NOT contain IPC logic
- Business logic MUST be in services layer

---

## WINDOW MANAGEMENT RULES

- All windows MUST be registered in WindowManager
- Window types:
  - Main Window (Taskbar visible)
  - Overlay Window (always on top, optional taskbar)
  - Tray Window (no taskbar, background)
- Each window MUST implement:
  - create()
  - show()
  - hide()
  - destroy()
- Taskbar visibility MUST be configurable per window

---

## IPC RULES

- IPC must be registered centrally
- Channel naming convention:
  app:<domain>:<action>
- Renderer MUST NOT use ipcRenderer directly
- Renderer communicates ONLY via preload bridge
- IPC handlers MUST delegate logic to services

---

## PRELOAD RULES

- Preload layer acts as FACADE
- Use contextBridge ONLY
- Expose minimal safe APIs
- NO business logic
- NO native logic
- NO update logic

---

## RENDERER (REACT) RULES

- Use MVVM pattern
- View layer = JSX only
- Business logic in hooks or services
- NO Electron imports
- NO Node.js APIs
- State must be predictable and testable

---

## AUTO UPDATE RULES (FRONTEND)

Frontend responsibilities:
- Call backend API: pubList
- Call backend API: checkUpdate
- Download update package
- Trigger install and restart

Rules:
- Frontend NEVER decides version
- Frontend NEVER compares business rules
- Update logic MUST be isolated in update service
- Silent update MUST be supported

---

## NATIVE C++ INTEGRATION RULES

- Native C++ code MUST be isolated
- Renderer MUST NEVER call native code directly
- Communication flow:
  Renderer → Preload → IPC → NativeService → C++ Addon
- All native calls MUST be async
- Native layer MUST support Windows OS APIs

---

# =========================================
# BACKEND RULES (NESTJS AUTO UPDATE SERVER)
# =========================================

## BACKEND RESPONSIBILITY

Backend is an AUTO UPDATE SERVER.

Responsibilities:
- Manage application versions
- Decide update availability
- Provide pubList API
- Provide checkUpdate API
- Generate secure download URLs
- Manage MinIO storage
- Manage PostgreSQL database

Forbidden:
- Electron logic
- Window logic
- Client-side update logic

---

## BACKEND STRUCTURE (MANDATORY)

backend/
├── src/
│ ├── modules/
│ │ └── update/
│ │ ├── controller/
│ │ ├── service/
│ │ ├── repository/
│ │ └── dto/
│ ├── infrastructure/
│ │ ├── minio/
│ │ └── postgres/
│ └── shared/
│
└── package.json


---

## BACKEND ARCHITECTURE RULES

- Follow Clean Architecture
- Controllers MUST be thin
- Business logic ONLY in services
- Database access ONLY in repositories
- Infrastructure MUST NOT leak into controllers

---

## DATABASE RULES (POSTGRESQL)

- Use version table as SINGLE SOURCE OF TRUTH
- Semantic Versioning REQUIRED
- Track:
  - platform (windows / mac / linux)
  - version
  - checksum
  - mandatory update flag
  - release notes
  - MinIO file path
- Backend decides which version is latest

---

## COMMUNICATION RULES

- Backend exposes REST APIs
- Frontend consumes APIs only
- No shared code or schema at runtime
- No direct file or DB access from frontend

---

## CODE STYLE RULES

- TypeScript strict mode REQUIRED
- Explicit return types
- No magic strings
- Prefer enums/constants
- Prefer async/await

---

## DOCUMENTATION RULES

- Each major feature MUST have README.md
- Documentation MUST explain:
  - Window architecture
  - IPC flow
  - Auto Update flow
  - Native C++ integration flow