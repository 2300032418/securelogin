import { useState } from 'react';
import Navbar from '../../components/Navbar';
import api from '../../api';
import { Key, ArrowLeft, CheckCircle, AlertTriangle } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export default function PasswordPage() {
    const [form, setForm] = useState({ old_password: '', new_password: '' });
    const [msg, setMsg] = useState('');
    const [error, setError] = useState(false);
    const navigate = useNavigate();

    const changePassword = async (e) => {
        e.preventDefault();
        setMsg("");
        setError(false);
        try {
            const res = await api.post('auth/password/change/', form);
            setMsg(res.data.message);
            setForm({ old_password: '', new_password: '' });

            setTimeout(() => {
                localStorage.removeItem('access');
                navigate('/login');
            }, 3000);

        } catch (err) {
            setMsg(err.response?.data?.error || "Failed to change password");
            setError(true);
        }
    };

    return (
        <div className="min-h-screen bg-[#fafafa] flex flex-col relative font-sans text-slate-900">
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none"></div>
            <Navbar />

            <main className="flex-1 max-w-xl w-full mx-auto px-4 sm:px-6 py-10 relative z-10 space-y-6">
                <div>
                    <Link to="/dashboard" className="inline-flex items-center text-sm font-semibold text-slate-500 hover:text-indigo-600 mb-4 transition-colors">
                        <ArrowLeft size={16} className="mr-1" /> Back to Dashboard
                    </Link>
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-indigo-100 text-indigo-600 rounded-xl">
                            <Key size={24} />
                        </div>
                        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Password & Recovery</h1>
                    </div>
                    <p className="text-slate-500 text-sm">Update your password securely. Doing so will sign you out of all other active sessions.</p>
                </div>

                <div className="glass-card p-6 md:p-8 border-slate-200 bg-white/70 shadow-sm">
                    <form onSubmit={changePassword} className="space-y-5">
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider ml-1">Current Password</label>
                            <input
                                type="password"
                                required
                                className="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl leading-5 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-mono text-sm"
                                value={form.old_password}
                                onChange={(e) => setForm({ ...form, old_password: e.target.value })}
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider ml-1">New Password</label>
                            <input
                                type="password"
                                required
                                className="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl leading-5 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-mono text-sm"
                                value={form.new_password}
                                onChange={(e) => setForm({ ...form, new_password: e.target.value })}
                            />
                            <p className="text-xs text-slate-500 ml-1 mt-2">Passwords must be at least 8 characters long and contain at least one special character.</p>
                        </div>

                        {msg && (
                            <div className={`p-4 rounded-xl text-sm flex items-start gap-3 ${error ? 'bg-rose-50 text-rose-600 border border-rose-100' : 'bg-emerald-50 text-emerald-700 border border-emerald-100'}`}>
                                {error ? <AlertTriangle size={18} className="shrink-0 mt-0.5" /> : <CheckCircle size={18} className="shrink-0 mt-0.5" />}
                                <p className="font-medium">{msg}</p>
                            </div>
                        )}

                        <div className="pt-4">
                            <button
                                type="submit"
                                className="w-full sm:w-auto px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold shadow-md hover:bg-indigo-700 hover:shadow-lg transition-all active:scale-[0.98]"
                            >
                                Update Password
                            </button>
                        </div>
                    </form>
                </div>
            </main>
        </div>
    );
}
