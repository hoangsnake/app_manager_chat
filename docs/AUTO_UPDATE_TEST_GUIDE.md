# Hướng Dẫn Test Auto Update - Từ A đến Z

## 📋 Tổng Quan

Hướng dẫn này sẽ giúp bạn test toàn bộ flow Auto Update từ upload version đến app tự động cập nhật.

---

## 🚀 Bước 1: Chuẩn Bị Môi Trường

### 1.1. Đảm bảo Services đang chạy

```bash
# Kiểm tra Docker containers
docker compose ps

# Phải thấy 3 services:
# ✅ autoupdate-postgres (port 5432)
# ✅ autoupdate-minio (port 9000, 9001)
# ✅ autoupdate-pgadmin (port 5050)
```

### 1.2. Đảm bảo Backend đang chạy

```bash
cd backend
npm run start:dev

# Phải thấy log:
# ✅ Application initialized successfully
# ✅ Listening on port 3000
```

### 1.3. Cấu hình API Key (Optional - cho production)

Trong `backend/.env`, thêm:

```env
API_KEYS=your-secret-api-key-123,another-key-456
```

**Lưu ý**: Trong dev mode, nếu không có `API_KEYS`, guard sẽ tự động cho phép (không cần key).

---

## 📦 Bước 2: Build Installer cho Version 1.0.0 (Bản Hiện Tại)

```bash
cd frontend

# Build app
npm run build

# Tạo installer Windows
npm run dist:win
```

**Kết quả**: File `frontend/dist/ElectronAutoUpdateApp-Setup-1.0.0.exe` (hoặc tương tự)

**Lưu ý**: Đảm bảo version trong `frontend/src/main/config/app.config.ts` là `1.0.0`:

```ts
APP_VERSION: '1.0.0',
```

---

## 📤 Bước 3: Upload Version 1.0.0 lên Server

```bash
cd backend

# Upload version đầu tiên
# PowerShell (Windows):
npm run upload -- --file ../frontend/dist/ElectronAutoUpdateApp-Setup-1.0.0.exe --version 1.0.0 --platform windows --release-notes "Initial release"

# Hoặc dùng backtick ` để xuống dòng (PowerShell):
npm run upload -- `
  --file ../frontend/dist/ElectronAutoUpdateApp-Setup-1.0.0.exe `
  --version 1.0.0 `
  --platform windows `
  --release-notes "Initial release"

# CMD (Windows) - dùng ^:
npm run upload -- ^
  --file ../frontend/dist/ElectronAutoUpdateApp-Setup-1.0.0.exe ^
  --version 1.0.0 ^
  --platform windows ^
  --release-notes "Initial release"
```

**Kết quả mong đợi**:
```
✅ Version uploaded successfully!
Response: {
  "success": true,
  "message": "Version uploaded successfully",
  "data": { ... }
}
```

**Kiểm tra**:
- ✅ MinIO Console (`http://localhost:9001`): Thấy file trong bucket `app-updates`
- ✅ pgAdmin: Bảng `versions` có 1 record với version `1.0.0`

---

## 📤 Bước 3.5: Upload Version 1.0.1 (Nếu đã có 1.0.0)

**Nếu bạn đã upload 1.0.0 rồi và muốn upload 1.0.1:**

👉 **Xem hướng dẫn chi tiết:** [UPLOAD_VERSION_1.0.1.md](./UPLOAD_VERSION_1.0.1.md)

**Tóm tắt nhanh:**
1. Đổi version trong `app.config.ts`: `APP_VERSION: '1.0.1'`
2. Build lại: `npm run build && npm run dist:win`
3. Upload: `npm run upload -- --file ../frontend/dist/ElectronAutoUpdateApp-Setup-1.0.1.exe --version 1.0.1 --platform windows --release-notes "Bug fixes"`
4. **App sẽ tự động phát hiện update khi mở!** ✅

---

## 🔄 Bước 4: Build Version 1.0.1 (Bản Mới)

### 4.1. Cập nhật version trong code

Sửa `frontend/src/main/config/app.config.ts`:

```ts
APP_VERSION: '1.0.1',  // Tăng version
```

### 4.2. Build lại installer

```bash
cd frontend
npm run build
npm run dist:win
```

**Kết quả**: File `frontend/dist/ElectronAutoUpdateApp-Setup-1.0.1.exe`

---

## 📤 Bước 5: Upload Version 1.0.1 lên Server

```bash
cd backend

# PowerShell (Windows) - một dòng:
npm run upload -- --file ../frontend/dist/ElectronAutoUpdateApp-Setup-1.0.1.exe --version 1.0.1 --platform windows --release-notes "Bug fixes and improvements"

# Hoặc dùng backtick ` để xuống dòng (PowerShell):
npm run upload -- `
  --file ../frontend/dist/ElectronAutoUpdateApp-Setup-1.0.1.exe `
  --version 1.0.1 `
  --platform windows `
  --release-notes "Bug fixes and improvements"
```

**Kiểm tra**:
- ✅ pgAdmin: Bảng `versions` có 2 records (1.0.0 và 1.0.1)
- ✅ MinIO: Có 2 files trong bucket

---

## 🧪 Bước 6: Test API bằng CLI Tool

### 6.1. Test pubList API

```bash
cd backend
npm run test-api:publist -- --platform windows --limit 10
```

**Kết quả mong đợi**:
```
📊 Found 2 version(s):
1. Version 1.0.1 (windows)
2. Version 1.0.0 (windows)
```

### 6.2. Test checkUpdate API

```bash
npm run test-api:check -- --version 1.0.0 --platform windows
```

**Kết quả mong đợi**:
```
🎉 Update Available!
  - Current Version: 1.0.0
  - Latest Version: 1.0.1
  - Mandatory: No
```

---

## 🖥️ Bước 7: Test Auto Update từ App

### 7.1. Cài đặt và chạy bản 1.0.0

1. **Cài đặt bản 1.0.0**:
   - Chạy file `ElectronAutoUpdateApp-Setup-1.0.0.exe`
   - Cài đặt như bình thường

2. **Mở app**:
   - App sẽ tự động check update khi mở
   - Hoặc bấm nút **"Check for Updates"** trong Update Center

### 7.2. Kiểm tra Update Notification

Khi app phát hiện có bản mới (1.0.1), bạn sẽ thấy:

- ✅ **Banner Update** xuất hiện ở góc trên phải:
  - Hiển thị: "🎉 Update Available"
  - Version mới: `1.0.1`
  - Release notes: "Bug fixes and improvements"
  - File size: `XX.XX MB`

### 7.3. Download Update

1. **Bấm nút "Download Update"**
2. **Xem progress bar**:
   - Progress bar sẽ cập nhật real-time: `0% → 100%`
   - Text: "Downloading... XX%"

### 7.4. Install & Restart

1. Sau khi download xong:
   - Nút chuyển thành **"Install & Restart"**
2. **Bấm "Install & Restart"**:
   - Dialog xác nhận: "The update will be installed and the application will restart."
   - Bấm **"Install Now"**
3. **App sẽ**:
   - Chạy installer `1.0.1.exe`
   - Quit app hiện tại
   - Installer cài đặt bản mới
   - App tự động mở lại với version `1.0.1`

---

## ✅ Checklist Kiểm Tra

### Backend
- [ ] PostgreSQL đang chạy và có database `autoupdate_db`
- [ ] MinIO đang chạy và có bucket `app-updates`
- [ ] Backend API chạy ở `http://localhost:3000`
- [ ] Có thể upload version thành công
- [ ] API `checkUpdate` trả về đúng version mới nhất
- [ ] API `pubList` liệt kê đúng các versions

### Frontend
- [ ] App hiển thị version hiện tại đúng
- [ ] Nút "Check for Updates" hoạt động
- [ ] Update Notification hiển thị khi có update
- [ ] Download progress bar cập nhật real-time
- [ ] Checksum verification hoạt động
- [ ] Install & Restart hoạt động đúng

### Flow Hoàn Chỉnh
- [ ] Upload version 1.0.0 → OK
- [ ] Upload version 1.0.1 → OK
- [ ] App 1.0.0 phát hiện có update 1.0.1 → OK
- [ ] Download 1.0.1 → OK (có progress)
- [ ] Install & Restart → OK
- [ ] App mở lại với version 1.0.1 → OK
- [ ] App 1.0.1 check update → "Bạn đang dùng phiên bản mới nhất!" → OK

---

## 🐛 Troubleshooting

### Lỗi: "No handler registered for 'app:update:check'"

**Nguyên nhân**: IPC handlers chưa được đăng ký

**Giải pháp**:
1. Kiểm tra terminal backend có log: `✅ All IPC handlers registered successfully`
2. Restart app: `npm run dev` (frontend)

### Lỗi: "Cannot read properties of undefined (reading 'update')"

**Nguyên nhân**: Preload script chưa load

**Giải pháp**:
1. Xóa folder `out`: `Remove-Item -Recurse -Force out`
2. Rebuild: `npm run dev`

### Lỗi: "API key is required" khi upload

**Nguyên nhân**: API_KEYS chưa được config

**Giải pháp**:
1. Thêm vào `backend/.env`:
   ```env
   API_KEYS=dev-key-123
   ```
2. Hoặc trong dev mode, guard sẽ tự động cho phép nếu không có API_KEYS

### Lỗi: "Checksum verification failed"

**Nguyên nhân**: File download bị lỗi hoặc checksum không khớp

**Giải pháp**:
1. Kiểm tra file trong MinIO có đúng không
2. Thử upload lại version

### Update không hiển thị

**Nguyên nhân**: Version trong code không đúng

**Giải pháp**:
1. Kiểm tra `APP_VERSION` trong `app.config.ts`
2. Đảm bảo version trong DB mới hơn version trong code

---

## 📊 Kiểm Tra Database

### Xem versions trong pgAdmin

1. Mở pgAdmin: `http://localhost:5050`
2. Connect đến PostgreSQL
3. Query:
   ```sql
   SELECT version, platform, isMandatory, fileSize, createdAt 
   FROM versions 
   WHERE isActive = true 
   ORDER BY createdAt DESC;
   ```

### Xem files trong MinIO

1. Mở MinIO Console: `http://localhost:9001`
2. Login: `minioadmin / minioadmin`
3. Vào bucket `app-updates`
4. Xem files: `windows/1.0.0.exe`, `windows/1.0.1.exe`

---

## 🎯 Kết Luận

Sau khi hoàn thành tất cả các bước trên, bạn sẽ có:

✅ **Backend hoàn chỉnh**:
- API checkUpdate hoạt động
- API pubList hoạt động
- API upload với authentication
- MinIO storage
- PostgreSQL version tracking

✅ **Frontend hoàn chỉnh**:
- Auto check update khi app mở
- Manual check update từ UI
- Download với progress real-time
- Checksum verification
- Install & Restart tự động

✅ **Flow hoàn chỉnh**:
- Upload version → Lưu DB + MinIO
- App check update → Phát hiện bản mới
- Download update → Progress tracking
- Install & Restart → Tự động cập nhật

**Chúc bạn test thành công! 🎉**
