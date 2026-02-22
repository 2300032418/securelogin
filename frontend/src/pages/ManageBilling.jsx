import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { CreditCard, Calendar, CheckCircle, ArrowRight } from 'lucide-react';

export default function ManageBilling() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('billing/')
            .then(res => setData(res.data))
            .catch(err => console.error(err))
            .finally(() => setLoading(false));
    }, []);

    if (loading) return <div className="text-slate-500 flex justify-center py-20 animate-pulse">Loading billing details...</div>;

    return (
        <div className="space-y-6 max-w-4xl">
            <div>
                <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Manage Billing</h1>
                <p className="text-slate-500 text-sm mt-2">View and update your subscription details</p>
            </div>

            <div className="bg-white/80 backdrop-blur-xl rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden">
                <div className="p-8 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex items-center gap-5">
                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-500 text-white flex items-center justify-center shadow-inner">
                            <CreditCard size={28} />
                        </div>
                        <div>
                            <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-1">Current Plan</p>
                            <h2 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
                                {data?.plan || 'Free'}
                                {data?.payment_status === 'Active' && (
                                    <span className="text-xs font-bold px-2 py-1 rounded bg-emerald-100 text-emerald-700 flex items-center gap-1">
                                        <CheckCircle size={12} /> Active
                                    </span>
                                )}
                            </h2>
                        </div>
                    </div>

                    <div className="text-left md:text-right">
                        <p className="text-2xl font-bold text-slate-900">{data?.price || '₹0/month'}</p>
                        <p className="text-sm text-slate-500 flex items-center md:justify-end gap-1.5 mt-1">
                            <Calendar size={14} /> Renews on {data?.renewal_date || 'N/A'}
                        </p>
                    </div>
                </div>

                <div className="p-8 bg-slate-50 flex justify-between items-center">
                    <p className="text-sm text-slate-600 max-w-md">You are currently on the legacy secure infrastructure plan. Upgrading will unlock advanced MFA options and custom SSO.</p>
                    <button className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl font-bold shadow-md hover:bg-indigo-700 hover:shadow-lg transition-all active:scale-95 flex items-center gap-2">
                        Upgrade Plan <ArrowRight size={16} />
                    </button>
                </div>
            </div>
        </div>
    );
}
