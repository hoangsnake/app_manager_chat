# ⚡ Quick Test Guide - Auto Update

## 🚀 Test Nhanh trong 5 Phút

### Bước 1: Khởi động Services (1 phút)

```powershell
# Khởi động Docker containers
docker compose up -d

# Khởi động Backend (terminal mới)
cd backend
npm run start:dev
```

### Bước 2: Build và Upload Version 1.0.0 (2 phút)

```powershell
# Terminal 1: Build frontend
cd frontend
npm run build
npm run dist:win

# Terminal 2: Upload version
cd backend
npm run upload -- --file ../frontend/dist/ElectronAutoUpdateApp-Setup-1.0.0.exe --version 1.0.0 --platform windows --release-notes "Initial release"
```

### Bước 3: Cài Đặt App (1 phút)

1. Chạy file: `frontend/dist/ElectronAutoUpdateApp-Setup-1.0.0.exe`
2. Cài đặt như bình thường
3. Mở app → Kiểm tra version: **1.0.0**

### Bước 4: Tạo Version 1.0.1 và Upload (1 phút)

```powershell
# Sửa version trong frontend/src/main/config/app.config.ts
# APP_VERSION: '1.0.1'

# Build lại
cd frontend
npm run build
npm run dist:win

# Upload version mới
cd backend
npm run upload -- --file ../frontend/dist/ElectronAutoUpdateApp-Setup-1.0.1.exe --version 1.0.1 --platform windows --release-notes "Bug fixes"
```

### Bước 5: Test Auto Update (30 giây)

1. **Mở app version 1.0.0** (đã cài ở bước 3)
2. App sẽ **tự động check update** khi mở
3. Thấy **Update Notification** → Bấm **"Download Update"**
4. Xem **progress bar** → Sau đó bấm **"Install & Restart"**
5. App tự động cài đặt và mở lại với **version 1.0.1** ✅

---

## 🎯 Hoặc Dùng Script Tự Động

```powershell
# Chạy script tự động (sẽ build và upload cả 2 versions)
.\scripts\test-auto-update.ps1

# Sau đó chỉ cần:
# 1. Cài đặt app version 1.0.0
# 2. Mở app và test auto update
```

---

## ✅ Checklist Nhanh

- [ ] Docker containers chạy (PostgreSQL, MinIO)
- [ ] Backend chạy ở `http://localhost:3000`
- [ ] Upload version 1.0.0 thành công
- [ ] Cài đặt app version 1.0.0
- [ ] Upload version 1.0.1 thành công
- [ ] App 1.0.0 phát hiện update 1.0.1
- [ ] Download và install thành công
- [ ] App mở lại với version 1.0.1

---

## 📚 Xem Chi Tiết

- **Hướng dẫn đầy đủ:** [TEST_AUTO_UPDATE_REAL.md](./TEST_AUTO_UPDATE_REAL.md)
- **Tài liệu API:** [API_COMPLETION_STATUS.md](./API_COMPLETION_STATUS.md)
