'use client';
import { useEffect, useState } from 'react';
import Cookies from 'js-cookie';

export default function Header() {
  const [userEmail, setUserEmail] = useState('');

  useEffect(() => {
    const userData = Cookies.get('user');
    if (userData) {
      const user = JSON.parse(userData);
      setUserEmail(user.email);
    }
  }, []);

  return (
    <header className="bg-white border-b border-gray-200 p-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold text-gray-800"></h2>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-blue-500 rounded-full text-white flex items-center justify-center text-xs">
              {userEmail ? userEmail.substring(0, 2).toUpperCase() : 'HE'}
            </div>
            <span className="text-gray-600 text-xs">{userEmail || 'Guest'}</span>
          </div>
        </div>
      </div>
    </header>
  );
} 