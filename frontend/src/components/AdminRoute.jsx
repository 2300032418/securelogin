import { useState, useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import api from '../api';

export default function AdminRoute({ children }) {
    const [isAdmin, setIsAdmin] = useState(null);
    const location = useLocation();

    useEffect(() => {
        const checkAdmin = async () => {
            try {
                const token = localStorage.getItem('access');
                if (!token) {
                    setIsAdmin(false);
                    return;
                }

                // We can hit an admin endpoint to verify OR decoding the JWT
                // In our app we'll hit /api/auth/admin/users/ to check if they have access
                await api.get('auth/admin/users/');
                setIsAdmin(true);
            } catch (err) {
                setIsAdmin(false);
            }
        };
        checkAdmin();
    }, []);

    if (isAdmin === null) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#f8fafc]">
                <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
            </div>
        );
    }

    if (!isAdmin) {
        return <Navigate to="/dashboard" replace />;
    }

    return children;
}
