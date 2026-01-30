import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { User, LoginRequest, LoginResponse, Bookshelf, Book, Log, CreateUserRequest, CreateBookshelfRequest, CreateBookRequest, ApiResponse, PaginatedResponse } from '../types';

class ApiService {
  private axios: AxiosInstance;

  constructor() {
    this.axios = axios.create({
      baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // 请求拦截器，添加token
    this.axios.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // 响应拦截器，处理错误
  this.axios.interceptors.response.use(
    (response) => {
      return response;
    },
    (error) => {
      // 处理401错误，清除token并跳转到登录页
      if (error.response && error.response.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
      
      // 统一处理错误信息
      let errorMessage = '操作失败，请稍后重试';
      if (error.response) {
        // 服务器返回错误
        if (error.response.data && error.response.data.message) {
          errorMessage = error.response.data.message;
        } else if (error.response.data && error.response.data.error) {
          errorMessage = error.response.data.error;
        } else {
          switch (error.response.status) {
            case 400:
              errorMessage = '请求参数错误';
              break;
            case 403:
              errorMessage = '权限不足';
              break;
            case 404:
              errorMessage = '请求资源不存在';
              break;
            case 500:
              errorMessage = '服务器内部错误';
              break;
            default:
              errorMessage = `请求失败 (${error.response.status})`;
          }
        }
      } else if (error.request) {
        // 请求已发送但没有收到响应
        errorMessage = '网络错误，请检查网络连接';
      } else {
        // 请求配置错误
        errorMessage = error.message;
      }
      
      // 将错误信息添加到error对象中，以便在调用处使用
      error.friendlyMessage = errorMessage;
      return Promise.reject(error);
    }
  );
  }

  // 认证相关
  async login(data: LoginRequest): Promise<LoginResponse> {
    const response = await this.axios.post<LoginResponse>('/auth/login', data);
    return response.data;
  }

  async getCurrentUser(): Promise<User> {
    const response = await this.axios.get<User>('/auth/me');
    return response.data;
  }

  // 用户管理
  async getUsers(): Promise<User[]> {
    const response = await this.axios.get<User[]>('/users');
    return response.data;
  }

  async getUserById(id: string): Promise<User> {
    const response = await this.axios.get<User>(`/users/${id}`);
    return response.data;
  }

  async createUser(data: CreateUserRequest): Promise<User> {
    const response = await this.axios.post<User>('/users', data);
    return response.data;
  }

  async updateUser(id: string, data: Partial<CreateUserRequest>): Promise<User> {
    const response = await this.axios.put<User>(`/users/${id}`, data);
    return response.data;
  }

  async deleteUser(id: string): Promise<ApiResponse<void>> {
    const response = await this.axios.delete<ApiResponse<void>>(`/users/${id}`);
    return response.data;
  }

  // 书架管理
  async getBookshelves(): Promise<Bookshelf[]> {
    const response = await this.axios.get<Bookshelf[]>('/bookshelves');
    return response.data;
  }

  async getBookshelfById(id: string): Promise<Bookshelf> {
    const response = await this.axios.get<Bookshelf>(`/bookshelves/${id}`);
    return response.data;
  }

  async createBookshelf(data: CreateBookshelfRequest): Promise<Bookshelf> {
    const response = await this.axios.post<Bookshelf>('/bookshelves', data);
    return response.data;
  }

  async updateBookshelf(id: string, data: Partial<CreateBookshelfRequest>): Promise<Bookshelf> {
    const response = await this.axios.put<Bookshelf>(`/bookshelves/${id}`, data);
    return response.data;
  }

  async deleteBookshelf(id: string): Promise<ApiResponse<void>> {
    const response = await this.axios.delete<ApiResponse<void>>(`/bookshelves/${id}`);
    return response.data;
  }

  // 图书管理
  async getBooks(): Promise<Book[]> {
    const response = await this.axios.get<Book[]>('/books');
    return response.data;
  }

  async getBookById(id: string): Promise<Book> {
    const response = await this.axios.get<Book>(`/books/${id}`);
    return response.data;
  }

  async createBook(data: CreateBookRequest): Promise<Book> {
    const formData = new FormData();
    formData.append('title', data.title);
    formData.append('author', data.author);
    formData.append('isbn', data.isbn);
    formData.append('publisher', data.publisher);
    formData.append('publishDate', data.publishDate);
    formData.append('description', data.description);
    formData.append('bookshelf', data.bookshelf);
    if (data.coverImage) {
      formData.append('coverImage', data.coverImage);
    }

    const response = await this.axios.post<Book>('/books', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }

  async updateBook(id: string, data: Partial<CreateBookRequest>): Promise<Book> {
    const formData = new FormData();
    if (data.title) formData.append('title', data.title);
    if (data.author) formData.append('author', data.author);
    if (data.isbn) formData.append('isbn', data.isbn);
    if (data.publisher) formData.append('publisher', data.publisher);
    if (data.publishDate) formData.append('publishDate', data.publishDate);
    if (data.description) formData.append('description', data.description);
    if (data.bookshelf) formData.append('bookshelf', data.bookshelf);
    if (data.coverImage) {
      formData.append('coverImage', data.coverImage);
    }

    const response = await this.axios.put<Book>(`/books/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }

  async deleteBook(id: string): Promise<ApiResponse<void>> {
    const response = await this.axios.delete<ApiResponse<void>>(`/books/${id}`);
    return response.data;
  }

  // 操作日志
  async getLogs(params?: {
    page?: number;
    limit?: number;
    userId?: string;
    action?: string;
    resource?: string;
  }): Promise<PaginatedResponse<Log>> {
    const response = await this.axios.get<PaginatedResponse<Log>>('/logs', { params });
    return response.data;
  }

  async getLogById(id: string): Promise<Log> {
    const response = await this.axios.get<Log>(`/logs/${id}`);
    return response.data;
  }
}

export default new ApiService();