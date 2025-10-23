/**
 * User Service cho Frontend
 * Base URL: http://localhost:8888/API/user
 * 
 * Các chức năng:
 * - Lấy danh sách tất cả users
 * - Lấy thông tin user theo ID
 * - Tìm user theo tên
 * - Tạo user mới
 * - Cập nhật thông tin user
 * - Xóa user
 */

import axios, { AxiosError } from 'axios';

// Type definitions
export interface RoleInfo {
  roleName: string;
  roleCode: number;
}

export interface UserInfo {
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

export interface CreateUserPayload {
  userName: string;
  userEmail: string;
  userBirthDay?: string;
  userAddress?: string;
  IMG?: string;
}

export interface UpdateUserPayload {
  userName?: string;
  userEmail?: string;
  userBirthDay?: string;
  userAddress?: string;
  IMG?: string;
}

interface UserResponse {
  success: boolean;
  message: string;
  data?: UserInfo | UserInfo[];
  error?: Record<string, unknown>;
}

interface ListUsersResponse {
  success: boolean;
  message: string;
  users?: UserInfo[];
  error?: Record<string, unknown>;
}

// Base URL của API - Thay đổi theo môi trường của bạn
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8888';
const USER_ENDPOINT = `${API_BASE_URL}/API/user`;

/**
 * Lấy danh sách tất cả users
 * @returns {Promise<ListUsersResponse>} Danh sách users kèm role info
 */
const listUsers = async (): Promise<ListUsersResponse> => {
  try {
    const response = await axios.get(`${USER_ENDPOINT}/list`);
    return {
      success: true,
      message: 'Lấy danh sách users thành công',
      users: response.data.users || [],
    };
  } catch (error) {
    const axiosError = error as AxiosError<Record<string, unknown>>;
    return {
      success: false,
      message: (axiosError.response?.data as Record<string, unknown>)?.message as string || 'Lấy danh sách users thất bại',
      error: axiosError.response?.data,
    };
  }
};

/**
 * Lấy thông tin user theo ID
 * @param {string} userId - ID của user
 * @returns {Promise<UserResponse>} Thông tin user
 */
const getUserById = async (userId: string): Promise<UserResponse> => {
  try {
    const response = await axios.get(`${USER_ENDPOINT}/findByID/${userId}`);
    return {
      success: true,
      message: 'Lấy thông tin user thành công',
      data: response.data.user,
    };
  } catch (error) {
    const axiosError = error as AxiosError<Record<string, unknown>>;
    return {
      success: false,
      message: (axiosError.response?.data as Record<string, unknown>)?.message as string || 'Lấy thông tin user thất bại',
      error: axiosError.response?.data,
    };
  }
};

/**
 * Tìm users theo tên (regex search)
 * @param {string} name - Tên hoặc một phần tên user
 * @returns {Promise<ListUsersResponse>} Danh sách users tìm được
 */
const searchUserByName = async (name: string): Promise<ListUsersResponse> => {
  try {
    const response = await axios.get(`${USER_ENDPOINT}/findByName/${encodeURIComponent(name)}`);
    return {
      success: true,
      message: `Tìm users với tên "${name}" thành công`,
      users: response.data.users || [],
    };
  } catch (error) {
    const axiosError = error as AxiosError<Record<string, unknown>>;
    return {
      success: false,
      message: (axiosError.response?.data as Record<string, unknown>)?.message as string || 'Tìm user thất bại',
      error: axiosError.response?.data,
    };
  }
};

/**
 * Tạo user mới
 * @param {Object} userData - Thông tin user
 * @param {string} userData.userName - Tên user (bắt buộc)
 * @param {string} userData.userEmail - Email user (bắt buộc)
 * @param {string} [userData.userBirthDay] - Ngày sinh
 * @param {string} [userData.userAddress] - Địa chỉ
 * @param {File} [imageFile] - File ảnh đại diện (upload qua Cloudinary)
 * @returns {Promise<UserResponse>} User vừa tạo
 */
const createUser = async (userData: CreateUserPayload, imageFile?: File): Promise<UserResponse> => {
  try {
    const formData = new FormData();
    formData.append('userName', userData.userName);
    formData.append('userEmail', userData.userEmail);
    
    if (userData.userBirthDay) {
      formData.append('userBirthDay', userData.userBirthDay);
    }
    if (userData.userAddress) {
      formData.append('userAddress', userData.userAddress);
    }
    if (imageFile) {
      formData.append('IMG', imageFile);
    }

    const response = await axios.post(`${USER_ENDPOINT}/create`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return {
      success: true,
      message: 'Tạo user thành công',
      data: response.data.user,
    };
  } catch (error) {
    const axiosError = error as AxiosError<Record<string, unknown>>;
    return {
      success: false,
      message: (axiosError.response?.data as Record<string, unknown>)?.message as string || 'Tạo user thất bại',
      error: axiosError.response?.data,
    };
  }
};

/**
 * Cập nhật thông tin user
 * @param {string} userId - ID của user cần cập nhật
 * @param {Object} updates - Thông tin cần cập nhật
 * @param {string} [updates.userName] - Tên user
 * @param {string} [updates.userEmail] - Email user
 * @param {string} [updates.userBirthDay] - Ngày sinh
 * @param {string} [updates.userAddress] - Địa chỉ
 * @param {File} [imageFile] - File ảnh đại diện mới
 * @returns {Promise<UserResponse>} User sau khi cập nhật
 */
const updateUser = async (userId: string, updates: UpdateUserPayload, imageFile?: File): Promise<UserResponse> => {
  try {
    const formData = new FormData();
    
    if (updates.userName) {
      formData.append('userName', updates.userName);
    }
    if (updates.userEmail) {
      formData.append('userEmail', updates.userEmail);
    }
    if (updates.userBirthDay) {
      formData.append('userBirthDay', updates.userBirthDay);
    }
    if (updates.userAddress) {
      formData.append('userAddress', updates.userAddress);
    }
    if (imageFile) {
      formData.append('IMG', imageFile);
    }

    const response = await axios.put(`${USER_ENDPOINT}/updateByID/${userId}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return {
      success: true,
      message: 'Cập nhật user thành công',
      data: response.data.user,
    };
  } catch (error) {
    const axiosError = error as AxiosError<Record<string, unknown>>;
    return {
      success: false,
      message: (axiosError.response?.data as Record<string, unknown>)?.message as string || 'Cập nhật user thất bại',
      error: axiosError.response?.data,
    };
  }
};

/**
 * Xóa user theo ID
 * @param {string} userId - ID của user cần xóa
 * @returns {Promise<UserResponse>} Kết quả xóa
 */
const deleteUser = async (userId: string): Promise<UserResponse> => {
  try {
    const response = await axios.delete(`${USER_ENDPOINT}/delete/${userId}`);
    return {
      success: true,
      message: response.data.message || 'Xóa user thành công',
      data: undefined,
    };
  } catch (error) {
    const axiosError = error as AxiosError<Record<string, unknown>>;
    return {
      success: false,
      message: (axiosError.response?.data as Record<string, unknown>)?.message as string || 'Xóa user thất bại',
      error: axiosError.response?.data,
    };
  }
};

/**
 * Lọc users theo role
 * @param {string} roleName - Tên role (user/admin/shipper)
 * @param {UserInfo[]} users - Danh sách users
 * @returns {UserInfo[]} Users có role tương ứng
 */
const filterUsersByRole = (roleName: string, users: UserInfo[]): UserInfo[] => {
  return users.filter((user) => {
    if (!user.roles || user.roles.length === 0) return false;
    return user.roles.some((role) => role.roleName === roleName);
  });
};

/**
 * Lọc users theo role code
 * @param {number} roleCode - Code role (1/2/3)
 * @param {UserInfo[]} users - Danh sách users
 * @returns {UserInfo[]} Users có role code tương ứng
 */
const filterUsersByRoleCode = (roleCode: number, users: UserInfo[]): UserInfo[] => {
  return users.filter((user) => {
    if (!user.roles || user.roles.length === 0) return false;
    return user.roles.some((role) => role.roleCode === roleCode);
  });
};

/**
 * Lấy role chính của user
 * @param {UserInfo} user - User info
 * @returns {string|null} Tên role hoặc null
 */
const getUserPrimaryRole = (user: UserInfo): string | null => {
  if (!user.roles || user.roles.length === 0) return null;
  return user.roles[0].roleName;
};

/**
 * Kiểm tra user có role cụ thể không
 * @param {UserInfo} user - User info
 * @param {string} roleName - Tên role
 * @returns {boolean} true nếu user có role đó
 */
const userHasRole = (user: UserInfo, roleName: string): boolean => {
  if (!user.roles || user.roles.length === 0) return false;
  return user.roles.some((role) => role.roleName === roleName);
};

/**
 * Sắp xếp users theo tên
 * @param {UserInfo[]} users - Danh sách users
 * @param {boolean} [ascending=true] - Sắp xếp tăng dần hay giảm dần
 * @returns {UserInfo[]} Users sau khi sắp xếp
 */
const sortUsersByName = (users: UserInfo[], ascending: boolean = true): UserInfo[] => {
  return [...users].sort((a, b) => {
    const comparison = a.userName.localeCompare(b.userName);
    return ascending ? comparison : -comparison;
  });
};

/**
 * Sắp xếp users theo email
 * @param {UserInfo[]} users - Danh sách users
 * @param {boolean} [ascending=true] - Sắp xếp tăng dần hay giảm dần
 * @returns {UserInfo[]} Users sau khi sắp xếp
 */
const sortUsersByEmail = (users: UserInfo[], ascending: boolean = true): UserInfo[] => {
  return [...users].sort((a, b) => {
    const comparison = (a.userEmail || '').localeCompare(b.userEmail || '');
    return ascending ? comparison : -comparison;
  });
};

/**
 * Phân trang users
 * @param {UserInfo[]} users - Danh sách users
 * @param {number} page - Số trang (bắt đầu từ 1)
 * @param {number} pageSize - Số users trên mỗi trang
 * @returns {Object} Object chứa users của trang và thông tin phân trang
 */
const paginateUsers = (users: UserInfo[], page: number = 1, pageSize: number = 10) => {
  const totalUsers = users.length;
  const totalPages = Math.ceil(totalUsers / pageSize);
  const startIndex = (page - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const paginatedUsers = users.slice(startIndex, endIndex);

  return {
    data: paginatedUsers,
    pagination: {
      currentPage: page,
      pageSize,
      totalUsers,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
    },
  };
};

/**
 * Tìm user theo email
 * @param {string} email - Email cần tìm
 * @param {UserInfo[]} users - Danh sách users
 * @returns {UserInfo|null} User tìm được hoặc null
 */
const findUserByEmail = (email: string, users: UserInfo[]): UserInfo | null => {
  return users.find((user) => user.userEmail === email) || null;
};

/**
 * Kiểm tra email đã tồn tại chưa
 * @param {string} email - Email cần kiểm tra
 * @param {UserInfo[]} users - Danh sách users
 * @returns {boolean} true nếu email đã tồn tại
 */
const isEmailExists = (email: string, users: UserInfo[]): boolean => {
  return users.some((user) => user.userEmail === email);
};

// Export tất cả functions
const userService = {
  // CRUD operations
  listUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  searchUserByName,

  // Filtering
  filterUsersByRole,
  filterUsersByRoleCode,
  findUserByEmail,
  isEmailExists,

  // Role utilities
  getUserPrimaryRole,
  userHasRole,

  // Sorting
  sortUsersByName,
  sortUsersByEmail,

  // Pagination
  paginateUsers,
};

export default userService;

// Export individual functions nếu cần
export {
  listUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  searchUserByName,
  filterUsersByRole,
  filterUsersByRoleCode,
  findUserByEmail,
  isEmailExists,
  getUserPrimaryRole,
  userHasRole,
  sortUsersByName,
  sortUsersByEmail,
  paginateUsers,
};
