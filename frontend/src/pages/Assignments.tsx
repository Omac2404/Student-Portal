// ==========================================
// Assignments Page - Professional Theme
// ==========================================

import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { UserRole } from 'rbac-types';

interface Assignment {
    id: string;
    courseId: string;
    title: string;
    description: string;
    dueDate: string;
    maxScore: number;
    courseName?: string;
    courseCode?: string;
}

export function Assignments() {
    const { user } = useAuth();
    const [assignments, setAssignments] = useState<Assignment[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        fetchAssignments();
    }, []);

    const fetchAssignments = async () => {
        try {
            const response = await fetch('/api/assignments', {
                credentials: 'include',
            });
            const data = await response.json();
            if (data.success) {
                setAssignments(data.data);
            } else {
                setError(data.error || 'Failed to fetch assignments');
            }
        } catch {
            setError('Network error');
        } finally {
            setIsLoading(false);
        }
    };

    const isOverdue = (dueDate: string) => new Date(dueDate) < new Date();
    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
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
                <h1 className="page-title">Assignments</h1>
                <p className="page-subtitle">
                    {user?.role === UserRole.STUDENT
                        ? 'Your assignments across all enrolled courses'
                        : 'All assignments in the system'}
                </p>
            </div>

            {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700 mb-6 flex items-center justify-between">
                    <span>{error}</span>
                    <button onClick={() => setError(null)} className="text-red-500 hover:text-red-700 font-medium">Dismiss</button>
                </div>
            )}

            {assignments.length === 0 ? (
                <div className="card p-12 text-center">
                    <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                        </svg>
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900 mb-2">No Assignments</h3>
                    <p className="text-slate-500">There are no assignments to display at the moment.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {assignments.map((assignment) => (
                        <div key={assignment.id} className="card p-6 hover:shadow-md transition-shadow duration-200">
                            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                                <div className="flex items-start gap-4">
                                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${isOverdue(assignment.dueDate)
                                            ? 'bg-red-100 text-red-600'
                                            : 'bg-emerald-100 text-emerald-600'
                                        }`}>
                                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                                        </svg>
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-semibold text-slate-900">{assignment.title}</h3>
                                        <p className="text-blue-600 text-sm font-medium">{assignment.courseName} ({assignment.courseCode})</p>
                                        <p className="text-slate-500 text-sm mt-1 line-clamp-1">{assignment.description}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-6 ml-16 md:ml-0">
                                    <div className="text-center">
                                        <p className="text-slate-400 text-xs uppercase font-medium">Max Score</p>
                                        <p className="text-slate-900 font-semibold">{assignment.maxScore}</p>
                                    </div>
                                    <div className="text-center">
                                        <p className="text-slate-400 text-xs uppercase font-medium">Due Date</p>
                                        <p className={`font-semibold ${isOverdue(assignment.dueDate) ? 'text-red-600' : 'text-emerald-600'}`}>
                                            {formatDate(assignment.dueDate)}
                                        </p>
                                    </div>
                                    <div>
                                        {isOverdue(assignment.dueDate) ? (
                                            <span className="badge bg-red-100 text-red-700 border border-red-200">
                                                Past Due
                                            </span>
                                        ) : (
                                            <span className="badge bg-emerald-100 text-emerald-700 border border-emerald-200">
                                                Active
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
