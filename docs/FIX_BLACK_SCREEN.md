# Sửa Lỗi Màn Hình Đen (Black Screen) trong Production Build

## 🔍 Nguyên Nhân

Khi app được build và đóng gói bằng `electron-builder`, cấu trúc thư mục thay đổi:
- Development: Files nằm trong `src/` và `out/`
- Production: Files được đóng gói vào `app.asar` hoặc `app.asar.unpacked`

Path đến HTML file và preload script cần được điều chỉnh cho production.

## ✅ Đã Sửa

### 1. MainWindow.ts
- ✅ Sử dụng `app.getAppPath()` thay vì `__dirname` trong production
- ✅ Path đến HTML: `appPath/out/renderer/index.html`
- ✅ Path đến preload: `appPath/out/preload/index.js`
- ✅ Thêm fallback paths và error logging

### 2. OverlayWindow.ts & TrayWindow.ts
- ✅ Áp dụng cùng logic path như MainWindow
- ✅ Sửa path đến icon trong TrayWindow

## 🔧 Cách Test

### Bước 1: Rebuild App

```bash
cd frontend
npm run build
npm run dist:win
```

### Bước 2: Cài Đặt và Test

1. **Cài đặt installer mới**:
   - Chạy file `dist/ElectronAutoUpdateApp-Setup-1.0.0.exe`
   - Cài đặt như bình thường

2. **Mở app và kiểm tra Console**:
   - App sẽ hiển thị logs trong terminal (nếu mở từ command line)
   - Hoặc mở DevTools: `Ctrl+Shift+I` (Windows) hoặc `Cmd+Option+I` (Mac)

3. **Xem logs**:
   ```
   [MainWindow] Loading HTML...
     - App path: C:\Users\...\AppData\Local\ElectronAutoUpdateApp\app-1.0.0\resources\app
     - __dirname: C:\Users\...\AppData\Local\ElectronAutoUpdateApp\app-1.0.0\resources\app.asar
     - isDev: false
     - HTML path: C:\Users\...\AppData\Local\ElectronAutoUpdateApp\app-1.0.0\resources\app.asar\out\renderer\index.html
   ✅ Successfully loaded HTML from: ...
   ```

### Bước 3: Nếu Vẫn Bị Lỗi

1. **Kiểm tra file có tồn tại không**:
   - Mở DevTools Console
   - Xem error messages
   - Kiểm tra path trong logs

2. **Thử các giải pháp**:
   - Xóa folder `out/` và rebuild: `Remove-Item -Recurse -Force out; npm run build`
   - Xóa folder `dist/` và rebuild installer
   - Kiểm tra `electron-builder.yml` có đúng không

## 📝 Logs Để Debug

Khi app mở, bạn sẽ thấy logs như sau trong Console:

```
[MainWindow] Loading HTML...
  - App path: ...
  - __dirname: ...
  - isDev: false
  - HTML path: ...
✅ Successfully loaded HTML from: ...
```

Nếu có lỗi:
```
❌ Failed to load HTML file: ...
  🔄 Trying alternative path: ...
  ✅ Successfully loaded from: ...
```

## 🐛 Troubleshooting

### Lỗi: "Failed to load HTML file"

**Nguyên nhân**: Path không đúng hoặc file không tồn tại

**Giải pháp**:
1. Kiểm tra logs để xem path nào đang được thử
2. Kiểm tra file `out/renderer/index.html` có tồn tại sau khi build
3. Kiểm tra `electron-builder.yml` có include đúng files không

### Lỗi: "Preload script not found"

**Nguyên nhân**: Preload script path không đúng

**Giải pháp**:
1. Kiểm tra file `out/preload/index.js` có tồn tại
2. Kiểm tra path trong `webPreferences.preload`

### App vẫn màn hình đen

**Nguyên nhân**: HTML load được nhưng JS/CSS không load

**Giải pháp**:
1. Mở DevTools và kiểm tra Console errors
2. Kiểm tra Network tab xem file JS/CSS có load không
3. Kiểm tra CSP (Content Security Policy) trong `index.html`

## ✅ Checklist

Sau khi sửa, đảm bảo:

- [ ] `npm run build` thành công
- [ ] File `out/renderer/index.html` tồn tại
- [ ] File `out/renderer/assets/*.js` và `*.css` tồn tại
- [ ] File `out/preload/index.js` tồn tại
- [ ] Installer build thành công: `npm run dist:win`
- [ ] App mở và hiển thị UI (không còn màn hình đen)
- [ ] Console không có errors

## 🎯 Kết Luận

Sau khi áp dụng các sửa đổi:
- ✅ Path logic đã được sửa cho production
- ✅ Error handling và logging đã được thêm
- ✅ Fallback paths đã được thêm

**Bước tiếp theo**: Rebuild installer và test lại!
