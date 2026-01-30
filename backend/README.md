# Auto Update Server (NestJS)

Auto Update Server được xây dựng với NestJS, PostgreSQL và MinIO để quản lý phiên bản ứng dụng desktop và cung cấp tính năng auto update.

## 🏗️ Kiến trúc

```
backend/
├── src/
│   ├── modules/
│   │   └── update/              # Module chính cho auto update
│   │       ├── controller/      # REST API endpoints
│   │       ├── service/         # Business logic
│   │       ├── repository/      # Database access layer
│   │       └── dto/             # Data Transfer Objects
│   ├── infrastructure/
│   │   ├── postgres/            # PostgreSQL configuration & entities
│   │   └── minio/               # MinIO file storage service
│   └── shared/
│       └── enums/               # Shared enumerations
```

## 📋 Yêu cầu

- Node.js >= 18.x
- PostgreSQL >= 14
- MinIO Server
- npm hoặc yarn

## 🚀 Cài đặt

### 1. Install dependencies

```bash
cd backend
npm install
```

### 2. Cấu hình môi trường

Tạo file `.env` từ `.env.example`:

```bash
cp .env.example .env
```

Cấu hình các biến môi trường:

```env
# Database Configuration
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USERNAME=postgres
DATABASE_PASSWORD=postgres
DATABASE_NAME=autoupdate_db

# MinIO Configuration
MINIO_ENDPOINT=localhost
MINIO_PORT=9000
MINIO_USE_SSL=false
MINIO_ACCESS_KEY=minioadmin
MINIO_SECRET_KEY=minioadmin
MINIO_BUCKET=app-updates

# Server Configuration
PORT=3000
NODE_ENV=development
```

### 3. Khởi động PostgreSQL

```bash
# Using Docker
docker run --name postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=autoupdate_db \
  -p 5432:5432 \
  -d postgres:14
```

### 4. Khởi động MinIO

```bash
# Using Docker
docker run --name minio \
  -p 9000:9000 \
  -p 9001:9001 \
  -e MINIO_ROOT_USER=minioadmin \
  -e MINIO_ROOT_PASSWORD=minioadmin \
  -d minio/minio server /data --console-address ":9001"
```

### 5. Chạy server

```bash
# Development
npm run start:dev

# Production
npm run build
npm run start:prod
```

## 📡 API Endpoints

### 1. Check Update

Kiểm tra phiên bản mới nhất cho platform cụ thể.

**Endpoint:** `POST /api/update/check`

**Request Body:**
```json
{
  "currentVersion": "1.0.0",
  "platform": "windows"
}
```

**Response:**
```json
{
  "hasUpdate": true,
  "currentVersion": "1.0.0",
  "isMandatory": false,
  "latestVersion": {
    "id": "uuid",
    "version": "1.1.0",
    "platform": "windows",
    "checksum": "sha256hash",
    "isMandatory": false,
    "releaseNotes": "Bug fixes and improvements",
    "fileSize": 52428800,
    "downloadUrl": "https://minio.../presigned-url",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

### 2. Pub List

Lấy danh sách các phiên bản đã publish.

**Endpoint:** `GET /api/update/publist`

**Query Parameters:**
- `platform` (optional): `windows` | `macos` | `linux`
- `limit` (optional, default: 10): Số lượng kết quả
- `offset` (optional, default: 0): Vị trí bắt đầu

**Example:**
```
GET /api/update/publist?platform=windows&limit=5&offset=0
```

**Response:**
```json
{
  "versions": [
    {
      "id": "uuid",
      "version": "1.1.0",
      "platform": "windows",
      "checksum": "sha256hash",
      "isMandatory": false,
      "releaseNotes": "Latest release",
      "fileSize": 52428800,
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "total": 10,
  "limit": 5,
  "offset": 0
}
```

## 🗃️ Database Schema

### Table: `versions`

| Column         | Type        | Description                          |
|----------------|-------------|--------------------------------------|
| id             | UUID        | Primary key                          |
| version        | VARCHAR(50) | Semantic version (e.g., 1.0.0)       |
| platform       | ENUM        | windows, macos, linux                |
| minioFilePath  | VARCHAR     | Path to file in MinIO                |
| checksum       | VARCHAR(64) | SHA-256 checksum                     |
| isMandatory    | BOOLEAN     | Force update flag                    |
| releaseNotes   | TEXT        | Release notes                        |
| fileSize       | BIGINT      | File size in bytes                   |
| isActive       | BOOLEAN     | Soft delete flag                     |
| createdAt      | TIMESTAMP   | Creation timestamp                   |
| updatedAt      | TIMESTAMP   | Last update timestamp                |

## 📦 Publish Version (Manual Tool)

Để publish một phiên bản mới, bạn cần:

1. Upload file build lên MinIO
2. Tạo record mới trong database

Example SQL:

```sql
INSERT INTO versions (
  id, version, platform, minioFilePath, checksum, 
  isMandatory, releaseNotes, fileSize, isActive
) VALUES (
  gen_random_uuid(),
  '1.1.0',
  'windows',
  'windows/1.1.0/MyApp-Setup-1.1.0.exe',
  'sha256_checksum_here',
  false,
  'Bug fixes and performance improvements',
  52428800,
  true
);
```

## 🔧 Scripts hữu ích

```bash
# Run tests
npm run test

# Lint code
npm run lint

# Format code
npm run format

# Build for production
npm run build
```

## 📝 Notes

- Server tự động tạo bucket MinIO khi khởi động
- Database schema được sync tự động ở môi trường development
- Presigned URLs có thời hạn 1 giờ
- Semantic versioning được sử dụng để so sánh phiên bản
