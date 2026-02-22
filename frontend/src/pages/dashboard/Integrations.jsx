import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Link } from 'react-router-dom';
import { Shield, Key, Lock, CheckCircle, XCircle } from 'lucide-react';

export default function Integrations() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('security/integrations/')
            .then(res => setData(res.data))
            .catch(err => console.error(err))
            .finally(() => setLoading(false));
    }, []);

    if (loading) return <div className="text-slate-500 flex justify-center py-20 animate-pulse">Loading connected modules...</div>;

    return (
        <div className="space-y-6">
            <div className="flex flex-col justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Active Integrations</h1>
                    <p className="text-slate-500 text-sm mt-2">Manage the connected security mechanisms for your workspace</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
                {/* JWT Module */}
                <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 border border-slate-200/60 shadow-sm relative overflow-hidden group">
                    <div className="flex items-center justify-between mb-4">
                        <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl"><Key size={24} /></div>
                        {data?.jwt_status === 'VALID' ? <CheckCircle size={20} className="text-emerald-500" /> : <XCircle size={20} className="text-rose-500" />}
                    </div>
                    <h3 className="text-lg font-bold text-slate-900">JWT Core Engine</h3>
                    <p className="text-sm text-slate-500 mt-2 h-10">Provides secure, stateless session tracking via HTTP-Only mechanisms.</p>
                    <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                        <span className="text-xs font-semibold px-2.5 py-1 rounded bg-indigo-50 text-indigo-700">Connected</span>
                        <Link to="/security/sessions" className="text-sm font-semibold text-indigo-600 hover:text-indigo-800 transition-colors">Manage</Link>
                    </div>
                </div>

                {/* MFA Module */}
                <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 border border-slate-200/60 shadow-sm relative overflow-hidden group">
                    <div className="flex items-center justify-between mb-4">
                        <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl"><Shield size={24} /></div>
                        {data?.mfa_status ? <CheckCircle size={20} className="text-emerald-500" /> : <XCircle size={20} className="text-rose-500" />}
                    </div>
                    <h3 className="text-lg font-bold text-slate-900">Multi-Factor Auth</h3>
                    <p className="text-sm text-slate-500 mt-2 h-10">2-Step Email OTP protection verifying user identities dynamically.</p>
                    <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                        <span className={`text-xs font-semibold px-2.5 py-1 rounded ${data?.mfa_status ? 'bg-indigo-50 text-indigo-700' : 'bg-slate-100 text-slate-600'}`}>{data?.mfa_status ? 'Connected' : 'Disabled'}</span>
                        <Link to="/security/mfa" className="text-sm font-semibold text-indigo-600 hover:text-indigo-800 transition-colors">Configure</Link>
                    </div>
                </div>

                {/* Lockout Module */}
                <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 border border-slate-200/60 shadow-sm relative overflow-hidden group">
                    <div className="flex items-center justify-between mb-4">
                        <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl"><Lock size={24} /></div>
                        {data?.lockout_status ? <XCircle size={20} className="text-amber-500" /> : <CheckCircle size={20} className="text-emerald-500" />}
                    </div>
                    <h3 className="text-lg font-bold text-slate-900">Brute Force Shield</h3>
                    <p className="text-sm text-slate-500 mt-2 h-10">Automatically lock endpoints tracking excessive bad permutations.</p>
                    <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                        <span className="text-xs font-semibold px-2.5 py-1 rounded bg-indigo-50 text-indigo-700">Connected</span>
                        <Link to="/security/lockout" className="text-sm font-semibold text-indigo-600 hover:text-indigo-800 transition-colors">Check Logs</Link>
                    </div>
                </div>

            </div>
        </div>
    );
}
