'use client';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import { signOut } from '@/utils/auth';
import Cookies from 'js-cookie';
import {
    TruckIcon,
    MapIcon,
    BuildingLibraryIcon,
    CubeIcon,
    BuildingStorefrontIcon,
    Cog6ToothIcon,
    ArrowRightOnRectangleIcon,
    ExclamationTriangleIcon // For the modal
} from '@heroicons/react/24/outline'; // Using outline icons for a cleaner look

const Modal = ({ isOpen, onClose }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-xl p-6 max-w-sm w-full">
                <div className="text-center">
                    <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-yellow-100 mb-4">
                        <ExclamationTriangleIcon className="h-6 w-6 text-yellow-600" aria-hidden="true" />
                    </div>
                    <h3 className="text-lg leading-6 font-medium text-gray-900 mb-2">
                        Under Development
                    </h3>
                    <p className="text-sm text-gray-500 mb-4">
                        This module is currently under development and will be available soon.
                    </p>
                    <button
                        onClick={onClose}
                        type="button"
                        className="inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:text-sm"
                    >
                        OK
                    </button>
                </div>
            </div>
        </div>
    );
};

export default function Home() {
    const router = useRouter();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [userRole, setUserRole] = useState(null);

    useEffect(() => {
        const userCookie = Cookies.get('user');
        if (userCookie) {
            try {
                const userData = JSON.parse(userCookie);
                setUserRole(userData.role);
            } catch (error) {
                console.error("Error parsing user cookie:", error);
                // Handle error, maybe sign out user
                signOut();
            }
        }
    }, []);

    const menuItems = [
        {
            label: 'Transit',
            path: '/in-transit',
            Icon: TruckIcon, // Use Heroicon component
            isUnderDevelopment: false,
            roles: ['admin', 'staff', 'client']
        },
        {
            label: 'Local',
            path: '/local-transport',
            Icon: MapIcon, // Use Heroicon component
            isUnderDevelopment: false,
            roles: ['admin', 'staff', 'client']
        },
        // {
        //     label: 'ICDV',
        //     path: '/icdv',
        //     Icon: BuildingLibraryIcon, // Use Heroicon component
        //     isUnderDevelopment: true,
        //     roles: ['admin', 'staff', 'client']
        // },
        // {
        //     label: 'AZ Nas',
        //     path: '/az-nas',
        //     Icon: CubeIcon, // Use Heroicon component
        //     isUnderDevelopment: true,
        //     roles: ['admin', 'staff', 'client']
        // },
        // {
        //     label: 'CFS',
        //     path: '/icd-cfs',
        //     Icon: BuildingStorefrontIcon, // Use Heroicon component
        //     isUnderDevelopment: false,
        //     roles: ['admin', 'staff', 'client']
        // },
        // {
        //     label: 'System Administration',
        //     path: '/admin',
        //     Icon: Cog6ToothIcon, // Use Heroicon component
        //     isUnderDevelopment: false,
        //     roles: ['admin']
        // }
    ];

    // Filter menu items based on user role
    const filteredMenuItems = menuItems.filter(item =>
        userRole && item.roles.includes(userRole)
    );

    return (
        <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center p-4">
            {/* Sign Out Button */}
            <button
                onClick={signOut}
                className="absolute top-6 right-6 px-4 py-2 bg-white text-gray-700 rounded-lg shadow hover:bg-gray-50 transition-colors duration-200 flex items-center space-x-2 border border-gray-200"
            >
                <ArrowRightOnRectangleIcon className="w-5 h-5 text-gray-500" />
                <span className="text-sm font-medium">Sign Out</span>
            </button>

            {/* Logo Section */}
            <div className="mb-10">
                <Image
                    src="/logo.png"
                    alt="Logo"
                    width={120} // Slightly smaller logo
                    height={120}
                    className="rounded-lg shadow-md"
                />
            </div>

            {/* Welcome Text */}
          

            {/* Menu Buttons Container */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-6 max-w-4xl w-full">
                {filteredMenuItems.map((item, index) => {
                    const { Icon } = item; // Destructure the Icon component
                    return (
                        <button
                            key={index}
                            onClick={() => {
                                if (item.isUnderDevelopment) {
                                    setIsModalOpen(true);
                                } else {
                                    router.push(item.path);
                                }
                            }}
                            className={`
                                p-6 
                                bg-white 
                                rounded-lg 
                                border border-gray-200 
                                shadow-sm hover:shadow-md 
                                transition-all duration-300 
                                flex flex-col items-center 
                                justify-center space-y-3 
                                text-center group 
                                hover:border-blue-300 
                                focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
                            `}
                        >
                            <Icon className="w-10 h-10 text-blue-600 mb-2 group-hover:text-blue-700 transition-colors" />
                            <span className="text-base font-medium text-gray-700 group-hover:text-gray-900">
                                {item.label}
                            </span>
                        </button>
                    );
                })}
            </div>

            {/* Footer Text */}
            <div className="mt-10 text-gray-500 text-center">
                <p className="text-sm">Select a module to continue</p>
            </div>

            {/* Modal */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
            />
        </div>
    );
}