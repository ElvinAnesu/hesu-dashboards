'use client';
import { useState } from 'react';
import LocalTransportSidebar from './components/sidebar';

export default function LocalTransportLayout({ children }) {
    const [isExpanded, setIsExpanded] = useState(true);

    return (
        <div className="min-h-screen bg-gray-50">
            <LocalTransportSidebar
                isExpanded={isExpanded}
                onToggle={() => setIsExpanded((prev) => !prev)}
            />
            <div
                className={`transition-all duration-300 ease-in-out ${
                    isExpanded ? 'pl-64' : 'pl-20'
                }`}
                style={{ width: '100%' }}
            >
                <main className="p-6">
                    {children}
                </main>
            </div>
        </div>
    );
}