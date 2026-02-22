import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { User, Shield, Key } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Settings() {
    const [profile, setProfile] = useState({});
    const [mfaEnabled, setMfaEnabled] = useState(false);
    const [sessions, setSessions] = useState([]);
    const [lastLogin, setLastLogin] = useState(null);

    useEffect(() => {
        Promise.all([
            api.get('me/'),
            api.get('security/overview/'),
            api.get('security/sessions/')
        ]).then(([me, overview, sess]) => {
            setProfile(me.data);
            setMfaEnabled(overview.data.mfa_enabled);
            setSessions(sess.data);
            setLastLogin(overview.data.last_login);
        }).catch(err => console.error("Error loading settings:", err));
    }, []);

    const toggleMfa = async () => {
        try {
            const newStatus = !mfaEnabled;
            await api.post(`security/mfa/${newStatus ? 'enable' : 'disable'}/`);
            setMfaEnabled(newStatus);
            alert(`MFA has been ${newStatus ? 'enabled' : 'disabled'}`);
        } catch (e) {
            alert("Failed to update MFA settings.");
        }
    };

    return (
        <div className="space-y-8 max-w-4xl">
            <div>
                <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Security Settings</h1>
                <p className="text-slate-500 text-sm mt-2">Control your account authentication and profile policies</p>
                {lastLogin && (
                    <p className="text-xs text-indigo-600 mt-2 font-medium bg-indigo-50 inline-block px-2 py-1 rounded">
                        Last login: {new Date(lastLogin).toLocaleString()}
                    </p>
                )}
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="border-b border-slate-100 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <div className="h-16 w-16 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center font-bold text-xl uppercase tracking-widest shrink-0">
                            {profile.username?.substring(0, 2) || 'US'}
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-slate-900">{profile.username}</h2>
                            <p className="text-sm text-slate-500">{profile.email}</p>
                        </div>
                    </div>
                    <span className="inline-flex px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-bold items-center gap-1.5 border border-slate-200 cursor-default">
                        <User size={14} /> Profile Active
                    </span>
                </div>

                <div className="p-6 space-y-8">
                    {/* MFA Toggle */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-100 gap-4">
                        <div>
                            <h3 className="font-bold text-slate-900 flex items-center gap-2"><Shield size={18} className="text-indigo-600" /> Multi-Factor Authentication</h3>
                            <p className="text-sm text-slate-500 mt-1 max-w-lg">Protect your account with an extra layer of security. We will send a 6-digit OTP code to your registered email when you log in.</p>
                        </div>
                        <button
                            onClick={toggleMfa}
                            className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-transparent focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2 transition-colors duration-200 ease-in-out ${mfaEnabled ? 'bg-indigo-600' : 'bg-slate-200'}`}
                        >
                            <span className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${mfaEnabled ? 'translate-x-5' : 'translate-x-0'}`} />
                        </button>
                    </div>

                    {/* Password Reset */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                            <h3 className="font-bold text-slate-900 flex items-center gap-2"><Key size={18} className="text-indigo-600" /> Password Management</h3>
                            <p className="text-sm text-slate-500 mt-1 max-w-lg">Update your credentials regularly to prevent unauthorized access. Changing your password revokes legacy sessions.</p>
                        </div>
                        <Link to="/security/password" className="px-5 py-2.5 shrink-0 bg-white border-2 border-slate-200 text-slate-700 font-bold text-sm rounded-xl hover:bg-slate-50 transition-colors shadow-sm">
                            Change Password
                        </Link>
                    </div>

                    {/* Active Sessions */}
                    <div className="pt-6 border-t border-slate-100">
                        <h3 className="font-bold text-slate-900 mb-4">Active Sessions</h3>
                        {sessions.length === 0 ? (
                            <p className="text-sm text-slate-500">No active sessions found.</p>
                        ) : (
                            <div className="space-y-3">
                                {sessions.map((sess, idx) => (
                                    <div key={sess.id || idx} className="flex justify-between items-center p-3 sm:p-4 bg-slate-50 rounded-xl border border-slate-200/60">
                                        <div>
                                            <p className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                                                {sess.device || "Unknown Device"}
                                                {idx === 0 && <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700">Current</span>}
                                            </p>
                                            <p className="text-xs text-slate-500 mt-0.5">IP: {sess.ip_address} • Last seen: {new Date(sess.last_active).toLocaleString()}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
