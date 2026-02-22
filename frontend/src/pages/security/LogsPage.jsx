import { useState, useEffect } from 'react';
import Navbar from '../../components/Navbar';
import api from '../../api';
import { Shield, FileText, Search, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function LogsPage() {
    const [logs, setLogs] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [filter, setFilter] = useState('');

    useEffect(() => {
        const fetchLogs = async () => {
            try {
                const res = await api.get('security/logs/');
                setLogs(res.data);
            } catch (error) {
                console.error('Error fetching logs:', error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchLogs();
    }, []);

    const filteredLogs = logs.filter(l => l.event_type && l.event_type.toLowerCase().includes(filter.toLowerCase()));

    return (
        <div className="min-h-screen bg-[#fafafa] flex flex-col relative font-sans text-slate-900">
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none"></div>
            <Navbar />

            <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-10 relative z-10 space-y-6">
                <div>
                    <Link to="/dashboard" className="inline-flex items-center text-sm font-semibold text-slate-500 hover:text-indigo-600 mb-4 transition-colors">
                        <ArrowLeft size={16} className="mr-1" /> Back to Dashboard
                    </Link>
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-indigo-100 text-indigo-600 rounded-xl">
                            <FileText size={24} />
                        </div>
                        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Audit Logs</h1>
                    </div>
                    <p className="text-slate-500 text-sm">Monitor security events across your account.</p>
                </div>

                <div className="glass-card p-6 border-slate-200 bg-white/70 overflow-hidden shadow-sm">
                    <div className="flex items-center gap-3 mb-6 relative">
                        <Search size={18} className="absolute left-3 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Filter events..."
                            value={filter}
                            onChange={(e) => setFilter(e.target.value)}
                            className="pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl w-full max-w-xs focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-sm"
                        />
                    </div>

                    <div className="overflow-x-auto rounded-xl border border-slate-100">
                        <table className="w-full text-left text-sm whitespace-nowrap">
                            <thead className="bg-slate-50 text-slate-600 border-b border-slate-100">
                                <tr>
                                    <th className="px-4 py-3 font-semibold">Event</th>
                                    <th className="px-4 py-3 font-semibold">IP Address</th>
                                    <th className="px-4 py-3 font-semibold text-right">Timestamp</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {isLoading ? (
                                    <tr><td colSpan="3" className="px-4 py-8 text-center text-slate-400">Loading logs...</td></tr>
                                ) : filteredLogs.length === 0 ? (
                                    <tr><td colSpan="3" className="px-4 py-8 text-center text-slate-400">No logs found.</td></tr>
                                ) : (
                                    filteredLogs.map(log => (
                                        <tr key={log.id} className="hover:bg-slate-50/50 transition-colors">
                                            <td className="px-4 py-3 font-medium text-slate-800">{log.event_type}</td>
                                            <td className="px-4 py-3 text-slate-500 font-mono text-xs">{log.ip_address || 'N/A'}</td>
                                            <td className="px-4 py-3 text-slate-500 text-right">{new Date(log.created_at).toLocaleString()}</td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>
        </div>
    );
}
