// ==========================================
// Login Page - Professional Theme
// ==========================================

import { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export function Login() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const { user, login, isLoading, error, clearError } = useAuth();
    const navigate = useNavigate();

    // Redirect if already logged in
    if (user) {
        return <Navigate to="/dashboard" replace />;
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        clearError();
        const success = await login(username, password);
        if (success) {
            navigate('/dashboard');
        }
    };

    const quickLogin = async (role: 'student' | 'teacher' | 'admin') => {
        const credentials = {
            student: { username: 'student1', password: 'student123' },
            teacher: { username: 'teacher1', password: 'teacher123' },
            admin: { username: 'admin1', password: 'admin123' },
        }[role];

        setUsername(credentials.username);
        setPassword(credentials.password);
        clearError();
        const success = await login(credentials.username, credentials.password);
        if (success) {
            navigate('/dashboard');
        }
    };

    return (
        <div className="min-h-screen bg-slate-100 flex">
            {/* Left Panel - Branding */}
            <div className="hidden lg:flex lg:w-1/2 bg-slate-900 items-center justify-center p-12">
                <div className="max-w-md text-center">
                    <div className="w-20 h-20 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-8 shadow-lg">
                        <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14zm-4 6v-7.5l4-2.222" />
                        </svg>
                    </div>
                    <h1 className="text-3xl font-bold text-white mb-4">Student Portal</h1>
                    <p className="text-slate-400 text-lg">
                        Access your courses, grades, and academic resources in one secure location.
                    </p>
                    <div className="mt-12 grid grid-cols-3 gap-6 text-center">
                        <div>
                            <div className="text-3xl font-bold text-white">500+</div>
                            <div className="text-slate-500 text-sm">Students</div>
                        </div>
                        <div>
                            <div className="text-3xl font-bold text-white">50+</div>
                            <div className="text-slate-500 text-sm">Courses</div>
                        </div>
                        <div>
                            <div className="text-3xl font-bold text-white">98%</div>
                            <div className="text-slate-500 text-sm">Satisfaction</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Panel - Login Form */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
                <div className="w-full max-w-md">
                    {/* Mobile Logo */}
                    <div className="lg:hidden text-center mb-8">
                        <div className="w-16 h-16 bg-blue-600 rounded-xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5z" />
                            </svg>
                        </div>
                        <h1 className="text-2xl font-bold text-slate-900">Student Portal</h1>
                    </div>

                    <div className="mb-8">
                        <h2 className="text-2xl font-bold text-slate-900">Welcome back</h2>
                        <p className="text-slate-500 mt-1">Please sign in to your account</p>
                    </div>

                    {/* Login Form */}
                    <form onSubmit={handleSubmit} className="space-y-5">
                        {error && (
                            <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700 text-sm animate-slide-up flex items-center gap-2">
                                <svg className="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                                </svg>
                                {error}
                            </div>
                        )}

                        <div>
                            <label htmlFor="username" className="label">Username</label>
                            <input
                                type="text"
                                id="username"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                className="input"
                                placeholder="Enter your username"
                                required
                                disabled={isLoading}
                            />
                        </div>

                        <div>
                            <label htmlFor="password" className="label">Password</label>
                            <input
                                type="password"
                                id="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="input"
                                placeholder="Enter your password"
                                required
                                disabled={isLoading}
                            />
                        </div>

                        <div className="flex items-center justify-between">
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input type="checkbox" className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
                                <span className="text-sm text-slate-600">Remember me</span>
                            </label>
                            <a href="#" className="text-sm text-blue-600 hover:text-blue-700 font-medium">
                                Forgot password?
                            </a>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="btn-primary w-full py-3 text-base"
                        >
                            {isLoading ? (
                                <span className="flex items-center justify-center gap-2">
                                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                    </svg>
                                    Signing in...
                                </span>
                            ) : (
                                'Sign In'
                            )}
                        </button>
                    </form>

                    {/* Quick Login (Demo) */}
                    <div className="mt-8 pt-6 border-t border-slate-200">
                        <p className="text-slate-400 text-xs text-center uppercase tracking-wide mb-4">Demo Quick Access</p>
                        <div className="grid grid-cols-3 gap-3">
                            <button
                                onClick={() => quickLogin('student')}
                                disabled={isLoading}
                                className="btn bg-blue-50 hover:bg-blue-100 text-blue-700 text-sm border border-blue-200"
                            >
                                Student
                            </button>
                            <button
                                onClick={() => quickLogin('teacher')}
                                disabled={isLoading}
                                className="btn bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-sm border border-emerald-200"
                            >
                                Teacher
                            </button>
                            <button
                                onClick={() => quickLogin('admin')}
                                disabled={isLoading}
                                className="btn bg-amber-50 hover:bg-amber-100 text-amber-700 text-sm border border-amber-200"
                            >
                                Admin
                            </button>
                        </div>
                    </div>

                    {/* Footer */}
                    <p className="text-center text-slate-400 text-xs mt-8">
                        © 2024 Student Portal. All rights reserved.
                    </p>
                </div>
            </div>
        </div>
    );
}
