// ==========================================
// Dashboard Page - Professional Theme
// ==========================================

import { useAuth } from '../contexts/AuthContext';
import { UserRole } from 'rbac-types';
import { Link } from 'react-router-dom';

export function Dashboard() {
    const { user, hasRole } = useAuth();

    if (!user) return null;

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
            {/* Welcome Section */}
            <div className="page-header">
                <h1 className="page-title">Welcome back, {user.firstName}!</h1>
                <p className="page-subtitle">
                    Here's an overview of your academic dashboard
                </p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <StatCard
                    title="My Courses"
                    value="2"
                    icon={<CourseIcon />}
                    color="blue"
                />
                <StatCard
                    title="Assignments"
                    value="3"
                    icon={<AssignmentIcon />}
                    color="emerald"
                />
                <StatCard
                    title="Average Grade"
                    value="A"
                    icon={<GradeIcon />}
                    color="amber"
                />
                {hasRole(UserRole.TEACHER, UserRole.ADMIN) && (
                    <StatCard
                        title="Students"
                        value="15"
                        icon={<UsersIcon />}
                        color="purple"
                    />
                )}
            </div>

            {/* Quick Actions */}
            <div className="card p-6 mb-8">
                <h2 className="text-lg font-semibold text-slate-900 mb-4">Quick Actions</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <QuickAction to="/grades" icon={<GradeIcon />} label="View Grades" />
                    <QuickAction to="/courses" icon={<CourseIcon />} label="My Courses" />
                    <QuickAction to="/assignments" icon={<AssignmentIcon />} label="Assignments" />
                    {hasRole(UserRole.ADMIN) && (
                        <QuickAction to="/users" icon={<UsersIcon />} label="Manage Users" />
                    )}
                </div>
            </div>

            {/* Role-specific content */}
            {user.role === UserRole.STUDENT && <StudentDashboard />}
            {user.role === UserRole.TEACHER && <TeacherDashboard />}
            {user.role === UserRole.ADMIN && <AdminDashboard />}
        </div>
    );
}

// Icons
function CourseIcon() {
    return (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
    );
}

function AssignmentIcon() {
    return (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
        </svg>
    );
}

function GradeIcon() {
    return (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
    );
}

function UsersIcon() {
    return (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
    );
}

function StatCard({ title, value, icon, color }: { title: string; value: string; icon: React.ReactNode; color: string }) {
    const colorClasses = {
        blue: 'bg-blue-50 text-blue-600',
        emerald: 'bg-emerald-50 text-emerald-600',
        amber: 'bg-amber-50 text-amber-600',
        purple: 'bg-purple-50 text-purple-600',
    }[color] || 'bg-slate-50 text-slate-600';

    return (
        <div className="card p-6">
            <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${colorClasses}`}>
                    {icon}
                </div>
                <div>
                    <p className="text-sm text-slate-500">{title}</p>
                    <p className="text-2xl font-bold text-slate-900">{value}</p>
                </div>
            </div>
        </div>
    );
}

function QuickAction({ to, icon, label }: { to: string; icon: React.ReactNode; label: string }) {
    return (
        <Link
            to={to}
            className="flex flex-col items-center justify-center p-4 rounded-lg bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-200 transition-all duration-200 group"
        >
            <div className="text-slate-400 group-hover:text-blue-600 mb-2 transition-colors">
                {icon}
            </div>
            <span className="text-slate-600 group-hover:text-blue-700 text-sm font-medium transition-colors">{label}</span>
        </Link>
    );
}

function StudentDashboard() {
    return (
        <div className="card p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                <CourseIcon />
                My Enrolled Courses
            </h2>
            <div className="space-y-3">
                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-200">
                    <div>
                        <p className="font-medium text-slate-900">CS101 - Intro to Computer Science</p>
                        <p className="text-slate-500 text-sm">Dr. Sarah Smith</p>
                    </div>
                    <span className="badge-student">Enrolled</span>
                </div>
                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-200">
                    <div>
                        <p className="font-medium text-slate-900">CS201 - Data Structures</p>
                        <p className="text-slate-500 text-sm">Dr. Sarah Smith</p>
                    </div>
                    <span className="badge-student">Enrolled</span>
                </div>
            </div>
        </div>
    );
}

function TeacherDashboard() {
    return (
        <div className="card p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Teaching Overview</h2>
            <div className="grid md:grid-cols-2 gap-4">
                <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                    <p className="text-slate-500 text-sm mb-1">Courses Teaching</p>
                    <p className="text-2xl font-bold text-slate-900">2</p>
                </div>
                <div className="p-4 bg-amber-50 rounded-lg border border-amber-200">
                    <p className="text-amber-700 text-sm mb-1">Pending Grades</p>
                    <p className="text-2xl font-bold text-amber-700">5</p>
                </div>
            </div>
            <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-blue-700 text-sm flex items-center gap-2">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                    </svg>
                    You can view and edit grades for all students in your courses.
                </p>
            </div>
        </div>
    );
}

function AdminDashboard() {
    return (
        <div className="card p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">System Overview</h2>
            <div className="grid md:grid-cols-3 gap-4">
                <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                    <p className="text-slate-500 text-sm mb-1">Total Users</p>
                    <p className="text-2xl font-bold text-slate-900">4</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                    <p className="text-slate-500 text-sm mb-1">Total Courses</p>
                    <p className="text-2xl font-bold text-slate-900">2</p>
                </div>
                <div className="p-4 bg-emerald-50 rounded-lg border border-emerald-200">
                    <p className="text-emerald-700 text-sm mb-1">System Status</p>
                    <p className="text-2xl font-bold text-emerald-700">Active</p>
                </div>
            </div>
            <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-lg">
                <p className="text-amber-700 text-sm flex items-center gap-2">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                    </svg>
                    You have full administrative access to manage users, courses, and grades.
                </p>
            </div>
        </div>
    );
}
