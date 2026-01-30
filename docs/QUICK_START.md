# Quick Start Guide

Get your Electron Auto Update application running in minutes!

## Table of Contents

- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Running the Application](#running-the-application)
- [First Update](#first-update)
- [Common Issues](#common-issues)

## Prerequisites

### Required Software

1. **Node.js** (v18.x or higher)
   - Download: https://nodejs.org/
   - Verify: `node --version`

2. **PostgreSQL** (v14 or higher)
   - Download: https://www.postgresql.org/download/
   - Create database: `autoupdate_db`

3. **MinIO** (Latest version)
   - Download: https://min.io/download
   - Or use Docker:
     ```bash
     docker run -p 9000:9000 -p 9001:9001 \
       -e "MINIO_ROOT_USER=minioadmin" \
       -e "MINIO_ROOT_PASSWORD=minioadmin" \
       minio/minio server /data --console-address ":9001"
     ```

4. **Windows Build Tools** (Windows only, for native C++ addons)
   ```bash
   npm install --global windows-build-tools
   ```

### Optional Tools

- **pgAdmin** - PostgreSQL management UI
- **MinIO Console** - Access at http://localhost:9001

## Installation

### Step 1: Clone Repository

```bash
git clone <repository-url>
cd app-desktop-auto-update
```

### Step 2: Setup Backend

```bash
cd backend
npm install
```

Create `.env` file:

```bash
# Copy sample file
cp .env.sample .env
```

Edit `.env` with your settings:

```env
NODE_ENV=development
PORT=3000

# PostgreSQL
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_password
DB_DATABASE=autoupdate_db

# MinIO
MINIO_ENDPOINT=localhost
MINIO_PORT=9000
MINIO_USE_SSL=false
MINIO_ACCESS_KEY=minioadmin
MINIO_SECRET_KEY=minioadmin
MINIO_BUCKET=app-updates
```

### Step 3: Setup Database

Create PostgreSQL database:

```sql
CREATE DATABASE autoupdate_db;
```

The tables will be created automatically by TypeORM on first run.

### Step 4: Setup Frontend

```bash
cd ../frontend
npm install
```

Update server URL in `src/main/config/app.config.ts` if needed:

```typescript
export const APP_CONFIG = {
  UPDATE_SERVER_URL: 'http://localhost:3000',
  // ...
};
```

### Step 5: Build Native Addons (Windows Only)

```bash
npm run rebuild-native
```

If this fails, it's not critical - the app will run without native features.

## Running the Application

### Start Backend Server

```bash
cd backend
npm run start:dev
```

You should see:

```
🚀 Auto Update Server is running on: http://localhost:3000
📦 API Endpoint: http://localhost:3000/api/update
```

### Start Frontend Application

In a new terminal:

```bash
cd frontend
npm run dev
```

The Electron app will launch automatically!

## First Update

### 1. Build Your First Installer

```bash
cd frontend
npm run build
npm run dist:win
```

This creates: `frontend/dist/ElectronAutoUpdateApp-Setup-1.0.0.exe`

### 2. Upload to Update Server

```bash
cd backend
npm run upload -- \
  --file ../frontend/dist/ElectronAutoUpdateApp-Setup-1.0.0.exe \
  --version 1.0.0 \
  --platform windows \
  --release-notes "Initial release"
```

### 3. Create Version 1.0.1

a) Update version in `frontend/package.json`:

```json
{
  "version": "1.0.1"
}
```

b) Update version in `frontend/src/main/config/app.config.ts`:

```typescript
export const APP_CONFIG = {
  APP_VERSION: '1.0.1',
  // ...
};
```

c) Build new installer:

```bash
cd frontend
npm run build
npm run dist:win
```

d) Upload to server:

```bash
cd backend
npm run upload -- \
  --file ../frontend/dist/ElectronAutoUpdateApp-Setup-1.0.1.exe \
  --version 1.0.1 \
  --platform windows \
  --release-notes "Bug fixes and improvements"
```

### 4. Test Auto Update

1. Run version 1.0.0 of your app
2. Click "Check for Updates"
3. App should detect version 1.0.1
4. Click "Download Update"
5. After download, click "Install & Restart"
6. App will close, installer runs, and app restarts with v1.0.1!

## Testing Different Window Types

### Main Window

The main window launches automatically. Features:
- Full application interface
- Visible in taskbar
- Can be minimized/maximized/closed

### Overlay Window

Click "Show Overlay Window" button to test:
- Always stays on top
- Transparent background
- Shows clock widget
- Close with × button

### Tray Window

Check your system tray (bottom-right on Windows):
- Click the app icon
- Quick actions menu appears
- "Check for Updates" option
- "Show Overlay" option

## Verifying Everything Works

### Check Backend Health

```bash
curl http://localhost:3000/api/update/publist?platform=windows
```

Should return JSON with version list.

### Check MinIO

1. Open http://localhost:9001
2. Login: minioadmin / minioadmin
3. Navigate to "app-updates" bucket
4. You should see uploaded files

### Check Database

```sql
SELECT * FROM versions ORDER BY created_at DESC;
```

Should show your uploaded versions.

## Common Issues

### Backend Won't Start

**Problem**: Cannot connect to database

**Solution**:
1. Verify PostgreSQL is running
2. Check database exists: `psql -l | grep autoupdate_db`
3. Verify credentials in `.env`

**Problem**: MinIO connection failed

**Solution**:
1. Verify MinIO is running
2. Check MinIO credentials in `.env`
3. Try accessing http://localhost:9001

### Frontend Won't Start

**Problem**: Native addon error

**Solution**:
```bash
cd frontend
npm run rebuild-native
```

If still fails, comment out native addon loading in `NativeService.ts`.

**Problem**: Cannot connect to update server

**Solution**:
1. Verify backend is running
2. Check `UPDATE_SERVER_URL` in `app.config.ts`
3. Check firewall/antivirus

### Update Check Fails

**Problem**: "No updates available" when there should be

**Solution**:
1. Verify version in database is higher than app version
2. Check platform matches: "windows", "macos", or "linux"
3. Check version format is valid semantic version (e.g., "1.0.1")

**Problem**: Download fails

**Solution**:
1. Check MinIO presigned URL is accessible
2. Verify file exists in MinIO bucket
3. Check file permissions

### Build Errors

**Problem**: TypeScript errors

**Solution**:
```bash
npm run typecheck
```

Fix reported errors in your IDE.

**Problem**: electron-builder fails

**Solution**:
1. Check you have latest electron-builder: `npm update electron-builder`
2. Verify icon files exist in `build/` directory
3. Try deleting `node_modules` and reinstalling

## Next Steps

1. **Customize UI**: Edit React components in `frontend/src/renderer/src/`
2. **Add Features**: Extend services in `frontend/src/main/services/`
3. **Native Integration**: Add Windows APIs in `frontend/native/bindings/src/`
4. **Backend Logic**: Extend update logic in `backend/src/modules/update/`

## Development Workflow

### Daily Development

Terminal 1 - Backend:
```bash
cd backend
npm run start:dev
```

Terminal 2 - Frontend:
```bash
cd frontend
npm run dev
```

### Before Committing

```bash
# Type check
cd frontend && npm run typecheck
cd ../backend && npm run typecheck

# Lint
cd frontend && npm run lint
cd ../backend && npm run lint

# Test
cd frontend && npm test
cd ../backend && npm test
```

### Release New Version

1. Update version numbers
2. Update CHANGELOG.md
3. Build installer
4. Upload to update server
5. Test update flow
6. Tag release in git

## Getting Help

- 📖 Read [ARCHITECTURE.md](./ARCHITECTURE.md) for system design
- 📖 Read [DEPLOYMENT.md](./DEPLOYMENT.md) for production setup
- 🐛 Check issues on GitHub
- 💬 Ask in discussions

---

**Happy Coding! 🚀**
