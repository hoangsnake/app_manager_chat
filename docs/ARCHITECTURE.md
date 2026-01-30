# Architecture Documentation

## Overview

Hệ thống Auto Update được thiết kế theo kiến trúc phân tán với 2 thành phần chính:
1. **Backend** - NestJS Server
2. **Frontend** - Electron Desktop App

## Architecture Principles

### 1. Clean Architecture
- **Separation of Concerns**: Mỗi layer có trách nhiệm riêng
- **Dependency Rule**: Dependencies chỉ trỏ vào trong (inward)
- **Independent of Frameworks**: Business logic không phụ thuộc framework

### 2. SOLID Principles
- **Single Responsibility**: Mỗi class có 1 trách nhiệm duy nhất
- **Open/Closed**: Mở cho extension, đóng cho modification
- **Liskov Substitution**: Subclass thay thế được base class
- **Interface Segregation**: Interface nhỏ và focused
- **Dependency Inversion**: Phụ thuộc vào abstractions

## Backend Architecture

```
backend/
├── src/
│   ├── modules/               # Business Modules
│   │   └── update/
│   │       ├── controller/    # Thin controllers (HTTP layer)
│   │       ├── service/       # Business logic
│   │       ├── repository/    # Data access
│   │       └── dto/           # Data transfer objects
│   ├── infrastructure/        # Infrastructure layer
│   │   ├── postgres/          # Database
│   │   └── minio/             # File storage
│   └── shared/                # Shared utilities
```

### Backend Layers

#### 1. Controller Layer
- HTTP endpoints
- Request validation
- Response formatting
- Delegates to Service layer

#### 2. Service Layer
- Business logic
- Version comparison (semantic versioning)
- Update decision making
- Orchestrates Repository and Infrastructure

#### 3. Repository Layer
- Database queries
- Data persistence
- Abstracts TypeORM
- Returns domain entities

#### 4. Infrastructure Layer
- External services (MinIO, PostgreSQL)
- Configuration
- Independent modules

### Backend Data Flow

```
HTTP Request
    ↓
Controller (validate request)
    ↓
Service (business logic)
    ↓
Repository (database query)
    ↓
Infrastructure (external service)
    ↓
Return Response
```

## Frontend Architecture

```
frontend/
├── src/
│   ├── main/                  # Electron Main Process
│   │   ├── window/            # Window management
│   │   ├── ipc/               # IPC handlers
│   │   ├── services/          # Business services
│   │   └── config/            # Configuration
│   ├── preload/               # Security bridge
│   └── renderer/              # React UI
```

### Frontend Layers

#### 1. Renderer Process (React)
- **View Layer**: JSX components
- **ViewModel/Hooks**: React hooks for state
- **No business logic**: Delegates to Main via IPC

#### 2. Preload Layer
- **Security Bridge**: contextBridge
- **API Facade**: Exposes safe APIs
- **Type Safety**: TypeScript definitions

#### 3. Main Process
- **Window Manager**: Centralized window control
- **IPC Registry**: Handles IPC communication
- **Services Layer**: Business logic (Update, Native, System)

#### 4. Services Layer
- **UpdateService**: Auto update logic
- **NativeService**: C++ addon adapter
- **SystemService**: OS-level operations

### Frontend Data Flow

```
User Action (Renderer)
    ↓
Call window.electronAPI (Preload)
    ↓
IPC Message
    ↓
IPC Handler (Main)
    ↓
Service Layer (Main)
    ↓
External API / Native Code
    ↓
Response back to Renderer
```

## Communication Flow

### Frontend ↔ Backend

```
Electron App (Frontend)
    ↓
HTTP Request (axios)
    ↓
NestJS API (Backend)
    ↓
Business Logic (Service)
    ↓
Database / MinIO
    ↓
HTTP Response
    ↓
Electron App
```

### Renderer ↔ Main (IPC)

```
React Component
    ↓
window.electronAPI.update.check()
    ↓
Preload (contextBridge)
    ↓
IPC (app:update:check)
    ↓
UpdateIpcHandler
    ↓
UpdateService
    ↓
Backend API
    ↓
Return to Renderer
```

## Window Architecture

### Window Hierarchy

```
WindowManager (Singleton)
    ├── MainWindow (BaseWindow)
    ├── OverlayWindow (BaseWindow)
    └── TrayWindow (BaseWindow)
```

### Window Lifecycle

1. **Create**: WindowManager.createWindow()
2. **Show**: window.show()
3. **Hide**: window.hide()
4. **Destroy**: window.destroy()

### Window Types

| Type    | Taskbar | Always-on-top | Use Case            |
|---------|---------|---------------|---------------------|
| Main    | ✅      | ❌            | Primary UI          |
| Overlay | ❌      | ✅            | Notifications       |
| Tray    | ❌      | ❌            | Background/Quick Access |

## Auto Update Architecture

### Update Flow

```
1. App Start
   ↓
2. UpdateService.startAutoUpdateCheck()
   ↓
3. Periodic check (every 1 hour)
   ↓
4. POST /api/update/check
   ↓
5. Backend: Compare versions
   ↓
6. Backend: Generate presigned URL (MinIO)
   ↓
7. Frontend: Download update
   ↓
8. Frontend: Verify checksum
   ↓
9. Frontend: Prompt user
   ↓
10. Install and restart
```

### Update Decision Logic (Backend)

```typescript
1. Get current version from request
2. Query latest version from database (by platform)
3. Sort versions by semantic versioning
4. Compare: semver.gt(latest, current)
5. If update available:
   - Generate presigned download URL
   - Return update info with mandatory flag
6. Else:
   - Return no update
```

## Native Integration Architecture

### C++ Addon Flow

```
Renderer Process
    ↓
window.electronAPI.native.execute()
    ↓
Preload Bridge
    ↓
IPC (app:native:execute)
    ↓
NativeService
    ↓
C++ Addon (native_addon.node)
    ↓
Windows API
    ↓
Return Result
```

### Native Addon Structure

```cpp
binding.gyp          // Build configuration
src/
├── native_addon.cc  // Entry point & exports
├── windows_api.h    // Header file
└── windows_api.cc   // Implementation
```

## Security Architecture

### Frontend Security

1. **Context Isolation**: Enabled
   - Preload và Renderer có separate contexts
   - Prevents prototype pollution

2. **Node Integration**: Disabled
   - Renderer không có direct Node.js access
   - Must use IPC

3. **Sandbox**: Enabled
   - Renderer process chạy trong sandbox
   - Limited system access

4. **Content Security Policy**
   ```html
   <meta http-equiv="Content-Security-Policy" 
         content="default-src 'self'; script-src 'self'">
   ```

### Backend Security

1. **Input Validation**: Class-validator
2. **Environment Variables**: Secrets trong .env
3. **CORS**: Configured cho Electron
4. **SQL Injection**: TypeORM parameterized queries
5. **Presigned URLs**: Time-limited MinIO URLs

## Database Design

### Entity Relationship

```
Version Entity
├── id (PK)
├── version
├── platform (ENUM)
├── minioFilePath
├── checksum
├── isMandatory
├── releaseNotes
├── fileSize
├── isActive (soft delete)
├── createdAt
└── updatedAt
```

### Indexes

```sql
CREATE INDEX idx_version_platform ON versions(platform);
CREATE INDEX idx_version_active ON versions(isActive);
CREATE INDEX idx_version_created ON versions(createdAt DESC);
```

## Error Handling

### Backend Error Flow

```
Controller
  ↓ (try/catch)
Service
  ↓ (try/catch)
Repository
  ↓ (throw specific errors)
Global Exception Filter
  ↓
HTTP Response (standardized format)
```

### Frontend Error Flow

```
Renderer
  ↓ (try/catch)
IPC Call
  ↓
Main Process Handler
  ↓ (try/catch)
Service
  ↓
Error response to Renderer
  ↓
User notification
```

## Scalability Considerations

### Backend Scaling

1. **Horizontal Scaling**: NestJS app có thể scale ra nhiều instances
2. **Database Connection Pool**: TypeORM connection pooling
3. **MinIO Clustering**: MinIO supports distributed mode
4. **Caching**: Có thể add Redis cho version cache

### Frontend Considerations

1. **Update Size**: Differential updates (future improvement)
2. **Download Resume**: Support resume download (future)
3. **Background Updates**: Silent updates
4. **Rollback**: Version rollback capability (future)

## Testing Strategy

### Backend Testing

1. **Unit Tests**: Services, Repositories
2. **Integration Tests**: API endpoints
3. **E2E Tests**: Full update flow

### Frontend Testing

1. **Unit Tests**: Services, Utilities
2. **Component Tests**: React components
3. **IPC Tests**: Mock IPC communication
4. **E2E Tests**: Spectron/Playwright

## Deployment Architecture

### Backend Deployment

```
Load Balancer
    ↓
NestJS App (Multiple instances)
    ↓
PostgreSQL (Primary-Replica)
    ↓
MinIO (Distributed mode)
```

### Frontend Distribution

```
electron-builder
    ↓
Create Installer
    ↓
Upload to MinIO
    ↓
Create Version Record in DB
    ↓
Apps auto-update
```

## Monitoring & Logging

### Backend Monitoring

- Application logs (NestJS Logger)
- Database query logs
- API response times
- Error tracking

### Frontend Monitoring

- Crash reporting (Sentry)
- Update success rate
- Download speeds
- Usage analytics

## Future Enhancements

1. **Delta Updates**: Only download changed files
2. **P2P Distribution**: Reduce server load
3. **Staged Rollout**: Gradual version deployment
4. **A/B Testing**: Feature flags
5. **Metrics Dashboard**: Real-time monitoring
6. **Auto Rollback**: Automatic version rollback on errors

