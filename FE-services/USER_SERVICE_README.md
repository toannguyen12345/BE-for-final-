# 👥 User Service - Hướng dẫn sử dụng

## 📋 Mục lục
1. [Giới thiệu](#giới-thiệu)
2. [Cài đặt](#cài-đặt)
3. [API Endpoints](#api-endpoints)
4. [Type Definitions](#type-definitions)
5. [Cách sử dụng](#cách-sử-dụng)
6. [Ví dụ thực tế](#ví-dụ-thực-tế)

---

## 🎯 Giới thiệu

File `userService.ts` cung cấp tất cả các chức năng liên quan đến **User Management** cho Frontend, bao gồm:
- Lấy danh sách users
- Lấy thông tin user theo ID
- Tìm kiếm user
- Tạo user mới
- Cập nhật thông tin user
- Xóa user
- Lọc, sắp xếp, phân trang users
- Kiểm tra role của user

---

## 📦 Cài đặt

### 1. Copy file vào project
```
src/
  services/
    userService.ts  ← Copy file này vào đây
```

### 2. Import trong component
```typescript
import userService, { UserInfo } from './services/userService';
```

---

## 🌐 API Endpoints

### Base URL
```
http://localhost:8888/API/user
```

### Danh sách Endpoints

| Method | Endpoint | Mô tả | Yêu cầu Auth |
|--------|----------|-------|--------------|
| GET | `/list` | Lấy danh sách tất cả users | ❌ |
| GET | `/findByID/:id` | Lấy thông tin user theo ID | ❌ |
| GET | `/findByName/:name` | Tìm users theo tên (regex) | ❌ |
| POST | `/create` | Tạo user mới | ❌ |
| PUT | `/updateByID/:id` | Cập nhật user | ❌ |
| DELETE | `/delete/:id` | Xóa user | ❌ |

---

## 📝 Type Definitions

### UserInfo
```typescript
interface UserInfo {
  _id: string;
  userName: string;
  userEmail: string;
  userBirthDay?: string;
  userAddress?: string;
  IMG?: string;
  accountId?: string;
  roles?: RoleInfo[];
  createdAt?: string;
  updatedAt?: string;
}
```

### RoleInfo
```typescript
interface RoleInfo {
  roleName: string;  // "user" | "admin" | "shipper"
  roleCode: number;  // 1 | 2 | 3
}
```

### CreateUserPayload
```typescript
interface CreateUserPayload {
  userName: string;
  userEmail: string;
  userBirthDay?: string;
  userAddress?: string;
  IMG?: string;
}
```

### UpdateUserPayload
```typescript
interface UpdateUserPayload {
  userName?: string;
  userEmail?: string;
  userBirthDay?: string;
  userAddress?: string;
  IMG?: string;
}
```

---

## 📖 Cách sử dụng

### 1. Lấy danh sách tất cả users

```typescript
const result = await userService.listUsers();

if (result.success) {
  console.log('Users:', result.users);
  result.users?.forEach(user => {
    console.log(`${user.userName} - ${user.userEmail}`);
    console.log(`Role: ${user.roles?.[0]?.roleName}`);
  });
} else {
  console.error('Lỗi:', result.message);
}
```

### 2. Lấy thông tin user theo ID

```typescript
const result = await userService.getUserById('user_id_here');

if (result.success) {
  const user = result.data as UserInfo;
  console.log('User:', user);
  console.log('Email:', user.userEmail);
  console.log('Roles:', user.roles);
} else {
  console.error('Lỗi:', result.message);
}
```

### 3. Tìm users theo tên

```typescript
const result = await userService.searchUserByName('John');

if (result.success) {
  console.log('Tìm được:', result.users?.length, 'users');
  result.users?.forEach(user => {
    console.log(user.userName);
  });
}
```

### 4. Tạo user mới

```typescript
const newUser = {
  userName: 'Nguyễn Văn A',
  userEmail: 'nguyenvana@example.com',
  userBirthDay: '1990-01-15',
  userAddress: '123 Nguyễn Huệ, TP.HCM',
};

const result = await userService.createUser(newUser);

if (result.success) {
  console.log('User tạo thành công:', result.data);
} else {
  console.error('Lỗi:', result.message);
}
```

### 5. Tạo user với ảnh đại diện

```typescript
const fileInput = document.getElementById('imageInput') as HTMLInputElement;
const imageFile = fileInput.files?.[0];

const newUser = {
  userName: 'Nguyễn Văn B',
  userEmail: 'nguyenvanb@example.com',
};

const result = await userService.createUser(newUser, imageFile);

if (result.success) {
  console.log('User tạo thành công với ảnh');
}
```

### 6. Cập nhật thông tin user

```typescript
const updates = {
  userName: 'Nguyễn Văn A Updated',
  userAddress: '456 Lê Lợi, TP.HCM',
};

const result = await userService.updateUser('user_id_here', updates);

if (result.success) {
  console.log('User cập nhật thành công:', result.data);
}
```

### 7. Cập nhật ảnh đại diện

```typescript
const fileInput = document.getElementById('imageInput') as HTMLInputElement;
const imageFile = fileInput.files?.[0];

const result = await userService.updateUser('user_id_here', {}, imageFile);

if (result.success) {
  console.log('Ảnh cập nhật thành công');
}
```

### 8. Xóa user

```typescript
const result = await userService.deleteUser('user_id_here');

if (result.success) {
  console.log('User xóa thành công');
} else {
  console.error('Lỗi:', result.message);
}
```

---

## 🔧 Utility Functions

### Lọc users theo role

```typescript
const result = await userService.listUsers();
if (result.success && result.users) {
  // Lấy tất cả admin
  const admins = userService.filterUsersByRole('admin', result.users);
  console.log('Admins:', admins);

  // Lấy tất cả shipper
  const shippers = userService.filterUsersByRole('shipper', result.users);
  console.log('Shippers:', shippers);
}
```

### Lọc users theo role code

```typescript
if (result.success && result.users) {
  // Role code: 1=user, 2=admin, 3=shipper
  const admins = userService.filterUsersByRoleCode(2, result.users);
  console.log('Admins:', admins);
}
```

### Sắp xếp users theo tên

```typescript
if (result.success && result.users) {
  // Sắp xếp A-Z
  const sorted = userService.sortUsersByName(result.users, true);
  
  // Sắp xếp Z-A
  const sortedDesc = userService.sortUsersByName(result.users, false);
}
```

### Sắp xếp users theo email

```typescript
if (result.success && result.users) {
  const sorted = userService.sortUsersByEmail(result.users);
}
```

### Phân trang users

```typescript
if (result.success && result.users) {
  // Trang 1, 10 users mỗi trang
  const page1 = userService.paginateUsers(result.users, 1, 10);
  
  console.log('Users trang 1:', page1.data);
  console.log('Tổng trang:', page1.pagination.totalPages);
  console.log('Có trang tiếp theo:', page1.pagination.hasNextPage);
}
```

### Tìm user theo email

```typescript
if (result.success && result.users) {
  const user = userService.findUserByEmail('test@example.com', result.users);
  if (user) {
    console.log('Tìm được user:', user.userName);
  }
}
```

### Kiểm tra email đã tồn tại

```typescript
if (result.success && result.users) {
  const exists = userService.isEmailExists('test@example.com', result.users);
  console.log('Email đã tồn tại:', exists);
}
```

### Lấy role chính của user

```typescript
const user: UserInfo = {...};
const primaryRole = userService.getUserPrimaryRole(user);
console.log('Role chính:', primaryRole); // "admin" hoặc "user" hoặc "shipper"
```

### Kiểm tra user có role cụ thể

```typescript
const user: UserInfo = {...};
const isAdmin = userService.userHasRole(user, 'admin');
console.log('Là admin:', isAdmin);
```

---

## 💡 Ví dụ thực tế

### Ví dụ 1: Component danh sách users

```typescript
import React, { useState, useEffect } from 'react';
import userService, { UserInfo } from '../services/userService';

const UserListPage = () => {
  const [users, setUsers] = useState<UserInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    setLoading(true);
    const result = await userService.listUsers();
    
    if (result.success && result.users) {
      setUsers(result.users);
    } else {
      setError(result.message);
    }
    setLoading(false);
  };

  if (loading) return <div>Đang tải...</div>;
  if (error) return <div>Lỗi: {error}</div>;

  return (
    <div>
      <h1>Danh sách Users</h1>
      <table>
        <thead>
          <tr>
            <th>Tên</th>
            <th>Email</th>
            <th>Role</th>
            <th>Địa chỉ</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user._id}>
              <td>{user.userName}</td>
              <td>{user.userEmail}</td>
              <td>{userService.getUserPrimaryRole(user)}</td>
              <td>{user.userAddress}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default UserListPage;
```

### Ví dụ 2: Component tạo user

```typescript
import React, { useState } from 'react';
import userService from '../services/userService';

const CreateUserForm = () => {
  const [formData, setFormData] = useState({
    userName: '',
    userEmail: '',
    userBirthDay: '',
    userAddress: '',
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setImageFile(e.target.files?.[0] || null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const result = await userService.createUser(formData, imageFile || undefined);

    if (result.success) {
      setMessage('User tạo thành công!');
      setFormData({
        userName: '',
        userEmail: '',
        userBirthDay: '',
        userAddress: '',
      });
      setImageFile(null);
    } else {
      setMessage(`Lỗi: ${result.message}`);
    }
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label>Tên:</label>
        <input
          type="text"
          name="userName"
          value={formData.userName}
          onChange={handleChange}
          required
        />
      </div>

      <div>
        <label>Email:</label>
        <input
          type="email"
          name="userEmail"
          value={formData.userEmail}
          onChange={handleChange}
          required
        />
      </div>

      <div>
        <label>Ngày sinh:</label>
        <input
          type="date"
          name="userBirthDay"
          value={formData.userBirthDay}
          onChange={handleChange}
        />
      </div>

      <div>
        <label>Địa chỉ:</label>
        <input
          type="text"
          name="userAddress"
          value={formData.userAddress}
          onChange={handleChange}
        />
      </div>

      <div>
        <label>Ảnh đại diện:</label>
        <input
          type="file"
          accept="image/*"
          onChange={handleImageChange}
        />
      </div>

      <button type="submit" disabled={loading}>
        {loading ? 'Đang tạo...' : 'Tạo User'}
      </button>

      {message && <p>{message}</p>}
    </form>
  );
};

export default CreateUserForm;
```

### Ví dụ 3: Lọc và sắp xếp users

```typescript
import React, { useState, useEffect } from 'react';
import userService, { UserInfo } from '../services/userService';

const UserFilterPage = () => {
  const [allUsers, setAllUsers] = useState<UserInfo[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<UserInfo[]>([]);
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'name' | 'email'>('name');

  useEffect(() => {
    loadUsers();
  }, []);

  useEffect(() => {
    applyFiltersAndSort();
  }, [allUsers, roleFilter, sortBy]);

  const loadUsers = async () => {
    const result = await userService.listUsers();
    if (result.success && result.users) {
      setAllUsers(result.users);
    }
  };

  const applyFiltersAndSort = () => {
    let filtered = allUsers;

    // Lọc theo role
    if (roleFilter !== 'all') {
      filtered = userService.filterUsersByRole(roleFilter, filtered);
    }

    // Sắp xếp
    if (sortBy === 'name') {
      filtered = userService.sortUsersByName(filtered);
    } else if (sortBy === 'email') {
      filtered = userService.sortUsersByEmail(filtered);
    }

    setFilteredUsers(filtered);
  };

  return (
    <div>
      <h1>Quản lý Users</h1>

      <div>
        <label>Lọc theo role:</label>
        <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
          <option value="all">Tất cả</option>
          <option value="user">User</option>
          <option value="admin">Admin</option>
          <option value="shipper">Shipper</option>
        </select>
      </div>

      <div>
        <label>Sắp xếp theo:</label>
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value as 'name' | 'email')}>
          <option value="name">Tên</option>
          <option value="email">Email</option>
        </select>
      </div>

      <p>Tổng: {filteredUsers.length} users</p>

      <ul>
        {filteredUsers.map((user) => (
          <li key={user._id}>
            {user.userName} ({user.userEmail}) - {userService.getUserPrimaryRole(user)}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default UserFilterPage;
```

---

## 🎓 Tổng kết

### Các chức năng chính

| Chức năng | Function | Mô tả |
|-----------|----------|-------|
| **Lấy danh sách** | `listUsers()` | Lấy tất cả users |
| **Lấy chi tiết** | `getUserById(id)` | Lấy user theo ID |
| **Tìm kiếm** | `searchUserByName(name)` | Tìm user theo tên |
| **Tạo** | `createUser(data, image?)` | Tạo user mới |
| **Cập nhật** | `updateUser(id, data, image?)` | Cập nhật user |
| **Xóa** | `deleteUser(id)` | Xóa user |
| **Lọc** | `filterUsersByRole(role, users)` | Lọc theo role |
| **Sắp xếp** | `sortUsersByName(users)` | Sắp xếp theo tên |
| **Phân trang** | `paginateUsers(users, page, size)` | Phân trang users |

---

**Chúc bạn code vui vẻ! 🚀**
