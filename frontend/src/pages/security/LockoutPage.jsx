import { useState, useEffect } from 'react';
import Navbar from '../../components/Navbar';
import api from '../../api';
import { ShieldAlert, ArrowLeft, Clock, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function LockoutPage() {
    const [data, setData] = useState({ failed_attempts: 0, is_locked: false });
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchStatus = async () => {
            try {
                const res = await api.get('security/overview/');
                setData({
                    failed_attempts: res.data.failed_attempts,
                    is_locked: res.data.locked_until !== null
                });
            } catch (error) {
                console.error('Error fetching lockout status:', error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchStatus();
    }, []);

    return (
        <div className="min-h-screen bg-[#fafafa] flex flex-col relative font-sans text-slate-900">
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none"></div>
            <Navbar />

            <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-10 relative z-10 space-y-6">
                <div>
                    <Link to="/dashboard" className="inline-flex items-center text-sm font-semibold text-slate-500 hover:text-indigo-600 mb-4 transition-colors">
                        <ArrowLeft size={16} className="mr-1" /> Back to Dashboard
                    </Link>
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-rose-100 text-rose-600 rounded-xl">
                            <ShieldAlert size={24} />
                        </div>
                        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Brute Force Protection</h1>
                    </div>
                    <p className="text-slate-500 text-sm">View current lockout metrics and failed login attempts for your current IP.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="glass-card p-6 border-slate-200 bg-white/70 shadow-sm flex flex-col items-center justify-center text-center">
                        <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 mb-4">
                            <AlertTriangle size={32} className={data.failed_attempts > 0 ? "text-amber-500" : ""} />
                        </div>
                        <h3 className="text-sm font-medium text-slate-500">Failed Login Attempts</h3>
                        <p className="text-4xl font-black text-slate-900 mt-2">{isLoading ? '-' : data.failed_attempts}</p>
                        <p className="text-xs text-slate-400 mt-3 font-medium">Resets automatically after 10 minutes</p>
                    </div>

                    <div className={`glass-card p-6 border-slate-200 bg-white/70 shadow-sm flex flex-col items-center justify-center text-center ${data.is_locked ? 'ring-2 ring-rose-500' : ''}`}>
                        <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 mb-4">
                            <Clock size={32} className={data.is_locked ? "text-rose-500" : ""} />
                        </div>
                        <h3 className="text-sm font-medium text-slate-500">Lockout Status</h3>
                        <p className={`text-2xl font-black mt-2 ${data.is_locked ? 'text-rose-600' : 'text-emerald-500'}`}>
                            {isLoading ? '-' : data.is_locked ? 'ACTIVE LOCKOUT' : 'CLEAN'}
                        </p>
                        <p className="text-xs text-slate-400 mt-3 font-medium">After 5 failed attempts, IP is locked for 10M</p>
                    </div>
                </div>
            </main>
        </div>
    );
}
