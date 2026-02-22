import { useState, useEffect } from 'react';
import Navbar from '../../components/Navbar';
import api from '../../api';
import { Smartphone, Monitor, ArrowLeft, LogOut } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function SessionsPage() {
    const [sessions, setSessions] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    const fetchSessions = async () => {
        try {
            const res = await api.get('security/sessions/');
            setSessions(res.data);
        } catch (error) {
            console.error('Error fetching sessions:', error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchSessions();
    }, []);

    const revokeSession = async (sessionId = null, revokeAll = false) => {
        try {
            if (revokeAll) {
                await api.post('security/sessions/revoke-all/');
            } else {
                await api.post('security/sessions/revoke/', { id: sessionId });
            }
            fetchSessions();
        } catch (e) {
            console.error('Error revoking session:', e);
        }
    };

    return (
        <div className="min-h-screen bg-[#fafafa] flex flex-col relative font-sans text-slate-900">
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none"></div>
            <Navbar />

            <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-10 relative z-10 space-y-6">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div>
                        <Link to="/dashboard" className="inline-flex items-center text-sm font-semibold text-slate-500 hover:text-indigo-600 mb-4 transition-colors">
                            <ArrowLeft size={16} className="mr-1" /> Back to Dashboard
                        </Link>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-indigo-100 text-indigo-600 rounded-xl">
                                <Monitor size={24} />
                            </div>
                            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Active Sessions</h1>
                        </div>
                        <p className="text-slate-500 text-sm">Review devices that are currently logged into your account.</p>
                    </div>
                    <button
                        onClick={() => revokeSession(null, true)}
                        className="px-4 py-2 bg-rose-50 text-rose-600 rounded-xl text-sm font-semibold hover:bg-rose-100 transition-colors flex items-center gap-2"
                    >
                        <LogOut size={16} /> Logout from all devices
                    </button>
                </div>

                <div className="glass-card p-6 border-slate-200 bg-white/70 shadow-sm">
                    <div className="space-y-4">
                        {isLoading ? (
                            <p className="text-slate-500 text-sm">Loading sessions...</p>
                        ) : sessions.length === 0 ? (
                            <p className="text-sm text-slate-500">No active sessions found.</p>
                        ) : (
                            sessions.map((session, idx) => (
                                <div key={session.id || idx} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl border border-slate-100 bg-white/50 hover:border-indigo-100 hover:shadow-sm transition-all group">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 group-hover:text-indigo-600 group-hover:bg-indigo-50 transition-colors shrink-0">
                                            {session.device?.toLowerCase().includes('mobile') ? <Smartphone size={24} /> : <Monitor size={24} />}
                                        </div>
                                        <div>
                                            <p className="text-base font-bold text-slate-900 flex items-center gap-2">
                                                {session.device || "Unknown Device"}
                                                {idx === 0 && <span className="text-[10px] uppercase tracking-wider font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700">Current Session</span>}
                                            </p>
                                            <p className="text-sm text-slate-500 mt-1">
                                                IP: <span className="font-mono bg-slate-100 px-1 py-0.5 rounded text-xs">{session.ip_address || "Unknown"}</span> • Last active: {new Date(session.last_active).toLocaleString()}
                                            </p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => revokeSession(session.id, false)}
                                        className="mt-4 sm:mt-0 px-4 py-2 text-sm font-semibold text-slate-500 border border-slate-200 rounded-xl hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50 transition-colors shrink-0"
                                    >
                                        Revoke Session
                                    </button>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
