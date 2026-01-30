# 📚 Test Guides Index

## 🎯 Bạn Muốn Test Gì?

### ⚡ Test Nhanh (5 phút)
👉 **[QUICK_TEST.md](./QUICK_TEST.md)**
- Test nhanh trong 5 phút
- Các bước cơ bản nhất
- Phù hợp cho lần đầu test

### 🧪 Test Đầy Đủ Như App Thật
👉 **[TEST_AUTO_UPDATE_REAL.md](./TEST_AUTO_UPDATE_REAL.md)**
- Hướng dẫn chi tiết từng bước
- Test như user thật sử dụng app
- Checklist đầy đủ
- Troubleshooting

### 📋 Test Guide Chi Tiết (Cũ)
👉 **[AUTO_UPDATE_TEST_GUIDE.md](./AUTO_UPDATE_TEST_GUIDE.md)**
- Hướng dẫn test từ A đến Z
- Bao gồm cả API testing
- Database và MinIO checking

### ✅ Kiểm Tra API Status
👉 **[API_COMPLETION_STATUS.md](./API_COMPLETION_STATUS.md)**
- Trạng thái hoàn thiện các API
- Cách test từng API
- Response examples

---

## 🚀 Script Tự Động

### PowerShell Script
```powershell
.\scripts\test-auto-update.ps1
```

Script này sẽ tự động:
- ✅ Kiểm tra Docker containers
- ✅ Kiểm tra Backend đang chạy
- ✅ Build version 1.0.0
- ✅ Upload version 1.0.0
- ✅ Build version 1.0.1
- ✅ Upload version 1.0.1
- ✅ Test APIs

**Sau đó bạn chỉ cần:**
1. Cài đặt app version 1.0.0
2. Mở app và test auto update

---

## 📊 So Sánh Các Guides

| Guide | Thời Gian | Mức Độ Chi Tiết | Phù Hợp Cho |
|-------|-----------|-----------------|-------------|
| **QUICK_TEST.md** | 5 phút | ⭐⭐ | Test nhanh lần đầu |
| **TEST_AUTO_UPDATE_REAL.md** | 15-20 phút | ⭐⭐⭐⭐⭐ | Test đầy đủ như app thật |
| **AUTO_UPDATE_TEST_GUIDE.md** | 20-30 phút | ⭐⭐⭐⭐ | Test toàn bộ hệ thống |

---

## 🎯 Khuyến Nghị

### Lần Đầu Test
1. Đọc **[QUICK_TEST.md](./QUICK_TEST.md)** (5 phút)
2. Hoặc chạy script: `.\scripts\test-auto-update.ps1`
3. Test thủ công theo hướng dẫn

### Test Kỹ Lưỡng
1. Đọc **[TEST_AUTO_UPDATE_REAL.md](./TEST_AUTO_UPDATE_REAL.md)**
2. Làm theo từng bước
3. Check checklist đầy đủ

### Kiểm Tra API
1. Đọc **[API_COMPLETION_STATUS.md](./API_COMPLETION_STATUS.md)**
2. Test từng API endpoint
3. Verify responses

---

## ✅ Checklist Trước Khi Test

- [ ] Docker containers đang chạy (PostgreSQL, MinIO)
- [ ] Backend API chạy ở `http://localhost:3000`
- [ ] Database `autoupdate_db` đã tạo
- [ ] Bucket `app-updates` trong MinIO đã tạo
- [ ] Frontend code đã build (`npm run build`)
- [ ] Có thể tạo installer (`npm run dist:win`)

---

## 🐛 Gặp Vấn Đề?

Xem phần **Troubleshooting** trong:
- [TEST_AUTO_UPDATE_REAL.md](./TEST_AUTO_UPDATE_REAL.md) - Troubleshooting chi tiết
- [AUTO_UPDATE_TEST_GUIDE.md](./AUTO_UPDATE_TEST_GUIDE.md) - Troubleshooting cơ bản
