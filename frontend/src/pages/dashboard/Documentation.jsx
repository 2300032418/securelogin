import React from 'react';
import { Book, Code, Target, ArrowRight } from 'lucide-react';

export default function Documentation() {
    return (
        <div className="space-y-6 max-w-5xl">
            <div>
                <h1 className="text-3xl font-bold text-slate-900 tracking-tight">API Documentation</h1>
                <p className="text-slate-500 text-sm mt-2">Learn how to interact with the SecureLoginBVS endpoints</p>
            </div>

            <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-8 border border-slate-200/60 shadow-sm space-y-8">

                <section>
                    <div className="flex items-center gap-2 text-indigo-600 mb-3">
                        <Target size={20} />
                        <h2 className="text-xl font-bold text-slate-900">Authentication Flow</h2>
                    </div>
                    <p className="text-slate-600 text-sm leading-relaxed mb-4">
                        The system uses JSON Web Tokens (JWT) for stateless authentication. Upon successful login (`POST /api/token/`), the server returns an `access` token (15 min lifespan) and sets a secure `HttpOnly` cookie containing the `refresh` token (7 days).
                    </p>
                    <div className="bg-slate-900 rounded-xl p-5 text-indigo-300 font-mono text-xs overflow-x-auto shadow-inner border border-slate-800">
                        Client {'->'} POST /api/token/ (Username & Password) {'->'} Server<br />
                        Server {'->'} Returns Access Token + Refresh Cookie {'->'} Client<br />
                        Client {'->'} GET /api/me/ (Header: Bearer AccessToken) {'->'} Server<br />
                        Server {'->'} Validates Token {'->'} Returns 200 OK Response
                    </div>
                </section>

                <section>
                    <div className="flex items-center gap-2 text-indigo-600 mb-3">
                        <Book size={20} />
                        <h2 className="text-xl font-bold text-slate-900">Available Endpoints</h2>
                    </div>

                    <div className="space-y-3">
                        <EndpointRow method="POST" path="/api/token/" desc="Obtain JWT access and refresh tokens" />
                        <EndpointRow method="POST" path="/api/token/refresh/" desc="Get new access token using refresh cookie" />
                        <EndpointRow method="GET" path="/api/me/" desc="Retrieve confirmed user identity details" auth />
                        <EndpointRow method="GET" path="/api/security/overview/" desc="View holistic security status (MFA, lockouts)" auth />
                        <EndpointRow method="GET" path="/api/security/logs/" desc="Audit logs for the current user history" auth />
                        <EndpointRow method="GET" path="/api/security/sessions/" desc="List all active device sessions" auth />
                        <EndpointRow method="POST" path="/api/security/mfa/enable/" desc="Toggle Email OTP Multi-Factor Auth" auth />
                    </div>
                </section>

            </div>
        </div>
    );
}

function EndpointRow({ method, path, desc, auth }) {
    const methodColors = {
        GET: 'bg-emerald-100 text-emerald-700 border-emerald-200',
        POST: 'bg-indigo-100 text-indigo-700 border-indigo-200',
        PUT: 'bg-amber-100 text-amber-700 border-amber-200',
        DELETE: 'bg-rose-100 text-rose-700 border-rose-200',
    };

    return (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl border border-slate-100 bg-slate-50 hover:bg-white transition-colors">
            <div className="flex items-center gap-3">
                <span className={`text-[10px] font-bold px-2 py-1 rounded border tracking-widest w-14 text-center ${methodColors[method]}`}>{method}</span>
                <code className="text-sm font-semibold text-slate-700 select-all">{path}</code>
                {auth && <LockIcon />}
            </div>
            <span className="text-xs text-slate-500 mt-2 sm:mt-0 font-medium">{desc}</span>
        </div>
    );
}

function LockIcon() {
    return <div className="p-1 rounded bg-slate-200 text-slate-500 opacity-70" title="Requires Authentication"><Code size={12} /></div>;
}
