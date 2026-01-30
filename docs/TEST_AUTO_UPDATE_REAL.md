# 🧪 Hướng Dẫn Test Auto Update - Như App Thật

## 📋 Tổng Quan

Hướng dẫn này sẽ giúp bạn test auto-update **như một app thật**, từ việc cài đặt bản đầu tiên đến khi app tự động cập nhật lên bản mới.

---

## ✅ Kiểm Tra Trước Khi Bắt Đầu

### 1. Kiểm tra Services đang chạy

```powershell
# Kiểm tra Docker containers
docker compose ps

# Phải thấy 3 containers:
# ✅ autoupdate-postgres (port 5432)
# ✅ autoupdate-minio (port 9000, 9001)
# ✅ autoupdate-pgadmin (port 5050)
```

**Nếu chưa chạy:**
```powershell
docker compose up -d
```

### 2. Kiểm tra Backend đang chạy

```powershell
cd backend
npm run start:dev
```

**Phải thấy log:**
```
✅ Application initialized successfully
✅ Listening on port 3000
```

### 3. Kiểm tra Database và MinIO

**MinIO Console:** `http://localhost:9001`
- Login: `minioadmin` / `minioadmin`
- Kiểm tra bucket `app-updates` đã tồn tại

**pgAdmin:** `http://localhost:5050`
- Login: `admin@example.com` / `admin123`
- Kiểm tra database `autoupdate_db` và bảng `versions`

---

## 🚀 Bước 1: Build và Upload Version 1.0.0 (Bản Cơ Bản)

### 1.1. Đảm bảo version trong code là 1.0.0

Mở file `frontend/src/main/config/app.config.ts`:

```typescript
APP_VERSION: '1.0.0',  // ✅ Phải là 1.0.0
```

### 1.2. Build app

```powershell
cd frontend

# Build code
npm run build

# Tạo installer Windows
npm run dist:win
```

**Kết quả:** File `frontend/dist/ElectronAutoUpdateApp-Setup-1.0.0.exe`

### 1.3. Upload version 1.0.0 lên server

```powershell
cd backend

npm run upload -- `
  --file ../frontend/dist/ElectronAutoUpdateApp-Setup-1.0.0.exe `
  --version 1.0.0 `
  --platform windows `
  --release-notes "Initial release - Version 1.0.0"
```

**Kết quả mong đợi:**
```
✅ Version uploaded successfully!
```

**Kiểm tra:**
- ✅ MinIO: File `windows/1.0.0.exe` trong bucket `app-updates`
- ✅ pgAdmin: Bảng `versions` có 1 record với version `1.0.0`

---

## 🧪 Bước 2: Test API (Kiểm Tra Backend)

### 2.1. Test API checkUpdate

```powershell
cd backend

npm run test-api:check -- --version 1.0.0 --platform windows
```

**Kết quả mong đợi:**
```
✅ No updates available. You are on the latest version!
```

(Vì chỉ có version 1.0.0, nên không có update mới)

### 2.2. Test API pubList

```powershell
npm run test-api:publist -- --platform windows --limit 10
```

**Kết quả mong đợi:**
```
📊 Found 1 version(s):
1. Version 1.0.0 (windows)
```

---

## 📦 Bước 3: Cài Đặt App Version 1.0.0 (Như User Thật)

### 3.1. Cài đặt app

1. **Chạy file installer:**
   ```
   frontend/dist/ElectronAutoUpdateApp-Setup-1.0.0.exe
   ```

2. **Cài đặt như bình thường:**
   - Chọn thư mục cài đặt (hoặc để mặc định)
   - Bấm "Install"
   - Đợi cài đặt hoàn tất

3. **Mở app:**
   - App sẽ tự động mở sau khi cài đặt
   - Hoặc tìm app trong Start Menu và mở

### 3.2. Kiểm tra app đang chạy version 1.0.0

- Mở **Update Center** trong app
- Phải thấy: **"Current Version: 1.0.0"**
- Phải thấy: **"✅ You are using the latest version!"**

---

## 🔄 Bước 4: Tạo Version 1.0.1 (Bản Mới)

### 4.1. Thay đổi version trong code

Mở file `frontend/src/main/config/app.config.ts`:

```typescript
APP_VERSION: '1.0.1',  // ✅ Tăng version lên 1.0.1
```

**Lưu ý:** Bạn có thể thêm một số thay đổi nhỏ để dễ nhận biết:
- Thay đổi màu sắc UI
- Thêm text "Version 1.0.1" vào MainPage
- Hoặc chỉ cần đổi version là đủ

### 4.2. Build lại app

```powershell
cd frontend

npm run build
npm run dist:win
```

**Kết quả:** File `frontend/dist/ElectronAutoUpdateApp-Setup-1.0.1.exe`

### 4.3. Upload version 1.0.1 lên server

```powershell
cd backend

npm run upload -- `
  --file ../frontend/dist/ElectronAutoUpdateApp-Setup-1.0.1.exe `
  --version 1.0.1 `
  --platform windows `
  --release-notes "Bug fixes and improvements - Version 1.0.1"
```

**Kết quả mong đợi:**
```
✅ Version uploaded successfully!
```

**Kiểm tra:**
- ✅ pgAdmin: Bảng `versions` có **2 records** (1.0.0 và 1.0.1)
- ✅ MinIO: Có **2 files** trong bucket

---

## 🧪 Bước 5: Test API với Version 1.0.1

### 5.1. Test checkUpdate từ version 1.0.0

```powershell
cd backend

npm run test-api:check -- --version 1.0.0 --platform windows
```

**Kết quả mong đợi:**
```
🎉 Update Available!
  - Current Version: 1.0.0
  - Latest Version: 1.0.1
  - Mandatory: No
  - File Size: XX.XX MB
  - Release Notes: Bug fixes and improvements - Version 1.0.1
```

### 5.2. Test checkUpdate từ version 1.0.1

```powershell
npm run test-api:check -- --version 1.0.1 --platform windows
```

**Kết quả mong đợi:**
```
✅ No updates available. You are on the latest version!
```

---

## 🖥️ Bước 6: Test Auto Update Từ App (QUAN TRỌNG NHẤT)

### 6.1. Mở app version 1.0.0 đã cài đặt

- App đang chạy version **1.0.0** (từ bước 3)

### 6.2. Kiểm tra Auto Check khi App Start

**App sẽ tự động check update khi mở:**
- Mở DevTools (Ctrl+Shift+I) để xem console logs
- Phải thấy log: `Checking for updates...`
- Sau vài giây, phải thấy **Update Notification** xuất hiện ở góc trên phải

**Nếu không thấy notification:**
- Bấm nút **"Check for Updates"** trong Update Center

### 6.3. Kiểm tra Update Notification

Khi có update, bạn sẽ thấy:

```
┌─────────────────────────────────────┐
│  🎉 Update Available               │
│                                     │
│  Version 1.0.1 is available!       │
│                                     │
│  Release Notes:                     │
│  Bug fixes and improvements         │
│                                     │
│  File Size: XX.XX MB                │
│                                     │
│  [Download Update]                  │
└─────────────────────────────────────┘
```

### 6.4. Download Update

1. **Bấm nút "Download Update"**
2. **Xem progress bar:**
   - Progress bar sẽ cập nhật real-time: `0% → 25% → 50% → 75% → 100%`
   - Text: "Downloading... XX%"
   - Console log: `Download progress: XX%`

3. **Sau khi download xong:**
   - Nút chuyển thành **"Install & Restart"**
   - Progress bar: `100%`
   - Text: "Download complete!"

### 6.5. Install & Restart

1. **Bấm nút "Install & Restart"**
2. **Dialog xác nhận xuất hiện:**
   ```
   Install Update
   
   The update will be installed and the application will restart.
   
   [Install Now]  [Cancel]
   ```

3. **Bấm "Install Now"**
4. **Quan sát:**
   - App sẽ **quit** (đóng lại)
   - Installer `1.0.1.exe` sẽ tự động chạy
   - Installer cài đặt bản mới
   - App tự động **mở lại** với version **1.0.1**

### 6.6. Xác nhận Update Thành Công

Sau khi app mở lại:

- ✅ Mở **Update Center**
- ✅ Phải thấy: **"Current Version: 1.0.1"**
- ✅ Phải thấy: **"✅ You are using the latest version!"**
- ✅ Bấm **"Check for Updates"** → Không có update mới

---

## ✅ Checklist Test Hoàn Chỉnh

### Backend Setup
- [ ] Docker containers đang chạy (PostgreSQL, MinIO, pgAdmin)
- [ ] Backend API chạy ở `http://localhost:3000`
- [ ] Database `autoupdate_db` đã tạo
- [ ] Bucket `app-updates` trong MinIO đã tạo

### Version 1.0.0
- [ ] Code có version `1.0.0` trong `app.config.ts`
- [ ] Build app thành công (`npm run build`)
- [ ] Tạo installer thành công (`npm run dist:win`)
- [ ] Upload version 1.0.0 lên server thành công
- [ ] File trong MinIO: `windows/1.0.0.exe`
- [ ] Record trong database: version `1.0.0`

### Cài Đặt App
- [ ] Cài đặt app version 1.0.0 thành công
- [ ] App mở và chạy bình thường
- [ ] Update Center hiển thị version `1.0.0`
- [ ] Check update → "You are using the latest version!"

### Version 1.0.1
- [ ] Code có version `1.0.1` trong `app.config.ts`
- [ ] Build app thành công
- [ ] Tạo installer thành công
- [ ] Upload version 1.0.1 lên server thành công
- [ ] File trong MinIO: `windows/1.0.1.exe`
- [ ] Record trong database: version `1.0.1`

### Test API
- [ ] API checkUpdate từ 1.0.0 → có update 1.0.1
- [ ] API checkUpdate từ 1.0.1 → không có update
- [ ] API pubList → hiển thị 2 versions

### Test Auto Update từ App
- [ ] App 1.0.0 tự động check update khi mở
- [ ] Update Notification xuất hiện khi có update
- [ ] Download update với progress bar real-time
- [ ] Checksum verification thành công
- [ ] Install & Restart hoạt động đúng
- [ ] App mở lại với version 1.0.1
- [ ] App 1.0.1 check update → "You are using the latest version!"

---

## 🐛 Troubleshooting

### Lỗi: "Cannot connect to update server"

**Nguyên nhân:** Backend chưa chạy hoặc URL sai

**Giải pháp:**
1. Kiểm tra backend đang chạy: `http://localhost:3000`
2. Kiểm tra `UPDATE_SERVER_URL` trong `app.config.ts`: `http://localhost:3000`
3. Restart backend: `npm run start:dev`

### Lỗi: "No update available" khi có version mới

**Nguyên nhân:** Version trong code không đúng

**Giải pháp:**
1. Kiểm tra `APP_VERSION` trong `app.config.ts` phải là `1.0.0`
2. Rebuild app: `npm run build`
3. Reinstall app với bản mới

### Lỗi: "Checksum verification failed"

**Nguyên nhân:** File download bị lỗi hoặc checksum không khớp

**Giải pháp:**
1. Xóa file trong MinIO
2. Upload lại version: `npm run upload -- ...`
3. Thử download lại

### Update Notification không hiển thị

**Nguyên nhân:** IPC handlers chưa được đăng ký hoặc auto check chưa chạy

**Giải pháp:**
1. Kiểm tra console logs trong DevTools
2. Bấm nút "Check for Updates" thủ công
3. Restart app

### App không tự động mở lại sau khi install

**Nguyên nhân:** Installer không có flag `runAfterFinish`

**Giải pháp:**
1. Kiểm tra `electron-builder.yml`: `runAfterFinish: true`
2. Rebuild installer

---

## 📊 Kiểm Tra Database và Storage

### Xem versions trong pgAdmin

1. Mở pgAdmin: `http://localhost:5050`
2. Connect đến PostgreSQL
3. Query:
   ```sql
   SELECT 
     version, 
     platform, 
     isMandatory, 
     fileSize, 
     "releaseNotes",
     "createdAt" 
   FROM versions 
   WHERE "isActive" = true 
   ORDER BY "createdAt" DESC;
   ```

### Xem files trong MinIO

1. Mở MinIO Console: `http://localhost:9001`
2. Login: `minioadmin` / `minioadmin`
3. Vào bucket `app-updates`
4. Xem files: `windows/1.0.0.exe`, `windows/1.0.1.exe`

---

## 🎯 Kết Luận

Sau khi hoàn thành tất cả các bước trên, bạn đã test thành công:

✅ **Backend hoàn chỉnh:**
- API checkUpdate hoạt động
- API pubList hoạt động
- Upload version với authentication
- MinIO storage
- PostgreSQL version tracking

✅ **Frontend hoàn chỉnh:**
- Auto check update khi app mở
- Manual check update từ UI
- Download với progress real-time
- Checksum verification
- Install & Restart tự động

✅ **Flow hoàn chỉnh:**
- Upload version → Lưu DB + MinIO
- App check update → Phát hiện bản mới
- Download update → Progress tracking
- Install & Restart → Tự động cập nhật

**Chúc bạn test thành công! 🎉**
