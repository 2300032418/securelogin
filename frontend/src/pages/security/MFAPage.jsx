import { useState, useEffect } from 'react';
import Navbar from '../../components/Navbar';
import api from '../../api';
import { Shield, Smartphone, ArrowLeft, Key, CheckCircle, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function MFAPage() {
    const [mfaStatus, setMfaStatus] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchStatus = async () => {
            try {
                const res = await api.get('security/overview/');
                setMfaStatus(res.data.mfa_enabled);
            } catch (error) {
                console.error('Error fetching security overview:', error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchStatus();
    }, []);

    const toggleMfa = async () => {
        try {
            const newStatus = !mfaStatus;
            await api.post(`security/mfa/${newStatus ? 'enable' : 'disable'}/`);
            setMfaStatus(newStatus);
        } catch (error) {
            console.error('Error toggling MFA:', error);
        }
    };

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
                        <div className="p-2 bg-indigo-100 text-indigo-600 rounded-xl">
                            <Smartphone size={24} />
                        </div>
                        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Multi-Factor Authentication</h1>
                    </div>
                    <p className="text-slate-500 text-sm">Add an extra layer of security to your account.</p>
                </div>

                <div className="glass-card p-6 md:p-8 border-slate-200 bg-white/70 shadow-sm flex flex-col md:flex-row gap-8 items-start md:items-center justify-between">
                    <div className="space-y-4 max-w-md">
                        {isLoading ? (
                            <div className="h-6 bg-slate-100 rounded animate-pulse w-32"></div>
                        ) : mfaStatus ? (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-sm font-bold border border-emerald-100">
                                <CheckCircle size={16} /> MFA Enabled
                            </span>
                        ) : (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-700 text-sm font-bold border border-amber-100">
                                <AlertTriangle size={16} /> MFA Disabled
                            </span>
                        )}

                        <h3 className="text-lg font-semibold text-slate-900">Two-Step Verification via Email</h3>
                        <p className="text-sm text-slate-500 leading-relaxed">
                            When enabled, you'll be required to enter a one-time verification code sent to your email address every time you sign in. This ensures that even if someone gets your password, they can't access your account.
                        </p>
                    </div>

                    <div className="shrink-0">
                        <button
                            onClick={toggleMfa}
                            disabled={isLoading}
                            className={`px-6 py-3 rounded-xl font-bold shadow-md transition-all active:scale-[0.98] ${mfaStatus ? 'bg-rose-50 text-rose-600 hover:bg-rose-100 hover:shadow-rose-100' : 'bg-indigo-600 text-white hover:bg-indigo-700 hover:shadow-indigo-200'}`}
                        >
                            {mfaStatus ? 'Disable MFA' : 'Enable MFA'}
                        </button>
                    </div>
                </div>
            </main>
        </div>
    );
}
