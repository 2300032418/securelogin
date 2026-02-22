import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Bell, Clock, ShieldAlert, CheckCircle, AlertTriangle } from 'lucide-react';

export default function Notifications() {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        api.get('security/notifications/')
            .then(res => {
                setNotifications(res.data);
                setError(false);
            })
            .catch(err => {
                console.error("Error fetching notifications", err);
                setError(true);
            })
            .finally(() => setLoading(false));
    }, []);

    const getIcon = (type) => {
        if (type === 'login_alert') return <ShieldAlert className="text-indigo-500" size={20} />;
        if (type === 'security_alert') return <AlertTriangle className="text-amber-500" size={20} />;
        return <Bell className="text-slate-500" size={20} />;
    };

    return (
        <div className="max-w-4xl space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Notifications</h1>
                    <p className="text-slate-500 text-sm mt-2">View recent security alerts and account activity</p>
                </div>
                <div className="flex items-center gap-2 bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-full font-semibold text-sm">
                    <Bell size={16} />
                    {notifications.length} New
                </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                {loading ? (
                    <div className="p-8 flex justify-center items-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                    </div>
                ) : error ? (
                    <div className="p-8 text-center text-rose-500 bg-rose-50/50">
                        Failed to load notifications. Please try again later.
                    </div>
                ) : notifications.length === 0 ? (
                    <div className="p-12 text-center text-slate-500 flex flex-col items-center">
                        <CheckCircle size={40} className="text-emerald-500 mb-4 opacity-50" />
                        <p className="text-lg font-medium text-slate-900">You're all caught up!</p>
                        <p className="mt-1">No recent security events.</p>
                    </div>
                ) : (
                    <div className="divide-y divide-slate-100">
                        {notifications.map((item) => (
                            <div key={item.id} className="p-5 hover:bg-slate-50 transition-colors flex gap-4 items-start group">
                                <div className="p-2.5 bg-slate-50 rounded-xl group-hover:bg-white transition-colors border border-slate-100 shadow-sm">
                                    {getIcon(item.type)}
                                </div>
                                <div className="flex-1">
                                    <div className="flex justify-between items-start">
                                        <p className="text-sm font-semibold text-slate-900">{item.message}</p>
                                        <span className="text-xs text-slate-500 flex items-center gap-1.5 whitespace-nowrap">
                                            <Clock size={12} /> {item.created_at}
                                        </span>
                                    </div>
                                    <p className="text-xs text-slate-500 mt-1 capitalize">{item.type.replace('_', ' ')}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
