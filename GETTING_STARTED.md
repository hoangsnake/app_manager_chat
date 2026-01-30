# Getting Started - Electron Auto Update App

Chào mừng bạn đến với hệ thống Electron Desktop App với Auto Update! 🎉

## 📚 Tài liệu Hướng dẫn

Dự án này bao gồm tài liệu chi tiết cho từng phần:

### 1. **README.md** (Main)
   - Tổng quan về dự án
   - Danh sách tính năng
   - Cấu trúc project
   - Quick start cơ bản
   - API endpoints

### 2. **docs/QUICK_START.md**
   - Hướng dẫn cài đặt chi tiết
   - Chạy lần đầu tiên
   - Test auto update
   - Troubleshooting

### 3. **docs/ARCHITECTURE.md**
   - Kiến trúc hệ thống
   - Luồng hoạt động
   - Design patterns
   - Best practices

### 4. **docs/DEPLOYMENT.md**
   - Deploy production
   - Setup server
   - CI/CD pipeline
   - Monitoring & backup

### 5. **frontend/native/bindings/README.md**
   - Native C++ addon
   - Windows API integration
   - Build instructions

## 🎯 Bạn muốn làm gì?

### Tôi muốn chạy thử ngay!
👉 Đọc [Quick Start Guide](./docs/QUICK_START.md)

**Thời gian: 10 phút**
- Setup PostgreSQL & MinIO
- Chạy backend
- Chạy frontend
- Test auto update

### Tôi muốn hiểu cách hoạt động
👉 Đọc [Architecture Documentation](./docs/ARCHITECTURE.md)

**Nội dung:**
- Kiến trúc tổng thể
- Window management
- IPC communication
- Auto update flow
- Native C++ integration

### Tôi muốn deploy lên production
👉 Đọc [Deployment Guide](./docs/DEPLOYMENT.md)

**Nội dung:**
- VPS deployment
- Docker deployment
- Database setup
- MinIO/S3 setup
- Monitoring & backup

### Tôi muốn phát triển tính năng mới
👉 Đọc phần Development trong README.md

**Bao gồm:**
- Frontend development
- Backend development
- Native addon development
- Build & packaging

## 🚀 Workflow Khuyến nghị

### 1. Học tập & Khám phá (Day 1)
```
README.md (30 min) 
    ↓
QUICK_START.md (1 hour)
    ↓
Chạy thử app (30 min)
    ↓
Test các tính năng (30 min)
```

### 2. Hiểu Sâu Hệ thống (Day 2-3)
```
ARCHITECTURE.md (2 hours)
    ↓
Đọc source code (4 hours)
    ↓
Thử modify & rebuild (2 hours)
```

### 3. Phát triển (Day 4+)
```
Implement feature
    ↓
Test locally
    ↓
Build & package
    ↓
Upload to update server
    ↓
Test auto update flow
```

### 4. Deploy Production (When ready)
```
DEPLOYMENT.md
    ↓
Setup production servers
    ↓
Deploy backend
    ↓
Upload first version
    ↓
Test update from production
```

## 📋 Checklist Trước khi bắt đầu

### Kiến thức yêu cầu
- [ ] JavaScript/TypeScript cơ bản
- [ ] Node.js & npm
- [ ] React hooks (useEffect, useState)
- [ ] REST API
- [ ] Git cơ bản

### Kiến thức khuyến nghị (optional)
- [ ] Electron framework
- [ ] NestJS framework
- [ ] PostgreSQL
- [ ] Docker
- [ ] C++ (cho native addon)

### Tools cần cài đặt
- [ ] Node.js 18+
- [ ] npm/yarn
- [ ] PostgreSQL
- [ ] MinIO hoặc Docker
- [ ] Git
- [ ] IDE (VSCode khuyến nghị)
- [ ] Postman/Insomnia (test API)

### Windows Development (cho native addon)
- [ ] Visual Studio Build Tools
- [ ] Windows SDK
- [ ] node-gyp

## 🎓 Học từng bước

### Tuần 1: Cơ bản
**Mục tiêu:** Chạy được app và hiểu flow cơ bản

1. **Ngày 1-2:** Setup & Quick Start
   - Cài đặt dependencies
   - Chạy backend
   - Chạy frontend
   - Test các window types

2. **Ngày 3-4:** Tìm hiểu cấu trúc code
   - Frontend structure
   - Backend structure
   - IPC communication
   - Database schema

3. **Ngày 5-7:** Test auto update
   - Build installer
   - Upload version
   - Test update flow
   - Hiểu checksum verification

### Tuần 2: Nâng cao
**Mục tiêu:** Custom và thêm tính năng

1. **Ngày 8-10:** Customize UI
   - Modify React components
   - Change styles
   - Add new features
   - Test changes

2. **Ngày 11-12:** Backend APIs
   - Add new endpoints
   - Modify business logic
   - Test with Postman

3. **Ngày 13-14:** Native Integration
   - Tìm hiểu C++ addon
   - Add Windows API
   - Build và test

### Tuần 3: Production
**Mục tiêu:** Deploy lên production

1. **Ngày 15-17:** Setup Production
   - Setup VPS/Cloud
   - Install dependencies
   - Configure environment

2. **Ngày 18-19:** Deploy & Test
   - Deploy backend
   - Upload versions
   - Test từ client

3. **Ngày 20-21:** Monitoring & Maintenance
   - Setup monitoring
   - Configure backups
   - Test disaster recovery

## 🛠️ Command Reference Nhanh

### Backend Commands
```bash
# Development
npm run start:dev        # Start dev server
npm run build            # Build for production
npm run start:prod       # Start production

# Upload version
npm run upload -- --file installer.exe --version 1.0.1 --platform windows
```

### Frontend Commands
```bash
# Development
npm run dev              # Start dev mode
npm run build            # Build app
npm run typecheck        # Type checking

# Packaging
npm run dist             # Build for current platform
npm run dist:win         # Build Windows installer
npm run dist:mac         # Build macOS installer
npm run dist:linux       # Build Linux installer

# Native addon
npm run rebuild-native   # Rebuild C++ addon
```

### Docker Commands (nếu dùng Docker)
```bash
# Start services
docker-compose up -d

# Stop services
docker-compose down

# View logs
docker-compose logs -f backend

# Restart service
docker-compose restart backend
```

## 💡 Tips & Best Practices

### Development Tips
1. **Hot Reload:** Frontend dev mode có hot reload - save là update ngay
2. **DevTools:** Bật DevTools trong Electron để debug (F12)
3. **Logging:** Dùng console.log trong main process và renderer
4. **IPC Testing:** Test IPC handlers riêng trước khi integrate

### Backend Tips
1. **API Testing:** Dùng Postman collection
2. **Database:** Dùng pgAdmin để quản lý PostgreSQL
3. **MinIO:** Access MinIO console để xem files
4. **Logging:** Check logs với `pm2 logs`

### Common Mistakes
❌ Quên start PostgreSQL/MinIO
❌ Sai URL backend trong frontend config
❌ Version không đúng semantic versioning
❌ Quên rebuild native addon sau update

✅ Kiểm tra services đang chạy
✅ Verify .env configuration
✅ Dùng semantic versioning (1.0.0)
✅ Rebuild sau mỗi lần update native code

## 🆘 Khi gặp vấn đề

### 1. Backend không start
```bash
# Check PostgreSQL
docker ps | grep postgres

# Check logs
cd backend && npm run start:dev

# Verify .env
cat backend/.env
```

### 2. Frontend build error
```bash
# Clear cache
rm -rf node_modules
rm -rf out
npm install

# Check TypeScript errors
npm run typecheck
```

### 3. Update không hoạt động
```bash
# Check backend API
curl http://localhost:3000/api/update/publist

# Verify version in database
psql -U postgres -d autoupdate_db -c "SELECT * FROM versions;"

# Check MinIO files
# Access http://localhost:9001
```

### 4. Native addon error
```bash
# Rebuild addon
cd frontend
npm run rebuild-native

# Check Visual Studio Build Tools installed
node-gyp --version
```

## 📞 Hỗ trợ

### Documentation
- 📖 [Main README](./README.md)
- 🚀 [Quick Start](./docs/QUICK_START.md)
- 🏗️ [Architecture](./docs/ARCHITECTURE.md)
- 🚢 [Deployment](./docs/DEPLOYMENT.md)

### Community
- 💬 GitHub Discussions
- 🐛 GitHub Issues
- 📧 Email support

### Resources
- [Electron Documentation](https://www.electronjs.org/docs)
- [React Documentation](https://react.dev/)
- [NestJS Documentation](https://docs.nestjs.com/)
- [TypeScript Documentation](https://www.typescriptlang.org/docs/)

## 🎉 Sẵn sàng bắt đầu?

### Bước tiếp theo:

1. ✅ Đọc [Quick Start Guide](./docs/QUICK_START.md)
2. ✅ Setup môi trường development
3. ✅ Chạy thử application
4. ✅ Khám phá source code
5. ✅ Thử modify và rebuild

**Chúc bạn coding vui vẻ! 🚀**

---

💡 **Pro Tip:** Bookmark các file documentation này để dễ tra cứu khi cần!

