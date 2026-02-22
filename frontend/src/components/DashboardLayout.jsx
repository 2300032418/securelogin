import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import { Shield } from 'lucide-react';

export default function DashboardLayout() {
    const location = useLocation();
    const path = location.pathname;

    const navItems = [
        { name: 'Overview', path: '/dashboard' },
        { name: 'Usage', path: '/dashboard/usage' },
        { name: 'Integrations', path: '/dashboard/integrations' },
        { name: 'Settings', path: '/dashboard/settings' },
    ];

    return (
        <div className="min-h-screen bg-[#fafafa] flex flex-col relative font-sans text-slate-900">
            {/* Premium subtle background grid */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none"></div>
            <div className="absolute left-0 right-0 top-0 -z-10 m-auto h-[310px] w-[310px] rounded-full bg-indigo-500 opacity-[0.08] blur-[100px]"></div>

            <Navbar />

            {/* Sub-navigation */}
            <div className="border-b border-slate-200/60 bg-white/40 backdrop-blur-md sticky top-16 z-40 hidden sm:block">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex space-x-8">
                        {navItems.map((item) => {
                            const isActive = path === item.path;
                            return (
                                <Link
                                    key={item.name}
                                    to={item.path}
                                    className={`py-3 text-sm font-medium border-b-2 transition-colors ${isActive
                                            ? 'border-indigo-600 text-indigo-600'
                                            : 'border-transparent text-slate-500 hover:text-slate-900'
                                        }`}
                                >
                                    {item.name}
                                </Link>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 relative z-10 space-y-8">
                <Outlet />
            </div>

            {/* Footer */}
            <footer className="w-full border-t border-slate-200/60 bg-white/50 backdrop-blur-md mt-auto">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row justify-between items-center text-sm font-medium text-slate-500">
                    <div className="flex items-center gap-2">
                        <Shield size={14} className="text-slate-400" />
                        <span>© 2026 SecureApp Inc. All rights reserved.</span>
                    </div>
                    <div className="flex gap-6 mt-4 sm:mt-0">
                        <a href="#" className="hover:text-slate-900 transition-colors">Changelog</a>
                        <Link to="/dashboard/documentation" className="hover:text-slate-900 transition-colors">Documentation</Link>
                        <a href="#" className="hover:text-slate-900 transition-colors">Support</a>
                    </div>
                </div>
            </footer>
        </div>
    );
}
