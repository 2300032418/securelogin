import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Activity, Clock, Globe } from 'lucide-react';

export default function AuditLogs() {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        api.get('security/logs/')
            .then(res => setLogs(res.data))
            .catch(err => {
                console.error(err);
                setError(true);
            })
            .finally(() => setLoading(false));
    }, []);

    return (
        <div className="space-y-6 max-w-5xl">
            <div>
                <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Audit Logs</h1>
                <p className="text-slate-500 text-sm mt-2">Historical stream of security and authentication events for your account</p>
            </div>

            <div className="bg-white/80 backdrop-blur-xl border border-slate-200/60 rounded-2xl shadow-sm overflow-hidden">

                {loading ? (
                    <div className="p-12 text-center text-slate-500 animate-pulse">Loading logs...</div>
                ) : error ? (
                    <div className="p-12 text-center text-rose-500 bg-rose-50">Failed to load audit logs. Check console.</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm text-slate-600">
                            <thead className="text-xs uppercase bg-slate-50 text-slate-500 border-b border-slate-200">
                                <tr>
                                    <th className="px-6 py-4 font-bold flex items-center gap-2"><Activity size={14} /> Event</th>
                                    <th className="px-6 py-4 font-bold"><Globe size={14} className="inline mr-2" /> IP Address</th>
                                    <th className="px-6 py-4 font-bold"><Clock size={14} className="inline mr-2" /> Timestamp</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {logs.length === 0 && (
                                    <tr>
                                        <td colSpan="3" className="px-6 py-8 text-center text-slate-500">No logs found.</td>
                                    </tr>
                                )}
                                {logs.map((log, index) => (
                                    <tr key={index} className="hover:bg-slate-50/50 transition-colors group">
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold ${log.event_type === 'login_success' ? 'bg-emerald-50 text-emerald-700' :
                                                    log.event_type === 'login_failed' ? 'bg-rose-50 text-rose-700' :
                                                        'bg-slate-100 text-slate-700'
                                                }`}>
                                                <span className={`w-1.5 h-1.5 rounded-full ${log.event_type === 'login_success' ? 'bg-emerald-500' :
                                                        log.event_type === 'login_failed' ? 'bg-rose-500' :
                                                            'bg-slate-400'
                                                    }`}></span>
                                                {log.event_type}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 font-mono text-xs text-slate-500">{log.ip_address}</td>
                                        <td className="px-6 py-4 text-slate-500 group-hover:text-slate-900 transition-colors">
                                            {new Date(log.created_at).toLocaleString()}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
