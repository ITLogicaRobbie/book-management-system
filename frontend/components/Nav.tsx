import React from 'react';
import Link from 'next/link';
import { useUser } from '../contexts/UserContext';

export default function Nav() {
  const { user, logout } = useUser();

  const handleLogout = () => {
    logout();
  };

  if (!user) {
    return null;
  }

  return (
    <nav className="bg-gray-800 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex">
            <div className="flex-shrink-0 flex items-center">
              <Link href="/" className="text-xl font-bold">
                图书管理系统
              </Link>
            </div>
            <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
              <Link 
                href="/" 
                className="border-b-2 border-blue-500 inline-flex items-center px-1 pt-1 text-sm font-medium"
              >
                首页
              </Link>
              {user.role === 'admin' && (
                <>
                  <Link 
                    href="/users" 
                    className="border-transparent hover:border-gray-300 hover:bg-gray-700 inline-flex items-center px-1 pt-1 text-sm font-medium"
                  >
                    用户管理
                  </Link>
                </>
              )}
              <Link 
                href="/bookshelves" 
                className="border-transparent hover:border-gray-300 hover:bg-gray-700 inline-flex items-center px-1 pt-1 text-sm font-medium"
              >
                书架管理
              </Link>
              <Link 
                href="/books" 
                className="border-transparent hover:border-gray-300 hover:bg-gray-700 inline-flex items-center px-1 pt-1 text-sm font-medium"
              >
                图书管理
              </Link>
              {user.role === 'admin' && (
                <Link 
                  href="/logs" 
                  className="border-transparent hover:border-gray-300 hover:bg-gray-700 inline-flex items-center px-1 pt-1 text-sm font-medium"
                >
                  操作日志
                </Link>
              )}
            </div>
          </div>
          <div className="flex items-center">
            <div className="hidden md:ml-4 md:flex-shrink-0 md:flex md:items-center">
              <span className="mr-4 text-sm">
                {user.username} ({user.role === 'admin' ? '管理员' : '普通用户'})
              </span>
              <button
                onClick={handleLogout}
                className="bg-gray-700 hover:bg-gray-600 text-white px-3 py-1 rounded text-sm"
              >
                退出登录
              </button>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}