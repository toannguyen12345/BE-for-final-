# 🔐 Authentication Service - Hướng dẫn sử dụng

## 📋 Mục lục
1. [Giới thiệu](#giới-thiệu)
2. [Cài đặt](#cài-đặt)
3. [Cấu hình](#cấu-hình)
4. [Roles trong hệ thống](#roles-trong-hệ-thống)
5. [API Endpoints](#api-endpoints)
6. [Cách sử dụng](#cách-sử-dụng)
7. [Ví dụ thực tế](#ví-dụ-thực-tế)

---

## 🎯 Giới thiệu

File `authService.js` cung cấp tất cả các chức năng liên quan đến **Authentication** (xác thực) cho Frontend, bao gồm:
- Đăng ký tài khoản
- Đăng nhập
- Đăng xuất
- Xác thực token
- Kiểm tra quyền (roles)
- Quản lý token

---

## 📦 Cài đặt

### 1. Cài đặt dependencies
```bash
npm install axios
# hoặc
yarn add axios
```

### 2. Copy file service vào project
```
src/
  services/
    authService.js  ← Copy file này vào đây
```

---

## ⚙️ Cấu hình

### Thiết lập Base URL

**Cách 1: Sử dụng Environment Variables (Khuyến nghị)**

Tạo file `.env` trong root project:
```env
REACT_APP_API_URL=http://localhost:8888
```

**Cách 2: Sửa trực tiếp trong file authService.js**
```javascript
const API_BASE_URL = 'http://localhost:8888'; // Thay đổi URL của bạn
```

---

## 👥 Roles trong hệ thống

Hệ thống có **3 roles chính**:

### 1. 🟢 **USER** (Người dùng thông thường)
- **Mô tả**: Khách hàng sử dụng hệ thống
- **Quyền hạn**:
  - Xem sản phẩm
  - Thêm vào giỏ hàng
  - Đặt hàng
  - Xem lịch sử đơn hàng của mình
  - Cập nhật thông tin cá nhân
- **Đăng ký**: Mặc định khi đăng ký mới
- **Endpoint kiểm tra**: `GET /API/account/user`

### 2. 🔴 **ADMIN** (Quản trị viên)
- **Mô tả**: Người quản lý toàn bộ hệ thống
- **Quyền hạn**:
  - Tất cả quyền của USER
  - Quản lý sản phẩm (CRUD)
  - Quản lý người dùng
  - Quản lý đơn hàng (tất cả)
  - Quản lý discount/voucher
  - Xem báo cáo, thống kê
- **Đăng ký**: Phải được cấp quyền thủ công
- **Endpoint kiểm tra**: `GET /API/account/admin`

### 3. 🟡 **SHIPPER** (Người giao hàng)
- **Mô tả**: Nhân viên giao hàng
- **Quyền hạn**:
  - Xem danh sách đơn hàng cần giao
  - Cập nhật trạng thái đơn hàng
  - Xác nhận giao hàng thành công
  - Xem thông tin khách hàng (địa chỉ, SĐT)
- **Đăng ký**: Phải được cấp quyền thủ công
- **Endpoint kiểm tra**: `GET /API/account/shipper`

---

## 🌐 API Endpoints

### Base URL
```
http://localhost:8888/API/account
```

### Danh sách Endpoints

| Method | Endpoint | Mô tả | Yêu cầu Auth |
|--------|----------|-------|--------------|
| POST | `/register` | Đăng ký tài khoản mới | ❌ |
| POST | `/sigin` | Đăng nhập | ❌ |
| GET | `/test` | Kiểm tra token hợp lệ | ✅ |
| GET | `/user` | Kiểm tra quyền USER | ✅ |
| GET | `/admin` | Kiểm tra quyền ADMIN | ✅ |
| GET | `/shipper` | Kiểm tra quyền SHIPPER | ✅ |

---

## 📖 Cách sử dụng

### 1. Import service

```javascript
// Import toàn bộ service
import authService from './services/authService';

// Hoặc import từng function
import { signin, register, logout, hasRole } from './services/authService';
```

### 2. Đăng ký tài khoản

```javascript
const handleRegister = async () => {
  const userData = {
    account: 'john_doe',
    password: 'password123',
    userName: 'John Doe',
    userEmail: 'john@example.com',
    roles: 'user', // Có thể bỏ qua, mặc định là 'user'
    phone: '0123456789',
    address: '123 Main St',
    country: 'Vietnam'
  };

  const result = await authService.register(userData);
  
  if (result.success) {
    console.log('Đăng ký thành công:', result.data);
    // Chuyển đến trang đăng nhập
  } else {
    console.error('Đăng ký thất bại:', result.message);
  }
};
```

### 3. Đăng nhập

```javascript
const handleLogin = async () => {
  const credentials = {
    account: 'john_doe',
    password: 'password123'
  };

  const result = await authService.signin(credentials);
  
  if (result.success) {
    console.log('Đăng nhập thành công');
    console.log('Token:', result.token);
    console.log('User info:', result.userInfo);
    
    // Token đã được tự động lưu vào localStorage
    // Chuyển đến trang chính
  } else {
    console.error('Đăng nhập thất bại:', result.message);
  }
};
```

### 4. Đăng xuất

```javascript
const handleLogout = () => {
  authService.logout();
  // Chuyển về trang đăng nhập
};
```

### 5. Kiểm tra token

```javascript
const checkAuth = async () => {
  const result = await authService.verifyToken();
  
  if (!result.success) {
    // Token không hợp lệ hoặc hết hạn
    // Chuyển về trang đăng nhập
  }
};
```

### 6. Kiểm tra role

```javascript
// Cách 1: Kiểm tra từ token (không cần gọi API)
const user = authService.getCurrentUser();
console.log('User roles:', user.roles); // ['user'] hoặc ['admin'] hoặc ['shipper']

if (authService.hasRole('admin')) {
  console.log('User là admin');
}

// Cách 2: Gọi API để kiểm tra (chắc chắn hơn)
const checkAdmin = async () => {
  const result = await authService.checkAdminRole();
  
  if (result.success) {
    console.log('User có quyền admin');
  } else {
    console.log('User không có quyền admin');
  }
};
```

---

## 💡 Ví dụ thực tế

### Ví dụ 1: Component đăng nhập (React)

```javascript
import React, { useState } from 'react';
import authService from './services/authService';
import { useNavigate } from 'react-router-dom';

const LoginPage = () => {
  const [account, setAccount] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const result = await authService.signin({ account, password });

    if (result.success) {
      // Kiểm tra role và chuyển hướng
      const user = authService.getCurrentUser();
      
      if (authService.hasRole('admin')) {
        navigate('/admin/dashboard');
      } else if (authService.hasRole('shipper')) {
        navigate('/shipper/orders');
      } else {
        navigate('/');
      }
    } else {
      setError(result.message);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Tài khoản"
        value={account}
        onChange={(e) => setAccount(e.target.value)}
      />
      <input
        type="password"
        placeholder="Mật khẩu"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <button type="submit">Đăng nhập</button>
    </form>
  );
};

export default LoginPage;
```

### Ví dụ 2: Protected Route (React Router)

```javascript
import React from 'react';
import { Navigate } from 'react-router-dom';
import authService from './services/authService';

const ProtectedRoute = ({ children, requiredRole }) => {
  const token = authService.getAuthToken();
  
  // Kiểm tra có token không
  if (!token || authService.isTokenExpired()) {
    return <Navigate to="/login" />;
  }

  // Kiểm tra role nếu cần
  if (requiredRole && !authService.hasRole(requiredRole)) {
    return <Navigate to="/unauthorized" />;
  }

  return children;
};

// Sử dụng
<Route 
  path="/admin/*" 
  element={
    <ProtectedRoute requiredRole="admin">
      <AdminDashboard />
    </ProtectedRoute>
  } 
/>
```

### Ví dụ 3: Axios Interceptor (Tự động thêm token)

```javascript
import axios from 'axios';
import authService from './services/authService';

// Request interceptor
axios.interceptors.request.use(
  (config) => {
    const token = authService.getAuthToken();
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token hết hạn hoặc không hợp lệ
      authService.logout();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);
```

### Ví dụ 4: Hiển thị UI theo role

```javascript
import React from 'react';
import authService from './services/authService';

const Dashboard = () => {
  const isAdmin = authService.hasRole('admin');
  const isShipper = authService.hasRole('shipper');
  const user = authService.getCurrentUser();

  return (
    <div>
      <h1>Dashboard</h1>
      <p>Xin chào, {user.id}</p>

      {/* Chỉ admin mới thấy */}
      {isAdmin && (
        <div>
          <h2>Quản lý Admin</h2>
          <button>Quản lý sản phẩm</button>
          <button>Quản lý người dùng</button>
        </div>
      )}

      {/* Chỉ shipper mới thấy */}
      {isShipper && (
        <div>
          <h2>Đơn hàng cần giao</h2>
          <button>Xem đơn hàng</button>
        </div>
      )}

      {/* Tất cả user đều thấy */}
      <div>
        <h2>Thông tin cá nhân</h2>
        <button>Cập nhật thông tin</button>
      </div>
    </div>
  );
};

export default Dashboard;
```

---

## 🔒 Bảo mật

### Token được lưu ở đâu?
- Token được lưu trong **localStorage** với key `authToken`
- Token có thời gian hết hạn là **1 giờ** (được set từ backend)

### Làm sao để bảo mật token?
1. **Không bao giờ** lưu token trong code
2. Luôn kiểm tra token hết hạn trước khi gọi API
3. Xóa token khi đăng xuất
4. Sử dụng HTTPS trong production
5. Không log token ra console trong production

---

## 🐛 Xử lý lỗi

### Các mã lỗi thường gặp

| Status Code | Ý nghĩa | Xử lý |
|-------------|---------|-------|
| 401 | Token không hợp lệ hoặc hết hạn | Đăng xuất và yêu cầu đăng nhập lại |
| 403 | Không có quyền truy cập | Hiển thị thông báo "Bạn không có quyền" |
| 404 | Không tìm thấy user/role | Kiểm tra dữ liệu |
| 409 | Tài khoản đã tồn tại | Yêu cầu đổi tên tài khoản |
| 500 | Lỗi server | Thử lại sau |

---

## 📝 Ghi chú quan trọng

1. **Token expiration**: Token hết hạn sau 1 giờ, cần đăng nhập lại
2. **Role mặc định**: Khi đăng ký mới, role mặc định là `user`
3. **Multiple roles**: Hiện tại mỗi user chỉ có 1 role
4. **Token format**: `Bearer <token>` trong header Authorization
5. **CORS**: Backend đã config CORS cho phép tất cả origin (`*`)

---

## 🎓 Tổng kết

### Roles và quyền hạn:

| Role | Đăng ký | Quyền hạn chính |
|------|---------|-----------------|
| **USER** | ✅ Tự động | Mua hàng, xem đơn hàng của mình |
| **ADMIN** | ❌ Cấp thủ công | Quản lý toàn bộ hệ thống |
| **SHIPPER** | ❌ Cấp thủ công | Giao hàng, cập nhật trạng thái đơn |

### Flow cơ bản:
1. User đăng ký → Nhận role `user`
2. User đăng nhập → Nhận token (JWT)
3. Token được lưu vào localStorage
4. Mọi request sau đó đều gửi kèm token
5. Backend verify token và kiểm tra role
6. Trả về dữ liệu hoặc lỗi 403 nếu không đủ quyền

---

## 📞 Hỗ trợ

Nếu có vấn đề, kiểm tra:
1. Backend có đang chạy không? (`http://localhost:8888`)
2. Token có hết hạn không? (`authService.isTokenExpired()`)
3. Role có đúng không? (`authService.getCurrentUser()`)
4. Network tab trong DevTools để xem request/response

---

**Chúc bạn code vui vẻ! 🚀**
