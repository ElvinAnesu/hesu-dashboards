'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { HomeIcon, UserGroupIcon, TruckIcon, Bars3Icon } from '@heroicons/react/24/outline';

const menuItems = [
  { name: 'Home', href: '/local-transport', icon: <HomeIcon className="w-6 h-6" /> },
  // { name: 'Drivers', href: '/local-transport/drivers', icon: <UserGroupIcon className="w-6 h-6" /> },
  // { name: 'Trucks', href: '/local-transport/trucks', icon: <TruckIcon className="w-6 h-6" /> },
];

export default function LocalTransportSidebar({ isExpanded, onToggle }) {
  const pathname = usePathname();

  return (
    <aside
      className={`fixed left-0 top-0 h-screen bg-blue-900 shadow-lg transition-all duration-300 ease-in-out ${
        isExpanded ? 'w-64' : 'w-20'
      }`}
    >
      <div className="flex flex-col h-full">
        {/* Toggle Button */}
        <button
          onClick={onToggle}
          className="absolute -right-3 top-8 bg-white rounded-full p-1.5 shadow-lg hover:bg-gray-100"
        >
          <Bars3Icon
            className={`w-4 h-4 text-gray-600 transform transition-transform duration-300 ${
              isExpanded ? 'rotate-0' : 'rotate-180'
            }`}
          />
        </button>

        {/* Logo/Title */}
        <div className={`p-6 ${isExpanded ? 'px-6' : 'px-4'}`}>
          <div className="flex items-center">
            <TruckIcon className="w-8 h-8 text-white" />
            {isExpanded && (
              <span className="ml-3 text-xl font-semibold text-white">
                Local Transport
              </span>
            )}
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 mt-6">
          <ul className="space-y-2">
            {menuItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className={`flex items-center px-4 py-3 rounded-lg transition-colors ${
                      isActive
                        ? 'bg-blue-800 text-white'
                        : 'text-blue-100 hover:bg-blue-800/50'
                    }`}
                  >
                    <div className="flex items-center">
                      {item.icon}
                      {isExpanded && (
                        <span className="ml-3 font-medium">{item.name}</span>
                      )}
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </aside>
  );
}