// ==========================================
// Unauthorized Page - Professional Theme
// ==========================================

import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export function Unauthorized() {
    const { user } = useAuth();

    return (
        <div className="min-h-[60vh] flex items-center justify-center">
            <div className="text-center animate-fade-in">
                <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <svg className="w-10 h-10 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                </div>
                <h1 className="text-2xl font-bold text-slate-900 mb-4">Access Denied</h1>
                <p className="text-slate-600 mb-8 max-w-md mx-auto">
                    You don't have permission to access this page.
                    {user && (
                        <span> Your current role is <strong className="text-blue-600">{user.role}</strong>.</span>
                    )}
                </p>
                <div className="flex justify-center gap-4">
                    <Link to="/dashboard" className="btn-primary">
                        Go to Dashboard
                    </Link>
                    <Link to="/" className="btn-secondary">
                        Back to Home
                    </Link>
                </div>
            </div>
        </div>
    );
}
