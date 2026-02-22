import React, { useState, useEffect } from 'react';
import {
    PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { Monitor } from 'lucide-react';
import api from '../../services/api';

export default function SessionsPieChart() {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        api.get('security/session-stats/')
            .then(res => {
                const stats = res.data;
                setData([
                    { name: 'Active', value: stats.active, color: '#6366f1' },    // indigo-500
                    { name: 'Revoked', value: stats.revoked, color: '#94a3b8' } // slate-400
                ]);
                setError(false);
            })
            .catch(err => {
                console.error("Error fetching session stats", err);
                setError(true);
            })
            .finally(() => setLoading(false));
    }, []);

    return (
        <div className="glass-card p-6 border-slate-200/60 shadow-sm relative overflow-hidden bg-white/50 backdrop-blur-xl rounded-2xl flex flex-col h-full">
            <div className="mb-2">
                <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                    <Monitor size={18} className="text-indigo-500" />
                    Sessions Distribution
                </h3>
                <p className="text-sm text-slate-500 mt-1">Status of all authenticated sessions</p>
            </div>

            <div className="flex-1 w-full min-h-[200px]">
                {loading ? (
                    <div className="h-full flex items-center justify-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                    </div>
                ) : error ? (
                    <div className="h-full flex items-center justify-center text-sm text-rose-500 bg-rose-50/50 rounded-xl">
                        Failed to load chart
                    </div>
                ) : (
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={data}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={80}
                                paddingAngle={5}
                                dataKey="value"
                                stroke="none"
                            >
                                {data.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                ))}
                            </Pie>
                            <Tooltip
                                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                itemStyle={{ fontWeight: 'bold' }}
                            />
                            <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
                        </PieChart>
                    </ResponsiveContainer>
                )}
            </div>
        </div>
    );
}
