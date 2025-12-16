// ==========================================
// Students Page (Teacher/Admin View) - Professional Theme
// ==========================================

import { useState, useEffect } from 'react';
import { SafeUser, UserRole } from 'rbac-types';

export function Students() {
    const [users, setUsers] = useState<SafeUser[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        fetchStudents();
    }, []);

    const fetchStudents = async () => {
        try {
            const response = await fetch('/api/users', {
                credentials: 'include',
            });
            const data = await response.json();
            if (data.success) {
                // Filter to show only students
                const students = data.data.filter((u: SafeUser) => u.role === UserRole.STUDENT);
                setUsers(students);
            } else {
                setError(data.error || 'Failed to fetch students');
            }
        } catch {
            setError('Network error');
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
            <div className="page-header">
                <h1 className="page-title">Students</h1>
                <p className="page-subtitle">View all students in the system</p>
            </div>

            {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700 mb-6 flex items-center justify-between">
                    <span>{error}</span>
                    <button onClick={() => setError(null)} className="text-red-500 hover:text-red-700 font-medium">Dismiss</button>
                </div>
            )}

            {users.length === 0 ? (
                <div className="card p-12 text-center">
                    <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                        </svg>
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900 mb-2">No Students</h3>
                    <p className="text-slate-500">There are no students in the system.</p>
                </div>
            ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {users.map((student) => (
                        <div key={student.id} className="card p-6 hover:shadow-lg transition-shadow duration-200">
                            <div className="flex items-center gap-4 mb-4">
                                <div className="w-14 h-14 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-bold text-xl">
                                    {student.firstName.charAt(0)}{student.lastName.charAt(0)}
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold text-slate-900">
                                        {student.firstName} {student.lastName}
                                    </h3>
                                    <p className="text-slate-500 text-sm">@{student.username}</p>
                                </div>
                            </div>
                            <div className="space-y-2 pt-4 border-t border-slate-100">
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-500">Email</span>
                                    <span className="text-slate-700">{student.email}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-500">Joined</span>
                                    <span className="text-slate-700">
                                        {new Date(student.createdAt).toLocaleDateString()}
                                    </span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
