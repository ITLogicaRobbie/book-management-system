'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '../../../contexts/UserContext';
import Nav from '../../../components/Nav';
import ErrorAlert from '../../../components/ErrorAlert';
import SuccessAlert from '../../../components/SuccessAlert';
import api from '../../../services/api';
import { Book, CreateBookRequest, Bookshelf } from '../../../types';

export default function BooksPage() {
  const { user, isAuthenticated, isLoading } = useUser();
  const [books, setBooks] = useState<Book[]>([]);
  const [bookshelves, setBookshelves] = useState<Bookshelf[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [currentEditBook, setCurrentEditBook] = useState<Book | null>(null);
  const [formData, setFormData] = useState<CreateBookRequest>({
    title: '',
    author: '',
    isbn: '',
    publisher: '',
    publishDate: '',
    description: '',
    bookshelf: '',
    coverImage: undefined
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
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

  // 获取图书列表
  useEffect(() => {
    const fetchBooks = async () => {
      setLoading(true);
      try {
        const data = await api.getBooks();
        setBooks(data);
      } catch (err: any) {
        setError(err.friendlyMessage || '获取图书列表失败');
      } finally {
        setLoading(false);
      }
    };

    fetchBooks();
  }, []);

  // 获取书架列表，用于图书创建和编辑时选择
  useEffect(() => {
    const fetchBookshelves = async () => {
      try {
        const data = await api.getBookshelves();
        setBookshelves(data);
      } catch (err: any) {
        console.error('获取书架列表失败:', err);
        setError(err.friendlyMessage || '获取书架列表失败');
      }
    };

    fetchBookshelves();
  }, []);

  // 处理表单输入变化
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // 处理文件上传
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
      setFormData(prev => ({ ...prev, coverImage: e.target.files[0] }));
    }
  };

  // 处理创建图书
  const handleCreateBook = async () => {
    setError('');
    setSuccess('');
    try {
      await api.createBook(formData);
      // 重新获取图书列表
      const data = await api.getBooks();
      setBooks(data);
      setShowCreateModal(false);
      // 重置表单
      setFormData({
        title: '',
        author: '',
        isbn: '',
        publisher: '',
        publishDate: '',
        description: '',
        bookshelf: '',
        coverImage: undefined
      });
      setSelectedFile(null);
      setSuccess('图书创建成功');
    } catch (err: any) {
      setError(err.friendlyMessage || '创建图书失败');
    }
  };

  // 处理编辑图书
  const handleEditBook = async () => {
    if (!currentEditBook) return;
    
    setError('');
    setSuccess('');
    try {
      await api.updateBook(currentEditBook._id, formData);
      // 重新获取图书列表
      const data = await api.getBooks();
      setBooks(data);
      setShowEditModal(false);
      setCurrentEditBook(null);
      // 重置表单
      setFormData({
        title: '',
        author: '',
        isbn: '',
        publisher: '',
        publishDate: '',
        description: '',
        bookshelf: '',
        coverImage: undefined
      });
      setSelectedFile(null);
      setSuccess('图书更新成功');
    } catch (err: any) {
      setError(err.friendlyMessage || '更新图书失败');
    }
  };

  // 处理删除图书
  const handleDeleteBook = async (id: string, title: string) => {
    if (!confirm(`确定要删除图书 ${title} 吗？`)) return;

    setError('');
    setSuccess('');
    try {
      await api.deleteBook(id);
      // 重新获取图书列表
      const data = await api.getBooks();
      setBooks(data);
      setSuccess('图书删除成功');
    } catch (err: any) {
      setError(err.friendlyMessage || '删除图书失败');
    }
  };

  // 打开编辑模态框
  const openEditModal = (book: Book) => {
    setCurrentEditBook(book);
    setFormData({
      title: book.title,
      author: book.author,
      isbn: book.isbn,
      publisher: book.publisher,
      publishDate: book.publishDate ? new Date(book.publishDate).toISOString().split('T')[0] : '',
      description: book.description,
      bookshelf: typeof book.bookshelf === 'string' ? book.bookshelf : book.bookshelf._id,
      coverImage: undefined
    });
    setSelectedFile(null);
    setShowEditModal(true);
  };

  // 获取书架名称
  const getBookshelfName = (bookshelfId: string) => {
    const bookshelf = bookshelves.find(bs => bs._id === bookshelfId);
    return bookshelf ? bookshelf.name : '-';
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <Nav />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">图书管理</h1>
          {user?.role === 'admin' && (
            <button
              onClick={() => setShowCreateModal(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              创建图书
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
                    封面
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    书名
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    作者
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    ISBN
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    书架
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    操作
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-4 text-center">
                      加载中...
                    </td>
                  </tr>
                ) : books.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-4 text-center">
                      暂无图书
                    </td>
                  </tr>
                ) : (
                  books.map((book) => (
                    <tr key={book._id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {book.coverImage ? (
                          <img
                            src={`http://localhost:5000/uploads/${book.coverImage}`}
                            alt={book.title}
                            className="w-12 h-16 object-cover rounded"
                          />
                        ) : (
                          <div className="w-12 h-16 bg-gray-200 rounded flex items-center justify-center">
                            <span className="text-gray-500 text-sm">无封面</span>
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{book.title}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{book.author}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{book.isbn || '-'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {typeof book.bookshelf === 'string' 
                            ? getBookshelfName(book.bookshelf) 
                            : book.bookshelf?.name || '-'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        {user?.role === 'admin' ? (
                          <>
                            <button
                              onClick={() => openEditModal(book)}
                              className="text-blue-600 hover:text-blue-900 mr-3"
                            >
                              编辑
                            </button>
                            <button
                              onClick={() => handleDeleteBook(book._id, book.title)}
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

        {/* 创建图书模态框 */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full p-6 overflow-y-auto max-h-[80vh]">
              <h2 className="text-xl font-bold text-gray-900 mb-4">创建图书</h2>
              <form>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
                      书名
                    </label>
                    <input
                      type="text"
                      id="title"
                      name="title"
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={formData.title}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="author" className="block text-sm font-medium text-gray-700 mb-1">
                      作者
                    </label>
                    <input
                      type="text"
                      id="author"
                      name="author"
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={formData.author}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label htmlFor="isbn" className="block text-sm font-medium text-gray-700 mb-1">
                      ISBN
                    </label>
                    <input
                      type="text"
                      id="isbn"
                      name="isbn"
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={formData.isbn}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div>
                    <label htmlFor="publisher" className="block text-sm font-medium text-gray-700 mb-1">
                      出版社
                    </label>
                    <input
                      type="text"
                      id="publisher"
                      name="publisher"
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={formData.publisher}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label htmlFor="publishDate" className="block text-sm font-medium text-gray-700 mb-1">
                      出版日期
                    </label>
                    <input
                      type="date"
                      id="publishDate"
                      name="publishDate"
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={formData.publishDate}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div>
                    <label htmlFor="bookshelf" className="block text-sm font-medium text-gray-700 mb-1">
                      所属书架
                    </label>
                    <select
                      id="bookshelf"
                      name="bookshelf"
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={formData.bookshelf}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="">请选择书架</option>
                      {bookshelves.map((bookshelf) => (
                        <option key={bookshelf._id} value={bookshelf._id}>
                          {bookshelf.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="mb-4">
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

                <div className="mb-6">
                  <label htmlFor="coverImage" className="block text-sm font-medium text-gray-700 mb-1">
                    封面图片
                  </label>
                  <input
                    type="file"
                    id="coverImage"
                    name="coverImage"
                    accept="image/*"
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    onChange={handleFileChange}
                  />
                  {selectedFile && (
                    <div className="mt-2 text-sm text-gray-600">
                      已选择文件: {selectedFile.name}
                    </div>
                  )}
                </div>

                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowCreateModal(false);
                      setFormData({
                        title: '',
                        author: '',
                        isbn: '',
                        publisher: '',
                        publishDate: '',
                        description: '',
                        bookshelf: '',
                        coverImage: undefined
                      });
                      setSelectedFile(null);
                    }}
                    className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-medium py-2 px-4 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
                  >
                    取消
                  </button>
                  <button
                    type="button"
                    onClick={handleCreateBook}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                  >
                    创建
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* 编辑图书模态框 */}
        {showEditModal && currentEditBook && (
          <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full p-6 overflow-y-auto max-h-[80vh]">
              <h2 className="text-xl font-bold text-gray-900 mb-4">编辑图书</h2>
              <form>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
                      书名
                    </label>
                    <input
                      type="text"
                      id="title"
                      name="title"
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={formData.title}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="author" className="block text-sm font-medium text-gray-700 mb-1">
                      作者
                    </label>
                    <input
                      type="text"
                      id="author"
                      name="author"
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={formData.author}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label htmlFor="isbn" className="block text-sm font-medium text-gray-700 mb-1">
                      ISBN
                    </label>
                    <input
                      type="text"
                      id="isbn"
                      name="isbn"
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={formData.isbn}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div>
                    <label htmlFor="publisher" className="block text-sm font-medium text-gray-700 mb-1">
                      出版社
                    </label>
                    <input
                      type="text"
                      id="publisher"
                      name="publisher"
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={formData.publisher}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label htmlFor="publishDate" className="block text-sm font-medium text-gray-700 mb-1">
                      出版日期
                    </label>
                    <input
                      type="date"
                      id="publishDate"
                      name="publishDate"
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={formData.publishDate}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div>
                    <label htmlFor="bookshelf" className="block text-sm font-medium text-gray-700 mb-1">
                      所属书架
                    </label>
                    <select
                      id="bookshelf"
                      name="bookshelf"
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={formData.bookshelf}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="">请选择书架</option>
                      {bookshelves.map((bookshelf) => (
                        <option key={bookshelf._id} value={bookshelf._id}>
                          {bookshelf.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="mb-4">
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

                <div className="mb-6">
                  <label htmlFor="coverImage" className="block text-sm font-medium text-gray-700 mb-1">
                    封面图片（留空表示不修改）
                  </label>
                  <input
                    type="file"
                    id="coverImage"
                    name="coverImage"
                    accept="image/*"
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    onChange={handleFileChange}
                  />
                  {selectedFile && (
                    <div className="mt-2 text-sm text-gray-600">
                      已选择文件: {selectedFile.name}
                    </div>
                  )}
                  {currentEditBook.coverImage && !selectedFile && (
                    <div className="mt-2 text-sm text-gray-600">
                      当前封面: {currentEditBook.coverImage}
                    </div>
                  )}
                </div>

                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowEditModal(false);
                      setCurrentEditBook(null);
                      setFormData({
                        title: '',
                        author: '',
                        isbn: '',
                        publisher: '',
                        publishDate: '',
                        description: '',
                        bookshelf: '',
                        coverImage: undefined
                      });
                      setSelectedFile(null);
                    }}
                    className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-medium py-2 px-4 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
                  >
                    取消
                  </button>
                  <button
                    type="button"
                    onClick={handleEditBook}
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