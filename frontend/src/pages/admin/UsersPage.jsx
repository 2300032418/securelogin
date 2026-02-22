import { useState, useEffect } from 'react';
import Navbar from '../../components/Navbar';
import api from '../../api';
import { Users, Shield, ArrowLeft, Search } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function UsersPage() {
    const [users, setUsers] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [filter, setFilter] = useState('');

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const res = await api.get('auth/admin/users/');
                setUsers(res.data);
            } catch (error) {
                console.error('Error fetching users:', error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchUsers();
    }, []);

    const filteredUsers = users.filter(u =>
        u.username.toLowerCase().includes(filter.toLowerCase()) ||
        (u.email && u.email.toLowerCase().includes(filter.toLowerCase()))
    );

    return (
        <div className="min-h-screen bg-[#fafafa] flex flex-col relative font-sans text-slate-900">
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none"></div>
            <Navbar />

            <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-10 relative z-10 space-y-6">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div>
                        <Link to="/dashboard" className="inline-flex items-center text-sm font-semibold text-slate-500 hover:text-indigo-600 mb-4 transition-colors">
                            <ArrowLeft size={16} className="mr-1" /> Back to Dashboard
                        </Link>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-indigo-100 text-indigo-600 rounded-xl">
                                <Users size={24} />
                            </div>
                            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">User Administration</h1>
                        </div>
                        <p className="text-slate-500 text-sm">Manage user access, roles, and security configurations.</p>
                    </div>
                </div>

                <div className="glass-card p-6 border-slate-200 bg-white/70 overflow-hidden shadow-sm">
                    <div className="flex items-center gap-3 mb-6 relative">
                        <Search size={18} className="absolute left-3 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search users..."
                            value={filter}
                            onChange={(e) => setFilter(e.target.value)}
                            className="pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl w-full max-w-xs focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-sm"
                        />
                    </div>

                    <div className="overflow-x-auto rounded-xl border border-slate-100">
                        <table className="w-full text-left text-sm whitespace-nowrap">
                            <thead className="bg-slate-50 text-slate-600 border-b border-slate-100">
                                <tr>
                                    <th className="px-4 py-3 font-semibold">User ID</th>
                                    <th className="px-4 py-3 font-semibold">Username</th>
                                    <th className="px-4 py-3 font-semibold">Email</th>
                                    <th className="px-4 py-3 font-semibold">MFA Status</th>
                                    <th className="px-4 py-3 font-semibold text-right">Role</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {isLoading ? (
                                    <tr><td colSpan="5" className="px-4 py-8 text-center text-slate-400">Loading users...</td></tr>
                                ) : filteredUsers.length === 0 ? (
                                    <tr><td colSpan="5" className="px-4 py-8 text-center text-slate-400">No users found.</td></tr>
                                ) : (
                                    filteredUsers.map(user => (
                                        <tr key={user.id} className="hover:bg-slate-50/50 transition-colors">
                                            <td className="px-4 py-3 font-mono text-xs text-slate-400">{user.id}</td>
                                            <td className="px-4 py-3 font-medium text-slate-800">{user.username}</td>
                                            <td className="px-4 py-3 text-slate-500">{user.email || 'N/A'}</td>
                                            <td className="px-4 py-3">
                                                {user.mfa_enabled ? (
                                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-100">
                                                        Active
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-100 text-slate-600 text-xs font-semibold border border-slate-200">
                                                        Disabled
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                {user.is_admin ? (
                                                    <span className="inline-flex items-center gap-1 text-xs font-bold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded border border-indigo-100">
                                                        <Shield size={12} /> Admin
                                                    </span>
                                                ) : (
                                                    <span className="text-xs font-medium text-slate-500 bg-slate-50 px-2.5 py-1 rounded border border-slate-200">
                                                        User
                                                    </span>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>
        </div>
    );
}
