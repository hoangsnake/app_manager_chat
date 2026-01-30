# 📌 Hướng Dẫn Quản Lý Version

## ⚠️ Quan Trọng: Version Phải Đồng Bộ

Version cần được cập nhật ở **2 nơi**:

1. **`package.json`** → Version của installer (electron-builder dùng)
2. **`app.config.ts`** → Version dùng trong runtime (để check update)

---

## 🔄 Cách 1: Dùng Script Tự Động (Khuyến nghị)

```powershell
# Đồng bộ version ở cả 2 file
npm run version:sync -- 1.0.1

# Sau đó build
npm run build
npm run dist:win
```

**Kết quả:**
- ✅ `package.json` → `"version": "1.0.1"`
- ✅ `app.config.ts` → `APP_VERSION: '1.0.1'`
- ✅ Installer sẽ có tên: `ElectronAutoUpdateApp-Setup-1.0.1.exe`

---

## ✏️ Cách 2: Sửa Thủ Công

### Bước 1: Sửa `package.json`

```json
{
  "version": "1.0.1"  // ✅ Đổi version ở đây
}
```

### Bước 2: Sửa `app.config.ts`

```typescript
export const APP_CONFIG = {
  APP_VERSION: '1.0.1',  // ✅ Đổi version ở đây
  // ...
}
```

### Bước 3: Build

```powershell
npm run build
npm run dist:win
```

---

## 🐛 Lỗi Thường Gặp

### Lỗi: Installer vẫn có tên version cũ

**Nguyên nhân:** Chỉ đổi `app.config.ts` mà quên đổi `package.json`

**Giải pháp:**
- ✅ Đổi version trong `package.json`
- ✅ Hoặc dùng script: `npm run version:sync -- 1.0.1`

### Lỗi: App không phát hiện update

**Nguyên nhân:** Version trong `app.config.ts` không đúng

**Giải pháp:**
- ✅ Đảm bảo `app.config.ts` có version **thấp hơn** version trên server
- ✅ Ví dụ: App `1.0.0` → Server có `1.0.1` → App sẽ phát hiện update

---

## 📋 Checklist Khi Tạo Version Mới

- [ ] Đổi version trong `package.json` (hoặc dùng `npm run version:sync`)
- [ ] Đổi version trong `app.config.ts` (hoặc dùng `npm run version:sync`)
- [ ] Build app: `npm run build`
- [ ] Tạo installer: `npm run dist:win`
- [ ] Kiểm tra tên file: `ElectronAutoUpdateApp-Setup-{version}.exe`
- [ ] Upload lên server với đúng version

---

## 💡 Tips

### Tăng Version Nhanh

```powershell
# Tăng patch version (1.0.0 → 1.0.1)
npm run version:sync -- 1.0.1

# Tăng minor version (1.0.0 → 1.1.0)
npm run version:sync -- 1.1.0

# Tăng major version (1.0.0 → 2.0.0)
npm run version:sync -- 2.0.0
```

### Kiểm Tra Version Hiện Tại

```powershell
# Xem version trong package.json
cat package.json | grep version

# Xem version trong app.config.ts
cat src/main/config/app.config.ts | grep APP_VERSION
```

---

## 🎯 Tóm Tắt

**Luôn nhớ:**
- ✅ `package.json` → Version của installer
- ✅ `app.config.ts` → Version của app runtime
- ✅ **Cả 2 phải giống nhau!**
- ✅ Dùng `npm run version:sync -- {version}` để đồng bộ tự động
