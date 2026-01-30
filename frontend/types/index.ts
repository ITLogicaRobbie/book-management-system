// 用户类型
export interface User {
  id: string;
  username: string;
  role: 'admin' | 'user';
}

// 书架类型
export interface Bookshelf {
  _id: string;
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

// 图书类型
export interface Book {
  _id: string;
  title: string;
  author: string;
  isbn: string;
  publisher: string;
  publishDate: string;
  description: string;
  coverImage: string;
  bookshelf: Bookshelf | string;
  createdAt: string;
  updatedAt: string;
}

// 操作日志类型
export interface Log {
  id: string;
  userId: string;
  username: string;
  action: string;
  resource: string;
  resourceId: string;
  ipAddress: string;
  userAgent: string;
  createdAt: string;
}

// 登录请求类型
export interface LoginRequest {
  username: string;
  password: string;
}

// 登录响应类型
export interface LoginResponse {
  token: string;
  user: User;
}

// 创建用户请求类型
export interface CreateUserRequest {
  username: string;
  password: string;
  role: 'admin' | 'user';
}

// 创建书架请求类型
export interface CreateBookshelfRequest {
  name: string;
  description: string;
}

// 创建图书请求类型
export interface CreateBookRequest {
  title: string;
  author: string;
  isbn: string;
  publisher: string;
  publishDate: string;
  description: string;
  bookshelf: string;
  coverImage?: File;
}

// API响应类型
export interface ApiResponse<T> {
  message?: string;
  data?: T;
  error?: string;
}

// 分页响应类型
export interface PaginatedResponse<T> {
  logs: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}