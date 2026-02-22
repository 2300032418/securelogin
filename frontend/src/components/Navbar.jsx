import React, { useState } from 'react';
import { LogOut, User, Settings, Bell, Search, ShieldCheck, ChevronDown, Command } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';

export default function Navbar() {
    const navigate = useNavigate();
    const [isProfileOpen, setIsProfileOpen] = useState(false);

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/login');
    };

    return (
        <nav className="sticky top-0 z-50 w-full glass-effect">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                    {/* Logo Area */}
                    <div className="flex items-center gap-3 group cursor-pointer" onClick={() => navigate('/dashboard')}>
                        <div className="w-8 h-8 bg-slate-900 rounded-xl flex items-center justify-center text-white shadow-md shadow-slate-900/20 group-hover:scale-105 transition-all duration-300">
                            <ShieldCheck size={18} strokeWidth={2.5} />
                        </div>
                        <span className="text-lg font-bold text-slate-900 tracking-tight">
                            SecureApp
                        </span>
                        <span className="hidden sm:flex items-center justify-center px-2 py-0.5 ml-2 text-[10px] font-bold tracking-wider text-indigo-600 bg-indigo-50 border border-indigo-100/50 rounded-full">
                            PRO
                        </span>
                    </div>

                    {/* Search Bar */}
                    <div className="hidden md:flex flex-1 max-w-md mx-12">
                        <div className="relative w-full group">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 group-focus-within:text-slate-600 transition-colors">
                                <Search size={16} />
                            </div>
                            <input
                                type="text"
                                className="block w-full pl-10 pr-16 py-2 border border-slate-200/60 rounded-xl leading-5 bg-white/50 backdrop-blur-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/5 focus:border-slate-300 sm:text-sm transition-all hover:bg-white"
                                placeholder="Search everything..."
                            />
                            <div className="absolute inset-y-0 right-0 pr-2 flex items-center pointer-events-none">
                                <div className="flex items-center gap-1 px-1.5 py-1 rounded bg-slate-100/80 text-slate-400 border border-slate-200">
                                    <Command size={12} />
                                    <span className="text-[10px] font-medium leading-none font-sans">K</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Actions */}
                    <div className="flex items-center gap-3 sm:gap-4">
                        <div className="flex items-center gap-1 sm:gap-2 pr-4 border-r border-slate-200/50">
                            <Link to="/dashboard/notifications" className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100/80 rounded-lg transition-all relative group">
                                <Bell size={18} className="group-hover:scale-110 transition-transform" />
                                <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full border-2 border-white"></span>
                            </Link>
                            <Link to="/dashboard/settings" className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100/80 rounded-lg transition-all group">
                                <Settings size={18} className="group-hover:rotate-45 transition-transform duration-300" />
                            </Link>
                        </div>

                        <div className="relative">
                            <button
                                onClick={() => setIsProfileOpen(!isProfileOpen)}
                                className="flex items-center gap-2 pl-1.5 pr-3 py-1.5 rounded-full border border-slate-200/60 hover:bg-white hover:shadow-sm hover:border-slate-300 transition-all focus:outline-none focus:ring-2 focus:ring-slate-900/5 bg-white/50"
                            >
                                <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white font-semibold text-xs shadow-inner">
                                    JD
                                </div>
                                <span className="hidden sm:block text-sm font-medium text-slate-700">John</span>
                                <ChevronDown size={14} className={`text-slate-400 transition-transform duration-200 ${isProfileOpen ? 'rotate-180' : ''}`} />
                            </button>

                            {isProfileOpen && (
                                <div className="absolute right-0 mt-2 w-56 bg-white/90 backdrop-blur-xl border border-slate-200/60 rounded-2xl shadow-xl shadow-slate-900/5 py-2 animate-in fade-in zoom-in-95 duration-200 origin-top-right">
                                    <div className="px-4 py-3 border-b border-slate-100/80 mb-1">
                                        <p className="text-sm font-semibold text-slate-900">John Doe</p>
                                        <p className="text-xs text-slate-500 truncate mt-0.5">john.doe@company.com</p>
                                    </div>
                                    <div className="px-1.5">
                                        <Link to="/dashboard/profile" className="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-xl transition-colors">
                                            <User size={16} className="text-slate-400" /> Profile
                                        </Link>
                                        <Link to="/dashboard/settings" className="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-xl transition-colors">
                                            <Settings size={16} className="text-slate-400" /> Account Settings
                                        </Link>
                                        <div className="h-px bg-slate-100/80 my-1 mx-2"></div>
                                        <button
                                            onClick={handleLogout}
                                            className="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                                        >
                                            <LogOut size={16} /> Sign out
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </nav>
    );
}

