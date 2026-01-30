# 💡 Ví dụ cụ thể: Thêm một API call mới

Giả sử bạn muốn thêm một API để **lấy danh sách users** từ backend.

---

## 📋 Bước 1: Định nghĩa IPC Channel

**File**: `frontend/src/main/ipc/ipc.types.ts`

```typescript
export const IPC_CHANNELS = {
  // ... existing channels ...
  
  // Thêm channel mới
  USERS_LIST: 'app:users:list',
  USERS_GET: 'app:users:get',
} as const;
```

---

## 📋 Bước 2: Tạo Service trong Main Process

**File**: `frontend/src/main/services/user/UserService.ts`

```typescript
import axios from 'axios';
import { APP_CONFIG } from '../../config/app.config';

export interface User {
  id: string;
  name: string;
  email: string;
}

export class UserService {
  // Gọi API từ backend
  async getUsers(): Promise<User[]> {
    try {
      const response = await axios.get(
        `${APP_CONFIG.UPDATE_SERVER_URL}/api/users`,
        {
          timeout: 10000,
        }
      );
      
      return response.data; // [{ id: '1', name: 'John', email: '...' }, ...]
    } catch (error: any) {
      console.error('Error fetching users:', error.message);
      throw error;
    }
  }

  async getUserById(id: string): Promise<User> {
    try {
      const response = await axios.get(
        `${APP_CONFIG.UPDATE_SERVER_URL}/api/users/${id}`,
        {
          timeout: 10000,
        }
      );
      
      return response.data; // { id: '1', name: 'John', email: '...' }
    } catch (error: any) {
      console.error('Error fetching user:', error.message);
      throw error;
    }
  }
}
```

---

## 📋 Bước 3: Tạo IPC Handler

**File**: `frontend/src/main/ipc/handlers/user.handler.ts`

```typescript
import { ipcMain } from 'electron';
import { IPC_CHANNELS } from '../ipc.types';
import { UserService } from '../../services/user/UserService';

export class UserIpcHandler {
  private userService: UserService;

  constructor(userService: UserService) {
    this.userService = userService;
    this.registerHandlers();
  }

  private registerHandlers(): void {
    console.log('  📝 Registering User IPC handlers...');
    
    // Lấy danh sách users
    ipcMain.handle(IPC_CHANNELS.USERS_LIST, async () => {
      console.log('  📥 IPC: USERS_LIST called');
      return await this.userService.getUsers();
    });
    console.log(`  ✅ Registered: ${IPC_CHANNELS.USERS_LIST}`);

    // Lấy user theo ID
    ipcMain.handle(IPC_CHANNELS.USERS_GET, async (_event, id: string) => {
      console.log('  📥 IPC: USERS_GET called with id:', id);
      return await this.userService.getUserById(id);
    });
    console.log(`  ✅ Registered: ${IPC_CHANNELS.USERS_GET}`);
  }
}
```

---

## 📋 Bước 4: Đăng ký Handler trong IPC Registry

**File**: `frontend/src/main/ipc/ipc.registry.ts`

```typescript
import { UserIpcHandler } from './handlers/user.handler';
import { UserService } from '../services/user/UserService';

export class IpcRegistry {
  // ... existing code ...

  registerAll(
    windowManager: WindowManager,
    updateService: UpdateService,
    nativeService: NativeService,
    taskService: TaskService,
  ): void {
    // ... existing handlers ...

    // Thêm User handler
    const userService = new UserService();
    new UserIpcHandler(userService);
  }
}
```

---

## 📋 Bước 5: Expose API trong Preload

**File**: `frontend/src/preload/index.ts`

```typescript
const IPC_CHANNELS = {
  // ... existing channels ...
  USERS_LIST: 'app:users:list',
  USERS_GET: 'app:users:get',
} as const;

const api = {
  // ... existing APIs ...

  // Thêm User APIs
  users: {
    list: () => ipcRenderer.invoke(IPC_CHANNELS.USERS_LIST),
    get: (id: string) => ipcRenderer.invoke(IPC_CHANNELS.USERS_GET, id),
  },
};
```

---

## 📋 Bước 6: Sử dụng trong React Component

**File**: `frontend/src/renderer/src/components/UserList.tsx`

```typescript
import { useState, useEffect } from 'react';

interface User {
  id: string;
  name: string;
  email: string;
}

function UserList(): React.JSX.Element {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load users khi component mount
  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Gọi API thông qua electronAPI
      const userList = await window.electronAPI.users.list();
      setUsers(userList);
    } catch (err: any) {
      setError(err.message || 'Không thể tải danh sách users');
      console.error('Error loading users:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleGetUser = async (id: string) => {
    try {
      // Gọi API với parameter
      const user = await window.electronAPI.users.get(id);
      console.log('User details:', user);
    } catch (err: any) {
      console.error('Error getting user:', err);
    }
  };

  if (loading) {
    return <div>Đang tải...</div>;
  }

  if (error) {
    return <div className="error">Lỗi: {error}</div>;
  }

  return (
    <div className="user-list">
      <h2>Danh sách Users</h2>
      <button onClick={loadUsers}>🔄 Làm mới</button>
      
      <ul>
        {users.map((user) => (
          <li key={user.id}>
            <strong>{user.name}</strong> - {user.email}
            <button onClick={() => handleGetUser(user.id)}>
              Xem chi tiết
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default UserList;
```

---

## 📋 Bước 7: Tạo Backend Endpoint (NestJS)

**File**: `backend/src/modules/users/controller/users.controller.ts`

```typescript
import { Controller, Get, Param } from '@nestjs/common';
import { UsersService } from '../service/users.service';

@Controller('api/users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  async getUsers() {
    return await this.usersService.findAll();
  }

  @Get(':id')
  async getUserById(@Param('id') id: string) {
    return await this.usersService.findOne(id);
  }
}
```

**File**: `backend/src/modules/users/service/users.service.ts`

```typescript
import { Injectable } from '@nestjs/common';

@Injectable()
export class UsersService {
  async findAll() {
    // Giả sử lấy từ database
    return [
      { id: '1', name: 'John Doe', email: 'john@example.com' },
      { id: '2', name: 'Jane Smith', email: 'jane@example.com' },
    ];
  }

  async findOne(id: string) {
    // Lấy user từ database
    return { id, name: 'John Doe', email: 'john@example.com' };
  }
}
```

---

## 🔄 Luồng hoạt động khi gọi API

```
1. User click "Làm mới" button
   ↓
2. React: loadUsers() được gọi
   ↓
3. React: await window.electronAPI.users.list()
   ↓
4. Preload: ipcRenderer.invoke('app:users:list')
   ↓
5. IPC Handler: ipcMain.handle('app:users:list', ...)
   ↓
6. Service: await axios.get('http://localhost:3000/api/users')
   ↓
7. Backend: GET /api/users → return [{ id: '1', ... }, ...]
   ↓
8. Response đi ngược lại: Backend → Service → Handler → Preload → React
   ↓
9. React: setUsers(userList) → UI update
```

---

## 🎯 Tóm tắt các bước

1. ✅ Định nghĩa IPC channel trong `ipc.types.ts`
2. ✅ Tạo Service trong main process để gọi HTTP API
3. ✅ Tạo IPC Handler để xử lý IPC messages
4. ✅ Đăng ký Handler trong IPC Registry
5. ✅ Expose API trong Preload script
6. ✅ Sử dụng trong React component qua `window.electronAPI`
7. ✅ Tạo Backend endpoint (NestJS)

---

## 💡 Tips

- **Error Handling**: Luôn wrap API calls trong try-catch
- **Loading States**: Hiển thị loading indicator khi đang gọi API
- **Type Safety**: Định nghĩa TypeScript interfaces cho request/response
- **Logging**: Log ở mỗi layer để debug dễ hơn


