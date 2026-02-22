import { useState } from "react";
import api from "../api";
import { Link, useNavigate } from "react-router-dom";
import { Lock, Mail, KeyRound, ArrowRight, ShieldCheck, CheckCircle } from "lucide-react";

export default function ResetPassword() {
    const [form, setForm] = useState({ email: "", token: "", new_password: "" });
    const [msg, setMsg] = useState("");
    const [isSuccess, setIsSuccess] = useState(false);
    const [isError, setIsError] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    const submit = async (e) => {
        e.preventDefault();
        setMsg("");
        setIsError(false);
        setIsLoading(true);
        try {
            const res = await api.post("auth/password/reset/", form);
            setMsg(res.data.message);
            setIsSuccess(true);
            setTimeout(() => navigate("/login"), 3000);
        } catch (err) {
            setMsg(err.response?.data?.error || "Invalid token or password format");
            setIsError(true);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center p-6 relative overflow-hidden">
            <div className="max-w-md w-full relative z-10">
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-12 h-12 bg-indigo-600 rounded-2xl text-white shadow-xl shadow-indigo-200 mb-4 animate-bounce duration-[3s]">
                        <ShieldCheck size={28} />
                    </div>
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Set New Password</h1>
                    <p className="text-slate-500 mt-2">Enter the token sent to your email</p>
                </div>

                <div className="bg-white/80 backdrop-blur-xl border border-white shadow-2xl shadow-slate-200/50 rounded-[2.5rem] p-8 md:p-10 transition-all hover:shadow-indigo-100/50">
                    {isSuccess ? (
                        <div className="text-center space-y-4">
                            <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full mb-2">
                                <CheckCircle size={32} />
                            </div>
                            <h3 className="text-xl font-bold text-slate-900">Success!</h3>
                            <p className="text-slate-500 text-sm">{msg}</p>
                            <p className="text-slate-400 text-xs mt-2">Redirecting to login...</p>
                        </div>
                    ) : (
                        <form onSubmit={submit} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider ml-1">Email</label>
                                <div className="relative group">
                                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-500 transition-colors">
                                        <Mail size={18} />
                                    </div>
                                    <input
                                        type="email" required placeholder="user@example.com"
                                        className="block w-full pl-11 pr-4 py-3.5 bg-slate-50/50 border border-slate-200 rounded-2xl leading-5 placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all"
                                        value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider ml-1">Reset Token</label>
                                <div className="relative group">
                                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-500 transition-colors">
                                        <KeyRound size={18} />
                                    </div>
                                    <input
                                        required placeholder="Paste token here"
                                        className="block w-full pl-11 pr-4 py-3.5 bg-slate-50/50 border border-slate-200 rounded-2xl leading-5 placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all font-mono text-sm"
                                        value={form.token} onChange={(e) => setForm({ ...form, token: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider ml-1">New Password</label>
                                <div className="relative group">
                                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-500 transition-colors">
                                        <Lock size={18} />
                                    </div>
                                    <input
                                        type="password" required placeholder="••••••••"
                                        className="block w-full pl-11 pr-4 py-3.5 bg-slate-50/50 border border-slate-200 rounded-2xl leading-5 placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all"
                                        value={form.new_password} onChange={(e) => setForm({ ...form, new_password: e.target.value })}
                                    />
                                </div>
                            </div>

                            {msg && (
                                <div className={`p-4 rounded-2xl text-sm ${isError ? 'bg-rose-50 border border-rose-100 text-rose-600' : 'bg-emerald-50 border border-emerald-100 text-emerald-600'}`}>
                                    <span className="font-medium">{msg}</span>
                                </div>
                            )}

                            <button
                                disabled={isLoading}
                                className="w-full flex items-center justify-center gap-2 py-4 bg-indigo-600 text-white rounded-2xl font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-[0.98] disabled:opacity-70 group"
                            >
                                {isLoading ? (
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                ) : (
                                    <>Reset Password <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" /></>
                                )}
                            </button>
                        </form>
                    )}

                    <div className="mt-8 text-center">
                        <Link to="/login" className="text-indigo-600 text-sm font-semibold hover:underline">Back to Login</Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
