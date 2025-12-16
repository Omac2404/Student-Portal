// ==========================================
// Navbar Component - Professional Theme
// ==========================================

import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { UserRole } from 'rbac-types';

export function Navbar() {
    const { user, logout, hasRole } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    const isActive = (path: string) => location.pathname === path;

    const navLinkClass = (path: string) =>
        isActive(path) ? 'nav-link-active' : 'nav-link';

    const getRoleBadge = () => {
        if (!user) return null;
        const badgeClass = {
            [UserRole.STUDENT]: 'badge-student',
            [UserRole.TEACHER]: 'badge-teacher',
            [UserRole.ADMIN]: 'badge-admin',
        }[user.role];

        return (
            <span className={badgeClass}>
                {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
            </span>
        );
    };

    return (
        <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16">
                    {/* Logo & Brand */}
                    <div className="flex items-center">
                        <Link to="/" className="flex items-center gap-3">
                            <div className="w-9 h-9 bg-blue-600 rounded-lg flex items-center justify-center shadow-sm">
                                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
                                </svg>
                            </div>
                            <span className="font-bold text-lg text-slate-900">Student Portal</span>
                        </Link>
                    </div>

                    {/* Navigation Links */}
                    <div className="hidden md:flex items-center gap-1">
                        <Link to="/dashboard" className={navLinkClass('/dashboard')}>
                            Dashboard
                        </Link>

                        <Link to="/grades" className={navLinkClass('/grades')}>
                            Grades
                        </Link>

                        <Link to="/courses" className={navLinkClass('/courses')}>
                            Courses
                        </Link>

                        <Link to="/assignments" className={navLinkClass('/assignments')}>
                            Assignments
                        </Link>

                        {/* Teacher/Admin: View All Students */}
                        {hasRole(UserRole.TEACHER, UserRole.ADMIN) && (
                            <Link to="/students" className={navLinkClass('/students')}>
                                Students
                            </Link>
                        )}

                        {/* Admin Only: User Management */}
                        {hasRole(UserRole.ADMIN) && (
                            <Link to="/users" className={navLinkClass('/users')}>
                                User Management
                            </Link>
                        )}
                    </div>

                    {/* User Menu */}
                    <div className="flex items-center gap-4">
                        {user && (
                            <>
                                <div className="hidden sm:flex items-center gap-3 pr-4 border-r border-slate-200">
                                    <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-semibold text-sm">
                                        {user.firstName.charAt(0)}{user.lastName.charAt(0)}
                                    </div>
                                    <div className="hidden lg:block">
                                        <p className="text-sm font-medium text-slate-700">
                                            {user.firstName} {user.lastName}
                                        </p>
                                        <div className="flex items-center gap-2">
                                            {getRoleBadge()}
                                        </div>
                                    </div>
                                </div>
                                <button
                                    onClick={handleLogout}
                                    className="flex items-center gap-2 text-slate-500 hover:text-slate-700 transition-colors"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                                    </svg>
                                    <span className="hidden sm:inline text-sm font-medium">Logout</span>
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
}
