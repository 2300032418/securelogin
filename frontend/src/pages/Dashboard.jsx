import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import {
  CheckCircle, X, Shield, Activity, Layout, ArrowRight, Lock, Key, ExternalLink,
  Command, Globe, Server, Zap, CreditCard, Users, BarChart2, MoreHorizontal, LogOut, Smartphone, Monitor, FileText
} from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';

import api from '../services/api'; // updated to point to correct services

import LoginActivityChart from '../components/graphs/LoginActivityChart';
import SessionsPieChart from '../components/graphs/SessionsPieChart';

export default function Dashboard() {
  const [showToast, setShowToast] = useState(true);
  const [userData, setUserData] = useState(null);
  const [securityData, setSecurityData] = useState(null);
  const [sessionsData, setSessionsData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordForm, setPasswordForm] = useState({ old_password: '', new_password: '' });
  const [passwordMsg, setPasswordMsg] = useState('');
  const [passwordError, setPasswordError] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => setShowToast(false), 8000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('access');
        if (!token) return navigate('/login');

        const headers = { Authorization: `Bearer ${token}` };

        const [userRes, securityRes, sessionsRes] = await Promise.all([
          api.get('me/'),
          api.get('security/overview/'),
          api.get('security/sessions/')
        ]);

        setUserData(userRes.data);
        setSecurityData(securityRes.data);
        setSessionsData(sessionsRes.data);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
        if (error.response?.status === 401) {
          // The interceptor shouldn't let it get here unless refresh also failed, 
          // but if it does, the interceptor handles the redirect.
          localStorage.removeItem('access');
          navigate('/login');
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [navigate]);

  const revokeSession = async (sessionId = null, revokeAll = false) => {
    try {
      await api.post('security/sessions/revoke/', {
        id: sessionId
      });

      // Refresh sessions list
      const sessionsRes = await api.get('security/sessions/');
      setSessionsData(sessionsRes.data);
    } catch (e) {
      console.error('Error revoking session:', e);
    }
  };

  const toggleMfa = async () => {
    try {
      const currentStatus = securityData?.mfa_status === 'Active';
      const newStatus = !currentStatus;

      await api.post(`security/mfa/${newStatus ? 'enable' : 'disable'}/`);

      // Refresh security overview to get updated status
      const securityRes = await api.get('security/overview/');
      setSecurityData(securityRes.data);

    } catch (e) {
      console.error('Error toggling MFA:', e);
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    setPasswordMsg("");
    setPasswordError(false);
    try {
      const res = await api.post('auth/password/change/', passwordForm);
      setPasswordMsg(res.data.message);
      setPasswordError(false);
      setPasswordForm({ old_password: '', new_password: '' });

      // After changing password, sessions are revoked and user needs to login again
      setTimeout(() => {
        handleLogout();
      }, 3000);

    } catch (err) {
      const errorMsg = err.response?.data?.error || "Failed to change password";
      setPasswordMsg(errorMsg);
      setPasswordError(true);
    }
  };

  const handleLogout = async () => {
    try {
      // With localstorage JWTs, logout is purely front-end clearing
      // unless we explicitly blacklist the token on backend via an endpoint
    } catch (e) {
      console.error("Logout failed on backend", e);
    } finally {
      localStorage.removeItem('access');
      navigate('/login');
    }
  };

  return (
    <>
      {/* Success Toast */}
      {showToast && (
        <div className="animate-in slide-in-from-top-2 fade-in duration-500">
          <div className="bg-white border border-emerald-500/20 rounded-xl p-4 flex items-start gap-4 shadow-[0_8px_30px_rgb(0,0,0,0.04)] relative overflow-hidden group">
            <div className="p-1.5 bg-emerald-500/10 rounded-lg text-emerald-600">
              <CheckCircle size={18} />
            </div>
            <div className="flex-1">
              <h3 className="text-slate-900 font-semibold text-sm">Authentication Successful</h3>
              <p className="text-slate-500 text-sm mt-0.5">You have successfully signed into your SecureApp workspace.</p>
            </div>
            <button
              onClick={() => setShowToast(false)}
              className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg transition-colors"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">All systems operational</span>
          </div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight sm:text-4xl">Dashboard</h1>
          <p className="text-slate-500 text-sm mt-2 flex items-center gap-1.5">
            Welcome back, <span className="font-semibold text-slate-700">{userData ? userData.username : 'User'}</span>
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/dashboard/documentation" className="px-4 py-2 border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 bg-white shadow-sm hover:shadow hover:border-slate-300 transition-all active:scale-[0.98]">
            View Documentation
          </Link>
          <Link to="/dashboard/modules" className="px-4 py-2 bg-slate-900 rounded-xl text-sm font-semibold text-white shadow-md hover:bg-black hover:shadow-lg transition-all active:scale-[0.98] flex items-center gap-2">
            <Command size={14} className="text-slate-400" /> New Module
          </Link>
        </div>
      </div>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <MetricCard
          title="Total Requests"
          value="124.5k"
          change="+12.5%"
          trend="up"
          icon={<Activity size={18} />}
        />
        <MetricCard
          title="Active Users"
          value="14,203"
          change="+5.2%"
          trend="up"
          icon={<Users size={18} />}
        />
        <MetricCard
          title="Average Latency"
          value="42ms"
          change="-2.1ms"
          trend="down"
          icon={<Zap size={18} />}
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Left Column (Spans 2/3) */}
        <div className="lg:col-span-2 space-y-6">

          {/* Security Overview */}
          <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="font-semibold text-slate-900">Security Overview</h3>
                <p className="text-sm text-slate-500 mt-1">Real-time status of your authentication modules</p>
              </div>
              <button className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 transition-colors">
                <MoreHorizontal size={20} />
              </button>
            </div>

            {/* Advanced Security Modules grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <Link to="/security/logs" className="p-4 rounded-xl border border-slate-200 bg-white hover:border-indigo-300 hover:shadow-md transition-all group">
                <div className="flex items-start gap-4">
                  <div className="p-2 bg-slate-50 text-slate-500 rounded-lg group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                    <FileText size={20} />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">Audit Logs</h4>
                    <p className="text-xs text-slate-500 mt-1">Track actions and security events</p>
                  </div>
                </div>
              </Link>
              <Link to="/security/sessions" className="p-4 rounded-xl border border-slate-200 bg-white hover:border-indigo-300 hover:shadow-md transition-all group">
                <div className="flex items-start gap-4">
                  <div className="p-2 bg-slate-50 text-slate-500 rounded-lg group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                    <Monitor size={20} />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">Sessions</h4>
                    <p className="text-xs text-slate-500 mt-1">Manage active devices and sessions</p>
                  </div>
                </div>
              </Link>
              <Link to="/security/mfa" className="p-4 rounded-xl border border-slate-200 bg-white hover:border-indigo-300 hover:shadow-md transition-all group">
                <div className="flex items-start gap-4">
                  <div className="p-2 bg-slate-50 text-slate-500 rounded-lg group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                    <Smartphone size={20} />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">MFA Configuration</h4>
                    <p className="text-xs text-slate-500 mt-1">Two-step verification status</p>
                  </div>
                </div>
              </Link>
              <Link to="/security/password" className="p-4 rounded-xl border border-slate-200 bg-white hover:border-indigo-300 hover:shadow-md transition-all group">
                <div className="flex items-start gap-4">
                  <div className="p-2 bg-slate-50 text-slate-500 rounded-lg group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                    <Key size={20} />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">Password Setup</h4>
                    <p className="text-xs text-slate-500 mt-1">Change credentials safely</p>
                  </div>
                </div>
              </Link>
              <Link to="/security/lockout" className="p-4 rounded-xl border border-slate-200 bg-white hover:border-indigo-300 hover:shadow-md transition-all group">
                <div className="flex items-start gap-4">
                  <div className="p-2 bg-slate-50 text-slate-500 rounded-lg group-hover:bg-rose-50 group-hover:text-rose-600 transition-colors">
                    <Shield size={20} />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900 group-hover:text-rose-600 transition-colors">Brute Force Protection</h4>
                    <p className="text-xs text-slate-500 mt-1">Check failed attempts and lockout</p>
                  </div>
                </div>
              </Link>
              <Link to="/admin/users" className="p-4 rounded-xl border border-slate-200 bg-white hover:border-indigo-300 hover:shadow-md transition-all group">
                <div className="flex items-start gap-4">
                  <div className="p-2 bg-slate-50 text-slate-500 rounded-lg group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                    <Users size={20} />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">RBAC & Users</h4>
                    <p className="text-xs text-slate-500 mt-1">Admin user management</p>
                  </div>
                </div>
              </Link>
            </div>

            <div className="space-y-4">
              <StatusRow icon={<Shield />} name="Account Lockout Status" status={securityData?.failed_attempts >= 5 ? 'Locked' : 'Active'} time={`Failed attempts: ${securityData?.failed_attempts || 0}`} />
              <StatusRow icon={<Lock />} name="JWT Authentication" status={securityData?.jwt_status || 'Valid'} time={`Last login: ${userData?.last_login ? new Date(userData.last_login).toLocaleString() : 'Just now'}`} />
              <StatusRow icon={<Monitor />} name="Active Sessions Count" status="Tracking" time={`${securityData?.active_sessions_count || 0} active sessions`} />
              <div className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-white border border-slate-200 shadow-sm flex items-center justify-center text-slate-600">
                    <Globe size={18} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                      MFA Status
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">Standard</span>
                    </p>
                    <p className="text-xs text-slate-500">{securityData?.mfa_status === 'Active' ? 'Running normally' : 'Require configuration'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {securityData?.mfa_status === 'Active' ? (
                    <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Active
                    </span>
                  ) : (
                    <span className="flex items-center gap-1.5 text-xs font-medium text-slate-500 bg-slate-100 px-2 py-1 rounded-md">
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span> Disabled
                    </span>
                  )}
                  <button
                    onClick={toggleMfa}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-transparent focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2 transition-colors duration-200 ease-in-out ${securityData?.mfa_status === 'Active' ? 'bg-indigo-600' : 'bg-slate-200'}`}
                  >
                    <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${securityData?.mfa_status === 'Active' ? 'translate-x-5' : 'translate-x-0'}`} />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Analytics Graphs */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <LoginActivityChart />
            <SessionsPieChart />
          </div>

          {/* Active Sessions (Module 3) */}
          <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="font-semibold text-slate-900">Active Sessions</h3>
                <p className="text-sm text-slate-500 mt-1">Manage your active devices and sessions</p>
              </div>
              <button
                onClick={() => revokeSession(null, true)}
                className="px-4 py-2 bg-rose-50 text-rose-600 rounded-xl text-sm font-semibold hover:bg-rose-100 transition-colors"
              >
                Logout from all devices
              </button>
            </div>

            <div className="space-y-4">
              {sessionsData.length === 0 && (
                <p className="text-sm text-slate-500">No active sessions found.</p>
              )}
              {sessionsData.map((session, idx) => (
                <div key={session.id || idx} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl border border-slate-100 bg-white/50 hover:border-indigo-100 hover:shadow-sm transition-all">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0">
                      {session.device?.toLowerCase().includes('mobile') ? <Smartphone size={18} /> : <Monitor size={18} />}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900 flex items-center gap-2">
                        {session.device || "Unknown Device"}
                        {idx === 0 && <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700">Current</span>}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        IP: {session.ip_address || "Unknown"} • Last active: {new Date(session.last_active).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => revokeSession(session.id, false)}
                    className="mt-3 sm:mt-0 px-3 py-1.5 text-xs font-semibold text-slate-500 border border-slate-200 rounded-lg hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50 transition-colors"
                  >
                    Revoke
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="font-semibold text-slate-900">Recent Activity</h3>
                <p className="text-sm text-slate-500 mt-1">Latest events across your workspace</p>
              </div>
            </div>
            <div className="space-y-6 border-l-2 border-slate-100 ml-3 pl-5 relative">
              <ActivityItem title="Successful Login via API" time="Just now" user={userData ? userData.username : 'system'} color="emerald" />
              <ActivityItem title="Rate limit enforced (User: 429)" time="15 mins ago" user="system" color="amber" />
              <ActivityItem title="Module config updated" time="1 hr ago" user="john.doe" color="indigo" />
            </div>
          </div>

        </div>

        {/* Right Column (Spans 1/3) */}
        <div className="space-y-6">

          {/* Profile Completion */}
          <div className="glass-card p-6 relative overflow-hidden group border-indigo-500/20 bg-gradient-to-br from-white to-indigo-50/50">
            <div className="flex justify-between items-start mb-4">
              <div className="p-2.5 bg-indigo-100 text-indigo-600 rounded-xl">
                <Server size={20} />
              </div>
              <span className="text-xs font-bold text-indigo-600 bg-white shadow-sm border border-indigo-100 px-2.5 py-1 rounded-full">
                {securityData ? securityData.security_score : 50}%
              </span>
            </div>
            <h3 className="font-semibold text-slate-900 text-lg">Infrastructure Setup</h3>
            <p className="text-slate-500 text-sm mt-2">Complete your setup to maximize security</p>

            <div className="mt-6 space-y-3">
              <div className="w-full bg-indigo-100/50 h-1.5 rounded-full overflow-hidden">
                <div className="bg-indigo-600 h-full rounded-full transition-all duration-1000" style={{ width: `${securityData ? securityData.security_score : 50}%` }}></div>
              </div>
              <p className="text-xs text-indigo-600 font-medium">Score increases with active MFA</p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="glass-card p-6 bg-slate-900 text-white shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-6 opacity-10">
              <Layout size={100} />
            </div>
            <div className="relative z-10">
              <h3 className="font-medium text-slate-300 mb-4 text-sm tracking-wide uppercase">Actions</h3>
              <div className="space-y-2">
                <QuickAction
                  title="Change Password"
                  icon={<Key size={16} />}
                  onClick={() => setShowPasswordModal(true)}
                />
                <QuickActionLink to="/dashboard/billing" title="Manage Billing" icon={<CreditCard size={16} />} />
                <QuickActionLink to="/dashboard/audit-logs" title="Audit Logs" icon={<ExternalLink size={16} />} />
              </div>
              <div className="mt-8 pt-4 border-t border-white/10">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-white/10 transition-colors text-rose-400 hover:text-rose-300 font-medium group"
                >
                  <span className="flex items-center gap-3">
                    <LogOut size={16} /> Sign Out
                  </span>
                  <ArrowRight size={16} className="opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all" />
                </button>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Change Password Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-lg">Change Password</h3>
              <button
                onClick={() => {
                  setShowPasswordModal(false);
                  setPasswordMsg("");
                  setPasswordError(false);
                  setPasswordForm({ old_password: '', new_password: '' });
                }}
                className="text-slate-400 hover:text-slate-600 transition-colors p-1"
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-6">
              <form onSubmit={changePassword} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider ml-1">Current Password</label>
                  <input
                    type="password"
                    required
                    className="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl leading-5 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-mono text-sm"
                    value={passwordForm.old_password}
                    onChange={(e) => setPasswordForm({ ...passwordForm, old_password: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider ml-1">New Password</label>
                  <input
                    type="password"
                    required
                    className="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl leading-5 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-mono text-sm"
                    value={passwordForm.new_password}
                    onChange={(e) => setPasswordForm({ ...passwordForm, new_password: e.target.value })}
                  />
                  <p className="text-[10px] text-slate-500 ml-1">Min 8 chars, 1 special character required.</p>
                </div>

                {passwordMsg && (
                  <div className={`p-3 rounded-xl text-sm ${passwordError ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600'}`}>
                    {passwordMsg}
                  </div>
                )}

                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold shadow-md hover:bg-indigo-700 transition-colors"
                  >
                    Update Password
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// Subcomponents for cleaner code
function MetricCard({ title, value, change, trend, icon }) {
  const isPositive = trend === 'up';
  return (
    <div className="glass-card p-5 group hover:-translate-y-1 transition-transform duration-300">
      <div className="flex justify-between items-start">
        <div className="p-2 bg-slate-50 rounded-lg text-slate-400 group-hover:text-indigo-600 transition-colors">
          {icon}
        </div>
        <span className={`text-xs font-semibold px-2 py-1 rounded-full ${isPositive ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
          {change}
        </span>
      </div>
      <div className="mt-4">
        <h4 className="text-sm font-medium text-slate-500">{title}</h4>
        <p className="text-3xl font-bold text-slate-900 mt-1 tracking-tight">{value}</p>
      </div>
    </div>
  );
}

function StatusRow({ icon, name, status, type, time }) {
  return (
    <div className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-white border border-slate-200 shadow-sm flex items-center justify-center text-slate-600">
          {React.cloneElement(icon, { size: 18 })}
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-900 flex items-center gap-2">
            {name}
            {type && <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${type === 'Pro' ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-600'}`}>{type}</span>}
          </p>
          <p className="text-xs text-slate-500">{time || (status === 'Active' ? 'Running normally' : 'Require configuration')}</p>
        </div>
      </div>
      <div>
        {status === 'Active' || status === 'Valid' ? (
          <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> {status}
          </span>
        ) : (
          <span className="flex items-center gap-1.5 text-xs font-medium text-slate-500 bg-slate-100 px-2 py-1 rounded-md">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span> {status}
          </span>
        )}
      </div>
    </div>
  );
}

function ActivityItem({ title, time, user, color }) {
  const bgColor = {
    emerald: 'bg-emerald-500',
    amber: 'bg-amber-500',
    indigo: 'bg-indigo-500'
  }[color];

  return (
    <div className="relative pb-6 last:pb-0">
      <div className={`absolute -left-[25px] top-1 w-2.5 h-2.5 rounded-full ring-4 ring-white ${bgColor}`}></div>
      <p className="text-sm font-medium text-slate-900">{title}</p>
      <div className="flex items-center gap-2 mt-1">
        <p className="text-xs text-slate-500">{time}</p>
        <span className="w-1 h-1 rounded-full bg-slate-300"></span>
        <p className="text-xs text-slate-500 font-mono bg-slate-100 px-1.5 py-0.5 rounded">{user}</p>
      </div>
    </div>
  );
}

function QuickAction({ title, icon, onClick }) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center justify-between p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors group"
    >
      <span className="flex items-center gap-3 text-sm font-medium text-slate-200 group-hover:text-white transition-colors">
        <span className="text-slate-400 group-hover:text-indigo-400 transition-colors">{icon}</span> {title}
      </span>
      <ArrowRight size={14} className="text-slate-500 group-hover:text-white transition-colors -translate-x-2 group-hover:translate-x-0" />
    </button>
  );
}

function QuickActionLink({ title, icon, to }) {
  return (
    <Link
      to={to}
      className="w-full flex items-center justify-between p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors group"
    >
      <span className="flex items-center gap-3 text-sm font-medium text-slate-200 group-hover:text-white transition-colors">
        <span className="text-slate-400 group-hover:text-indigo-400 transition-colors">{icon}</span> {title}
      </span>
      <ArrowRight size={14} className="text-slate-500 group-hover:text-white transition-colors -translate-x-2 group-hover:translate-x-0" />
    </Link>
  );
}
