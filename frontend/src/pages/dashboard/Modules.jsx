import React from 'react';
import { Link } from 'react-router-dom';
import { Activity, Monitor, Smartphone, Shield, Users, Key } from 'lucide-react';

export default function Modules() {
    const modules = [
        { name: 'Audit Logs', path: '/security/logs', icon: <Activity size={24} />, desc: 'Track all granular authentication events', color: 'indigo' },
        { name: 'Active Sessions', path: '/security/sessions', icon: <Monitor size={24} />, desc: 'Review and revoke connected devices', color: 'emerald' },
        { name: 'MFA Settings', path: '/security/mfa', icon: <Smartphone size={24} />, desc: 'Configure 2-Step verification tokens', color: 'rose' },
        { name: 'Brute Force Lockout', path: '/security/lockout', icon: <Shield size={24} />, desc: 'Monitor threshold violations and locks', color: 'amber' },
        { name: 'Password Config', path: '/security/password', icon: <Key size={24} />, desc: 'Ensure BVA-compliant credentials', color: 'slate' },
        { name: 'RBAC Users', path: '/admin/users', icon: <Users size={24} />, desc: 'Administer system accounts and roles', color: 'indigo' },
    ];

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Security Modules</h1>
                <p className="text-slate-500 text-sm mt-2">Access all isolated components of the SecureLogin architecture</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-4">
                {modules.map((m) => (
                    <Link key={m.name} to={m.path} className="group relative bg-white/80 backdrop-blur-xl rounded-2xl p-6 border border-slate-200/60 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all overflow-hidden block">
                        <div className={`absolute top-0 right-0 w-32 h-32 bg-${m.color}-500 opacity-5 rounded-bl-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500`}></div>
                        <div className={`inline-flex items-center justify-center p-3 rounded-xl mb-4 bg-${m.color}-50 text-${m.color}-600 group-hover:bg-${m.color}-100 transition-colors`}>
                            {m.icon}
                        </div>
                        <h3 className="text-lg font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">{m.name}</h3>
                        <p className="text-sm text-slate-500 mt-2">{m.desc}</p>
                    </Link>
                ))}
            </div>
        </div>
    );
}
