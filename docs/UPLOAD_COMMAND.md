# 📤 Hướng Dẫn Upload Version - PowerShell

## ✅ Cách Đúng: Một Dòng (Khuyến nghị)

```powershell
cd backend
npm run upload -- --file ../frontend/dist/ElectronAutoUpdateApp-Setup-1.0.1.exe --version 1.0.1 --platform windows --release-notes "Bug fixes and improvements"
```

---

## ❌ Cách Sai: Dùng Backtick

**KHÔNG dùng backtick (`) trong PowerShell như này:**

```powershell
# ❌ SAI - Sẽ bị lỗi
npm run upload -- `
  --file ../frontend/dist/ElectronAutoUpdateApp-Setup-1.0.1.exe `
  --version 1.0.1 `
  --platform windows `
  --release-notes "Bug fixes"
```

**Lý do:** PowerShell xử lý backtick khác với bash, dễ gây lỗi.

---

## ✅ Các Cách Đúng

### Cách 1: Một Dòng (Đơn giản nhất)

```powershell
npm run upload -- --file ../frontend/dist/ElectronAutoUpdateApp-Setup-1.0.1.exe --version 1.0.1 --platform windows --release-notes "Bug fixes"
```

### Cách 2: Dùng Biến (Nếu đường dẫn dài)

```powershell
$file = "../frontend/dist/ElectronAutoUpdateApp-Setup-1.0.1.exe"
$version = "1.0.1"
$notes = "Bug fixes and improvements"

npm run upload -- --file $file --version $version --platform windows --release-notes $notes
```

### Cách 3: Dùng Array (PowerShell 7+)

```powershell
$args = @(
  "--file", "../frontend/dist/ElectronAutoUpdateApp-Setup-1.0.1.exe",
  "--version", "1.0.1",
  "--platform", "windows",
  "--release-notes", "Bug fixes and improvements"
)

npm run upload -- $args
```

---

## 📋 Ví Dụ Đầy Đủ

### Upload Version 1.0.1

```powershell
cd backend
npm run upload -- --file ../frontend/dist/ElectronAutoUpdateApp-Setup-1.0.1.exe --version 1.0.1 --platform windows --release-notes "Bug fixes and improvements"
```

### Upload Version 1.0.2 (Mandatory)

```powershell
cd backend
npm run upload -- --file ../frontend/dist/ElectronAutoUpdateApp-Setup-1.0.2.exe --version 1.0.2 --platform windows --mandatory --release-notes "Critical security update"
```

### Upload với Server URL khác

```powershell
cd backend
npm run upload -- --file ../frontend/dist/ElectronAutoUpdateApp-Setup-1.0.1.exe --version 1.0.1 --platform windows --server http://production-server:3000 --release-notes "Production release"
```

---

## 🔍 Kiểm Tra Upload Thành Công

Sau khi chạy lệnh, bạn sẽ thấy:

```
✅ Version uploaded successfully!

Response: {
  "success": true,
  "message": "Version uploaded successfully",
  "data": { ... }
}
```

---

## 🐛 Troubleshooting

### Lỗi: "Unknown option: `"

**Nguyên nhân:** Dùng backtick (`) trong PowerShell

**Giải pháp:** Dùng một dòng hoặc biến

### Lỗi: "File not found"

**Nguyên nhân:** Đường dẫn file không đúng

**Giải pháp:** 
- Kiểm tra file có tồn tại: `Test-Path ../frontend/dist/ElectronAutoUpdateApp-Setup-1.0.1.exe`
- Dùng đường dẫn tuyệt đối nếu cần

### Lỗi: "API key is required"

**Nguyên nhân:** Backend yêu cầu API key

**Giải pháp:**
- Thêm API key vào `.env`: `API_KEYS=your-key`
- Hoặc trong dev mode, không cần API key

---

## 💡 Tips

### Tạo Alias (PowerShell Profile)

Thêm vào `$PROFILE`:

```powershell
function Upload-Version {
    param(
        [string]$Version,
        [string]$ReleaseNotes = "Update"
    )
    
    $file = "../frontend/dist/ElectronAutoUpdateApp-Setup-$Version.exe"
    npm run upload -- --file $file --version $Version --platform windows --release-notes $ReleaseNotes
}
```

Sau đó dùng:
```powershell
Upload-Version -Version "1.0.1" -ReleaseNotes "Bug fixes"
```

---

## 🎯 Tóm Tắt

**Luôn nhớ:**
- ✅ Dùng **một dòng** cho đơn giản
- ✅ **KHÔNG dùng backtick** (`) trong PowerShell
- ✅ Kiểm tra file tồn tại trước khi upload
- ✅ Kiểm tra response để xác nhận upload thành công
