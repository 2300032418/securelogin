import { useState, useEffect } from "react";
import api from "../api";
import { Link } from "react-router-dom";
import { User, Mail, Lock, ArrowRight, ShieldCheck, Check, RotateCcw } from "lucide-react";

export default function Signup() {
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [msg, setMsg] = useState("");
  const [isError, setIsError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Validation States
  const [validations, setValidations] = useState({
    userLength: false,
    passLength: false,
    passSpecial: false,
  });

  useEffect(() => {
    setValidations({
      userLength: form.username.length >= 3 && form.username.length <= 150,
      passLength: form.password.length >= 8 && form.password.length <= 64,
      passSpecial: /[!@#$%^&*()_+\-=[\]{}|;:,.<>?]/.test(form.password),
    });
  }, [form]);

  const submit = async (e) => {
    e.preventDefault();
    setMsg("");
    setIsError(false);
    setIsLoading(true);
    try {
      const res = await api.post("auth/register/", form);
      setMsg(res.data.message || "Registered Successfully!");
      setIsError(false);
    } catch (err) {
      const errorData = err.response?.data;
      setMsg(typeof errorData === "object" ? JSON.stringify(errorData) : errorData || "Error during registration");
      setIsError(true);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background blobs */}
      <div className="absolute top-0 -right-48 w-96 h-96 bg-indigo-400/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-0 -left-48 w-96 h-96 bg-purple-400/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="bg-noise absolute inset-0"></div>

      <div className="max-w-md w-full relative z-10">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-indigo-600 rounded-2xl text-white shadow-xl shadow-indigo-200 mb-4 animate-pulse">
            <ShieldCheck size={28} />
          </div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Create Account</h1>
          <p className="text-slate-500 mt-2">Join SecureApp and start protecting your data</p>
        </div>

        <div className="bg-white/80 backdrop-blur-xl border border-white shadow-2xl shadow-slate-200/50 rounded-[2.5rem] p-8 md:p-10 transition-all">
          <form onSubmit={submit} className="space-y-5">
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Username</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-500 transition-colors">
                  <User size={18} />
                </div>
                <input
                  data-cy="su-username"
                  required
                  placeholder="Min 3 characters"
                  className="block w-full pl-11 pr-4 py-3 bg-slate-50/50 border border-slate-200 rounded-2xl placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all text-sm"
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Email Address</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-500 transition-colors">
                  <Mail size={18} />
                </div>
                <input
                  data-cy="su-email"
                  required
                  type="email"
                  placeholder="name@company.com"
                  className="block w-full pl-11 pr-4 py-3 bg-slate-50/50 border border-slate-200 rounded-2xl placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all text-sm"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Password</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-500 transition-colors">
                  <Lock size={18} />
                </div>
                <input
                  data-cy="su-password"
                  required
                  type="password"
                  placeholder="Min 8 characters"
                  className="block w-full pl-11 pr-4 py-3 bg-slate-50/50 border border-slate-200 rounded-2xl placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all text-sm"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
              </div>
            </div>

            {/* Premium Checklist */}
            <div className="p-4 bg-slate-50/80 rounded-2xl border border-slate-100 space-y-2.5">
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1 px-1">Security Requirements</p>
              <CheckItem label="Username: 3-150 chars" isValid={validations.userLength} />
              <CheckItem label="Password: 8-64 chars" isValid={validations.passLength} />
              <CheckItem label="At least one special char" isValid={validations.passSpecial} />
            </div>

            {msg && (
              <div
                className={`p-4 rounded-2xl text-xs font-semibold flex items-center gap-3 animate-in fade-in zoom-in duration-300 ${isError ? 'bg-rose-50 border border-rose-100 text-rose-600' : 'bg-emerald-50 border border-emerald-100 text-emerald-600'
                  }`}
                data-cy="su-msg"
              >
                {msg}
              </div>
            )}

            <button
              disabled={isLoading || !validations.userLength || !validations.passLength || !validations.passSpecial}
              className="w-full flex items-center justify-center gap-2 py-4 bg-slate-900 text-white rounded-2xl font-bold shadow-xl shadow-slate-200 hover:bg-black transition-all active:scale-[0.98] disabled:opacity-30 disabled:grayscale disabled:pointer-events-none group mt-2"
              data-cy="su-submit"
            >
              {isLoading ? (
                <RotateCcw size={20} className="animate-spin" />
              ) : (
                <>
                  Create Dashboard
                  <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          <div className="mt-8 text-center">
            <p className="text-[13px] text-slate-500 font-medium">
              Already have an account?{" "}
              <Link to="/login" className="text-indigo-600 font-bold hover:text-indigo-700">
                Sign in instead
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function CheckItem({ label, isValid }) {
  return (
    <div className={`flex items-center gap-2.5 transition-all duration-300 ${isValid ? 'text-emerald-600 translate-x-1' : 'text-slate-400 opacity-60'}`}>
      <div className={`w-5 h-5 rounded-full flex items-center justify-center border-2 transition-all ${isValid ? 'bg-emerald-500 border-emerald-500 text-white animate-in zoom-in duration-300' : 'border-slate-200 text-transparent'}`}>
        <Check size={12} strokeWidth={4} />
      </div>
      <span className="text-[11px] font-bold tracking-tight">{label}</span>
    </div>
  );
}