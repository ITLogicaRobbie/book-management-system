'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '../../../contexts/UserContext';
import Nav from '../../../components/Nav';
import ErrorAlert from '../../../components/ErrorAlert';
import SuccessAlert from '../../../components/SuccessAlert';
import api from '../../../services/api';
import { Bookshelf, CreateBookshelfRequest } from '../../../types';

export default function BookshelvesPage() {
  const { user, isAuthenticated, isLoading } = useUser();
  const [bookshelves, setBookshelves] = useState<Bookshelf[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [currentEditBookshelf, setCurrentEditBookshelf] = useState<Bookshelf | null>(null);
  const [formData, setFormData] = useState<CreateBookshelfRequest>({
    name: '',
    description: ''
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

  // 获取书架列表
  useEffect(() => {
    const fetchBookshelves = async () => {
      setLoading(true);
      try {
        const data = await api.getBookshelves();
        setBookshelves(data);
      } catch (err: any) {
        setError(err.friendlyMessage || '获取书架列表失败');
      } finally {
        setLoading(false);
      }
    };

    fetchBookshelves();
  }, []);

  // 处理表单输入变化
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // 处理创建书架
  const handleCreateBookshelf = async () => {
    setError('');
    setSuccess('');
    try {
      await api.createBookshelf(formData);
      // 重新获取书架列表
      const data = await api.getBookshelves();
      setBookshelves(data);
      setShowCreateModal(false);
      // 重置表单
      setFormData({ name: '', description: '' });
      setSuccess('书架创建成功');
    } catch (err: any) {
      setError(err.friendlyMessage || '创建书架失败');
    }
  };

  // 处理编辑书架
  const handleEditBookshelf = async () => {
    if (!currentEditBookshelf) return;
    
    setError('');
    setSuccess('');
    try {
      await api.updateBookshelf(currentEditBookshelf._id, formData);
      // 重新获取书架列表
      const data = await api.getBookshelves();
      setBookshelves(data);
      setShowEditModal(false);
      setCurrentEditBookshelf(null);
      // 重置表单
      setFormData({ name: '', description: '' });
      setSuccess('书架更新成功');
    } catch (err: any) {
      setError(err.friendlyMessage || '更新书架失败');
    }
  };

  // 处理删除书架
  const handleDeleteBookshelf = async (id: string, name: string) => {
    if (!confirm(`确定要删除书架 ${name} 吗？`)) return;

    setError('');
    setSuccess('');
    try {
      await api.deleteBookshelf(id);
      // 重新获取书架列表
      const data = await api.getBookshelves();
      setBookshelves(data);
      setSuccess('书架删除成功');
    } catch (err: any) {
      setError(err.friendlyMessage || '删除书架失败');
    }
  };

  // 打开编辑模态框
  const openEditModal = (bookshelf: Bookshelf) => {
    setCurrentEditBookshelf(bookshelf);
    setFormData({ name: bookshelf.name, description: bookshelf.description });
    setShowEditModal(true);
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <Nav />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">书架管理</h1>
          {user?.role === 'admin' && (
            <button
              onClick={() => setShowCreateModal(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              创建书架
            </button>
          )}
        </div>

        <ErrorAlert error={error} onClose={() => setError('')} />
        <SuccessAlert message={success} onClose={() => setSuccess('')} />

        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    书架名称
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    描述
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    创建时间
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    操作
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {loading ? (
                  <tr key="loading">
                    <td colSpan={4} className="px-6 py-4 text-center">
                      加载中...
                    </td>
                  </tr>
                ) : bookshelves.length === 0 ? (
                  <tr key="empty">
                    <td colSpan={4} className="px-6 py-4 text-center">
                      暂无书架
                    </td>
                  </tr>
                ) : (
                  bookshelves.map((bookshelf) => (
                    <tr key={bookshelf._id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{bookshelf.name}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900">{bookshelf.description || '-'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">{new Date(bookshelf.createdAt).toLocaleString()}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        {user?.role === 'admin' ? (
                          <>
                            <button
                              onClick={() => openEditModal(bookshelf)}
                              className="text-blue-600 hover:text-blue-900 mr-3"
                            >
                              编辑
                            </button>
                            <button
                              onClick={() => handleDeleteBookshelf(bookshelf._id, bookshelf.name)}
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

        {/* 创建书架模态框 */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">创建书架</h2>
              <form>
                <div className="mb-4">
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                    书架名称
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="mb-6">
                  <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                    描述
                  </label>
                  <textarea
                    id="description"
                    name="description"
                    rows={3}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={formData.description}
                    onChange={handleInputChange}
                  ></textarea>
                </div>
                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowCreateModal(false);
                      setFormData({ name: '', description: '' });
                    }}
                    className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-medium py-2 px-4 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
                  >
                    取消
                  </button>
                  <button
                    type="button"
                    onClick={handleCreateBookshelf}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                  >
                    创建
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* 编辑书架模态框 */}
        {showEditModal && currentEditBookshelf && (
          <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">编辑书架</h2>
              <form>
                <div className="mb-4">
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                    书架名称
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="mb-6">
                  <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                    描述
                  </label>
                  <textarea
                    id="description"
                    name="description"
                    rows={3}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={formData.description}
                    onChange={handleInputChange}
                  ></textarea>
                </div>
                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowEditModal(false);
                      setCurrentEditBookshelf(null);
                      setFormData({ name: '', description: '' });
                    }}
                    className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-medium py-2 px-4 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
                  >
                    取消
                  </button>
                  <button
                    type="button"
                    onClick={handleEditBookshelf}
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