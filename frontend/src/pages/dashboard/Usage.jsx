import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Activity, XCircle, Users } from 'lucide-react';

export default function Usage() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('security/usage/')
            .then(res => setData(res.data))
            .catch(err => console.error(err))
            .finally(() => setLoading(false));
    }, []);

    if (loading) return <div className="text-slate-500 flex justify-center py-20 animate-pulse">Loading usage data...</div>;

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Usage Statistics</h1>
                    <p className="text-slate-500 text-sm mt-2">Monitor login volumes and access patterns</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 border border-slate-200/60 shadow-sm hover:-translate-y-1 transition-transform">
                    <div className="flex items-center gap-3 text-indigo-600 mb-4 bg-indigo-50 w-fit p-2 rounded-lg"><Activity size={20} /></div>
                    <h3 className="text-sm font-semibold text-slate-500">Total Logins</h3>
                    <p className="text-3xl font-bold text-slate-900 mt-1">{data?.total_logins || 0}</p>
                </div>
                <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 border border-slate-200/60 shadow-sm hover:-translate-y-1 transition-transform">
                    <div className="flex items-center gap-3 text-rose-600 mb-4 bg-rose-50 w-fit p-2 rounded-lg"><XCircle size={20} /></div>
                    <h3 className="text-sm font-semibold text-slate-500">Failed Attempts</h3>
                    <p className="text-3xl font-bold text-slate-900 mt-1">{data?.total_failed_attempts || 0}</p>
                </div>
                <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 border border-slate-200/60 shadow-sm hover:-translate-y-1 transition-transform">
                    <div className="flex items-center gap-3 text-emerald-600 mb-4 bg-emerald-50 w-fit p-2 rounded-lg"><Users size={20} /></div>
                    <h3 className="text-sm font-semibold text-slate-500">Active Sessions</h3>
                    <p className="text-3xl font-bold text-slate-900 mt-1">{data?.active_sessions || 0}</p>
                </div>
                <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 border border-slate-200/60 shadow-sm hover:-translate-y-1 transition-transform">
                    <div className="flex items-center gap-3 text-amber-600 mb-4 bg-amber-50 w-fit p-2 rounded-lg"><Activity size={20} /></div>
                    <h3 className="text-sm font-semibold text-slate-500">MFA Enrolled Users</h3>
                    <p className="text-3xl font-bold text-slate-900 mt-1">{data?.mfa_enabled_users || 0}</p>
                </div>
            </div>
        </div>
    );
}
