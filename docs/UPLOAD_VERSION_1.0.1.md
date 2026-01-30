# 📤 Hướng Dẫn Upload Version 1.0.1 và Test Auto Update

## ✅ Tình Huống Hiện Tại

Bạn đã:
- ✅ Upload version **1.0.0** lên MinIO và Database
- ✅ Có app đang chạy version **1.0.0** (đã cài đặt)

Bây giờ muốn:
- 📤 Upload version **1.0.1** lên server
- 🔄 App tự động phát hiện và thông báo update

---

## 🚀 Bước 1: Cập Nhật Version trong Code

### 1.1. Sửa file `frontend/src/main/config/app.config.ts`

```typescript
export const APP_CONFIG = {
  APP_NAME: 'ElectronAutoUpdateApp',
  APP_VERSION: '1.0.1',  // ✅ Đổi từ '1.0.0' thành '1.0.1'
  // ... rest of config
}
```

**Lưu ý:** Bạn có thể thêm một số thay đổi nhỏ để dễ nhận biết version mới:
- Thay đổi màu sắc UI
- Thêm text "Version 1.0.1" vào MainPage
- Hoặc chỉ cần đổi version là đủ

---

## 📦 Bước 2: Build App Version 1.0.1

```powershell
cd frontend

# Build code
npm run build

# Tạo installer Windows
npm run dist:win
```

**Kết quả:** File `frontend/dist/ElectronAutoUpdateApp-Setup-1.0.1.exe`

---

## 📤 Bước 3: Upload Version 1.0.1 lên Server

### Cách 1: PowerShell (Khuyến nghị)

```powershell
cd backend

npm run upload -- `
  --file ../frontend/dist/ElectronAutoUpdateApp-Setup-1.0.1.exe `
  --version 1.0.1 `
  --platform windows `
  --release-notes "Bug fixes and improvements - Version 1.0.1"
```

### Cách 2: Một dòng (PowerShell)

```powershell
cd backend
npm run upload -- --file ../frontend/dist/ElectronAutoUpdateApp-Setup-1.0.1.exe --version 1.0.1 --platform windows --release-notes "Bug fixes and improvements"
```

### Cách 3: CMD (Windows)

```cmd
cd backend
npm run upload -- ^
  --file ../frontend/dist/ElectronAutoUpdateApp-Setup-1.0.1.exe ^
  --version 1.0.1 ^
  --platform windows ^
  --release-notes "Bug fixes and improvements"
```

**Kết quả mong đợi:**
```
✅ Version uploaded successfully!
Response: {
  "success": true,
  "message": "Version uploaded successfully",
  "data": { ... }
}
```

---

## ✅ Bước 4: Kiểm Tra Upload Thành Công

### 4.1. Kiểm tra trong MinIO Console

1. Mở: `http://localhost:9001`
2. Login: `minioadmin` / `minioadmin`
3. Vào bucket `app-updates`
4. Phải thấy **2 files**:
   - `windows/1.0.0.exe`
   - `windows/1.0.1.exe` ✅

### 4.2. Kiểm tra trong Database (pgAdmin)

1. Mở: `http://localhost:5050`
2. Login: `admin@example.com` / `admin123`
3. Query:
   ```sql
   SELECT version, platform, "isMandatory", "fileSize", "releaseNotes", "createdAt" 
   FROM versions 
   WHERE "isActive" = true 
   ORDER BY "createdAt" DESC;
   ```
4. Phải thấy **2 records**:
   - Version `1.0.0`
   - Version `1.0.1` ✅

### 4.3. Test API

```powershell
cd backend

# Test checkUpdate từ version 1.0.0 (phải tìm thấy update 1.0.1)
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

---

## 🔄 Bước 5: App Tự Động Phát Hiện Update

### ⚡ Cơ Chế Auto Update

App của bạn có **3 cách tự động check update**:

1. **✅ Auto check khi app mở** (Ngay lập tức)
   - Khi app start, `UpdateService.startAutoUpdateCheck()` được gọi
   - Check ngay lập tức khi app mở

2. **✅ Auto check định kỳ** (Mỗi 1 giờ)
   - App tự động check lại mỗi 1 giờ
   - Config trong `app.config.ts`: `UPDATE_CHECK_INTERVAL: 3600000`

3. **✅ Auto check khi component mount** (UpdateNotification)
   - Component `UpdateNotification` tự động check khi render
   - Hiển thị notification nếu có update

### 🎯 Cách Test

#### Test 1: App đang chạy version 1.0.0

1. **Mở app version 1.0.0** (đã cài đặt trước đó)
2. **App sẽ tự động check update** khi mở
3. **Sau vài giây**, bạn sẽ thấy:
   - **Update Notification** xuất hiện ở góc trên phải
   - Hiển thị: "🎉 Update Available"
   - Version mới: `1.0.1`
   - Release notes: "Bug fixes and improvements"

#### Test 2: Nếu không thấy notification

**Cách 1: Bấm nút "Check for Updates"**
- Mở **Update Center** trong app
- Bấm nút **"Check for Updates"**
- Notification sẽ xuất hiện

**Cách 2: Đợi auto check định kỳ**
- App sẽ tự động check lại sau **1 giờ**
- Hoặc restart app để trigger check ngay

**Cách 3: Kiểm tra console logs**
- Mở DevTools (Ctrl+Shift+I)
- Xem console logs:
  ```
  Starting auto update check...
  Checking for updates...
  Update check result: { hasUpdate: true, ... }
  ```

---

## 📱 Bước 6: Download và Install Update

### 6.1. Download Update

1. **Bấm nút "Download Update"** trong notification
2. **Xem progress bar:**
   - Progress bar cập nhật real-time: `0% → 25% → 50% → 75% → 100%`
   - Text: "Downloading... XX%"
   - Console log: `Download progress: XX%`

3. **Sau khi download xong:**
   - Nút chuyển thành **"Install & Restart"**
   - Progress bar: `100%`
   - Text: "Download complete!"

### 6.2. Install & Restart

1. **Bấm nút "Install & Restart"**
2. **Dialog xác nhận:**
   ```
   Install Update
   
   The update will be installed and the application will restart.
   
   [Install Now]  [Cancel]
   ```

3. **Bấm "Install Now"**
4. **Quan sát:**
   - App sẽ **quit** (đóng lại)
   - Installer `1.0.1.exe` tự động chạy
   - Installer cài đặt bản mới
   - App tự động **mở lại** với version **1.0.1** ✅

### 6.3. Xác Nhận Update Thành Công

Sau khi app mở lại:

- ✅ Mở **Update Center**
- ✅ Phải thấy: **"Current Version: 1.0.1"**
- ✅ Phải thấy: **"✅ You are using the latest version!"**
- ✅ Bấm **"Check for Updates"** → Không có update mới

---

## 🔍 Kiểm Tra Chi Tiết

### Xem Logs trong Console

Mở DevTools (Ctrl+Shift+I) và xem console:

```
Starting auto update check...
Checking for updates...
Update check result: {
  hasUpdate: true,
  currentVersion: "1.0.0",
  latestVersion: {
    version: "1.0.1",
    downloadUrl: "http://...",
    checksum: "...",
    ...
  }
}
```

### Xem Network Requests

Trong DevTools → Network tab:
- Request: `POST http://localhost:3000/api/update/check`
- Response: JSON với `hasUpdate: true`

---

## ❓ FAQ

### Q: App có tự động download không?

**A:** Không, app chỉ **tự động check** và **thông báo**. User phải bấm "Download Update" để download.

### Q: Nếu app đang chạy, có cần restart không?

**A:** Không cần restart app. App sẽ tự động check khi:
- Mở app (check ngay)
- Sau 1 giờ (check định kỳ)
- Component UpdateNotification mount (check khi render)

### Q: Làm sao để test ngay mà không đợi 1 giờ?

**A:** Có 3 cách:
1. **Restart app** → Check ngay khi mở
2. **Bấm "Check for Updates"** trong Update Center
3. **Tạm thời giảm interval** trong `app.config.ts`:
   ```typescript
   UPDATE_CHECK_INTERVAL: 60000, // 1 phút (để test)
   ```

### Q: Nếu không thấy notification?

**A:** Kiểm tra:
1. Backend đang chạy: `http://localhost:3000`
2. Version trong code phải là `1.0.0` (không phải `1.0.1`)
3. Xem console logs có lỗi không
4. Bấm "Check for Updates" thủ công

### Q: Có thể upload nhiều versions không?

**A:** Có! Bạn có thể upload:
- 1.0.0 → 1.0.1 → 1.0.2 → 1.1.0 → 2.0.0
- App sẽ luôn tìm version **mới nhất** và lớn hơn version hiện tại

---

## ✅ Checklist

- [ ] Đổi version trong `app.config.ts` thành `1.0.1`
- [ ] Build app: `npm run build`
- [ ] Tạo installer: `npm run dist:win`
- [ ] Upload version 1.0.1 lên server
- [ ] Kiểm tra MinIO có 2 files (1.0.0 và 1.0.1)
- [ ] Kiểm tra Database có 2 records
- [ ] Test API: checkUpdate từ 1.0.0 → tìm thấy 1.0.1
- [ ] Mở app version 1.0.0
- [ ] App tự động phát hiện update 1.0.1
- [ ] Download update thành công
- [ ] Install & Restart thành công
- [ ] App mở lại với version 1.0.1

---

## 🎯 Kết Luận

Sau khi upload version 1.0.1:

✅ **App sẽ tự động:**
- Check update khi mở
- Check update định kỳ (mỗi 1 giờ)
- Hiển thị notification khi có update

✅ **User chỉ cần:**
- Bấm "Download Update"
- Bấm "Install & Restart"
- App tự động cập nhật!

**Chúc bạn test thành công! 🎉**
