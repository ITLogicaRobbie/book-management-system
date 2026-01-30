'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '../../../contexts/UserContext';
import Nav from '../../../components/Nav';
import ErrorAlert from '../../../components/ErrorAlert';
import SuccessAlert from '../../../components/SuccessAlert';
import api from '../../../services/api';
import { User, CreateUserRequest } from '../../../types';

export default function UsersPage() {
  const { user: currentUser, isAuthenticated, isLoading } = useUser();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [currentEditUser, setCurrentEditUser] = useState<User | null>(null);
  const [formData, setFormData] = useState<CreateUserRequest>({
    username: '',
    password: '',
    role: 'user'
  });
  const router = useRouter();

  // 如果未登录，跳转到登录页
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      setTimeout(() => {
        router.push('/login');
      }, 0);
    }
  }, [isAuthenticated, isLoading, router]);

  // 如果不是管理员，跳转到首页
  useEffect(() => {
    if (!isLoading && isAuthenticated && currentUser?.role !== 'admin') {
      setTimeout(() => {
        router.push('/');
      }, 0);
    }
  }, [currentUser, isAuthenticated, isLoading, router]);

  // 如果正在加载用户信息，显示加载中
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-xl font-medium text-gray-600">加载中...</div>
      </div>
    );
  }

  // 如果未登录，显示空白（导航将在 useEffect 中处理）
  if (!isAuthenticated) {
    return null;
  }

  // 如果不是管理员，显示空白（导航将在 useEffect 中处理）
  if (currentUser?.role !== 'admin') {
    return null;
  }

  // 获取用户列表
  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      try {
        const data = await api.getUsers();
        setUsers(data);
      } catch (err: any) {
        setError(err.friendlyMessage || '获取用户列表失败');
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  // 处理表单输入变化
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // 处理创建用户
  const handleCreateUser = async () => {
    setError('');
    setSuccess('');
    try {
      await api.createUser(formData);
      // 重新获取用户列表
      const data = await api.getUsers();
      setUsers(data);
      setShowCreateModal(false);
      // 重置表单
      setFormData({ username: '', password: '', role: 'user' });
      setSuccess('用户创建成功');
    } catch (err: any) {
      setError(err.friendlyMessage || '创建用户失败');
    }
  };

  // 处理编辑用户
  const handleEditUser = async () => {
    if (!currentEditUser) return;
    
    setError('');
    setSuccess('');
    try {
      await api.updateUser(currentEditUser.id, formData);
      // 重新获取用户列表
      const data = await api.getUsers();
      setUsers(data);
      setShowEditModal(false);
      setCurrentEditUser(null);
      // 重置表单
      setFormData({ username: '', password: '', role: 'user' });
      setSuccess('用户更新成功');
    } catch (err: any) {
      setError(err.friendlyMessage || '更新用户失败');
    }
  };

  // 处理删除用户
  const handleDeleteUser = async (id: string, username: string) => {
    if (username === 'admin') {
      setError('无法删除管理员用户');
      return;
    }

    if (!confirm(`确定要删除用户 ${username} 吗？`)) return;

    setError('');
    setSuccess('');
    try {
      await api.deleteUser(id);
      // 重新获取用户列表
      const data = await api.getUsers();
      setUsers(data);
      setSuccess('用户删除成功');
    } catch (err: any) {
      setError(err.friendlyMessage || '删除用户失败');
    }
  };

  // 打开编辑模态框
  const openEditModal = (user: User) => {
    setCurrentEditUser(user);
    setFormData({ username: user.username, password: '', role: user.role });
    setShowEditModal(true);
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <Nav />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">用户管理</h1>
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            创建用户
          </button>
        </div>

        <ErrorAlert error={error} onClose={() => setError('')} />
        <SuccessAlert message={success} onClose={() => setSuccess('')} />

        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    用户名
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    角色
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    操作
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {loading ? (
                  <tr key="loading">
                    <td colSpan={3} className="px-6 py-4 text-center">
                      加载中...
                    </td>
                  </tr>
                ) : users.length === 0 ? (
                  <tr key="empty">
                    <td colSpan={3} className="px-6 py-4 text-center">
                      暂无用户
                    </td>
                  </tr>
                ) : (
                  users.map((user) => (
                    <tr key={user.id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{user.username}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${user.role === 'admin' ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>
                          {user.role === 'admin' ? '管理员' : '普通用户'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        {user.username !== 'admin' ? (
                          <>
                            <button
                              onClick={() => openEditModal(user)}
                              className="text-blue-600 hover:text-blue-900 mr-3"
                            >
                              编辑
                            </button>
                            <button
                              onClick={() => handleDeleteUser(user.id, user.username)}
                              className="text-red-600 hover:text-red-900"
                            >
                              删除
                            </button>
                          </>
                        ) : (
                          <span className="text-gray-400">只读</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* 创建用户模态框 */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">创建用户</h2>
              <form>
                <div className="mb-4">
                  <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-1">
                    用户名
                  </label>
                  <input
                    type="text"
                    id="username"
                    name="username"
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={formData.username}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="mb-4">
                  <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                    密码
                  </label>
                  <input
                    type="password"
                    id="password"
                    name="password"
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={formData.password}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="mb-6">
                  <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-1">
                    角色
                  </label>
                  <select
                    id="role"
                    name="role"
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={formData.role}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="user">普通用户</option>
                    <option value="admin">管理员</option>
                  </select>
                </div>
                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowCreateModal(false);
                      setFormData({ username: '', password: '', role: 'user' });
                    }}
                    className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-medium py-2 px-4 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
                  >
                    取消
                  </button>
                  <button
                    type="button"
                    onClick={handleCreateUser}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                  >
                    创建
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* 编辑用户模态框 */}
        {showEditModal && currentEditUser && (
          <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">编辑用户</h2>
              <form>
                <div className="mb-4">
                  <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-1">
                    用户名
                  </label>
                  <input
                    type="text"
                    id="username"
                    name="username"
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={formData.username}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="mb-4">
                  <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                    密码（留空表示不修改）
                  </label>
                  <input
                    type="password"
                    id="password"
                    name="password"
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={formData.password}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="mb-6">
                  <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-1">
                    角色
                  </label>
                  <select
                    id="role"
                    name="role"
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={formData.role}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="user">普通用户</option>
                    <option value="admin">管理员</option>
                  </select>
                </div>
                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowEditModal(false);
                      setCurrentEditUser(null);
                      setFormData({ username: '', password: '', role: 'user' });
                    }}
                    className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-medium py-2 px-4 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
                  >
                    取消
                  </button>
                  <button
                    type="button"
                    onClick={handleEditUser}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                  >
                    保存
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}