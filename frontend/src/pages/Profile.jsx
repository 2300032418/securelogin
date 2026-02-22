import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { User, Mail, Clock, ShieldCheck, Award } from 'lucide-react';

export default function Profile() {
    const [profile, setProfile] = useState({});
    const [overview, setOverview] = useState({});
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        Promise.all([
            api.get('me/'),
            api.get('security/overview/')
        ])
            .then(([meRes, secRes]) => {
                setProfile(meRes.data);
                setOverview(secRes.data);
            })
            .catch(err => console.error("Error fetching profile details", err))
            .finally(() => setLoading(false));
    }, []);

    if (loading) {
        return (
            <div className="flex h-64 items-center justify-center">
                <div className="animate-spin h-8 w-8 border-b-2 border-indigo-600 rounded-full"></div>
            </div>
        );
    }

    return (
        <div className="max-w-3xl space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Profile Details</h1>
                <p className="text-slate-500 text-sm mt-2">Manage your public information and workspace roles</p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden p-8 flex flex-col md:flex-row gap-8 items-center md:items-start text-center md:text-left">
                <div className="w-32 h-32 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 text-white flex items-center justify-center text-4xl font-bold shadow-xl shrink-0">
                    {profile.username ? profile.username.substring(0, 2).toUpperCase() : 'US'}
                </div>
                <div className="flex-1 space-y-6">
                    <div>
                        <h2 className="text-2xl font-bold text-slate-900">{profile.username}</h2>
                        <div className="flex items-center justify-center md:justify-start gap-2 mt-1 text-slate-500 text-sm">
                            <Mail size={14} /> {profile.email}
                        </div>
                    </div>
                    <div className="flex flex-wrap gap-3 justify-center md:justify-start">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-full border border-emerald-100">
                            <ShieldCheck size={14} /> {profile.is_staff || profile.is_superuser ? 'Administrator' : 'Standard User'}
                        </span>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 text-indigo-700 text-xs font-bold rounded-full border border-indigo-100">
                            <Award size={14} /> Security Score: {overview.security_score || 50}/100
                        </span>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-100">
                    <h3 className="font-semibold text-slate-900">Account Information</h3>
                </div>
                <div className="p-6 space-y-4">
                    <div className="flex justify-between items-center p-3 hover:bg-slate-50 rounded-xl transition-colors">
                        <div className="flex items-center gap-3 text-sm text-slate-600 font-medium">
                            <User size={16} className="text-slate-400" /> Username
                        </div>
                        <div className="text-sm font-semibold text-slate-900">{profile.username}</div>
                    </div>
                    <div className="flex justify-between items-center p-3 hover:bg-slate-50 rounded-xl transition-colors">
                        <div className="flex items-center gap-3 text-sm text-slate-600 font-medium">
                            <Mail size={16} className="text-slate-400" /> Email Address
                        </div>
                        <div className="text-sm font-semibold text-slate-900">{profile.email}</div>
                    </div>
                    <div className="flex justify-between items-center p-3 hover:bg-slate-50 rounded-xl transition-colors">
                        <div className="flex items-center gap-3 text-sm text-slate-600 font-medium">
                            <Clock size={16} className="text-slate-400" /> Last Login
                        </div>
                        <div className="text-sm font-semibold text-slate-900">
                            {profile.last_login ? new Date(profile.last_login).toLocaleString() : 'Never'}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
