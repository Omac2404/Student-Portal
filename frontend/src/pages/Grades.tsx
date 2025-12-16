// ==========================================
// Grades Page - Professional Theme
// ==========================================

import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { UserRole } from 'rbac-types';

interface Grade {
    id: string;
    studentId: string;
    assignmentId: string;
    courseId: string;
    score: number;
    feedback?: string;
    gradedBy: string;
    gradedAt: string;
    assignmentTitle?: string;
    courseName?: string;
    courseCode?: string;
}

export function Grades() {
    const { user, hasRole } = useAuth();
    const [grades, setGrades] = useState<Grade[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [editingGrade, setEditingGrade] = useState<string | null>(null);
    const [editScore, setEditScore] = useState<number>(0);
    const [editFeedback, setEditFeedback] = useState<string>('');

    useEffect(() => {
        fetchGrades();
    }, []);

    const fetchGrades = async () => {
        try {
            const response = await fetch('/api/grades', {
                credentials: 'include',
            });
            const data = await response.json();
            if (data.success) {
                setGrades(data.data);
            } else {
                setError(data.error || 'Failed to fetch grades');
            }
        } catch {
            setError('Network error');
        } finally {
            setIsLoading(false);
        }
    };

    const handleEdit = (grade: Grade) => {
        setEditingGrade(grade.id);
        setEditScore(grade.score);
        setEditFeedback(grade.feedback || '');
    };

    const handleSave = async (gradeId: string) => {
        try {
            const response = await fetch(`/api/grades/${gradeId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ score: editScore, feedback: editFeedback }),
            });

            const data = await response.json();

            if (data.success) {
                setGrades(grades.map(g => g.id === gradeId ? { ...g, score: editScore, feedback: editFeedback } : g));
                setEditingGrade(null);
            } else {
                setError(data.error || 'Failed to update grade');
            }
        } catch {
            setError('Network error');
        }
    };

    const handleCancel = () => {
        setEditingGrade(null);
        setEditScore(0);
        setEditFeedback('');
    };

    const canEditGrades = hasRole(UserRole.TEACHER, UserRole.ADMIN);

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
                <h1 className="page-title">Grades</h1>
                <p className="page-subtitle">
                    {user?.role === UserRole.STUDENT
                        ? 'View your grades and feedback'
                        : 'View and manage all student grades'}
                </p>
            </div>

            {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700 mb-6 flex items-center justify-between">
                    <span>{error}</span>
                    <button onClick={() => setError(null)} className="text-red-500 hover:text-red-700 font-medium">Dismiss</button>
                </div>
            )}

            {grades.length === 0 ? (
                <div className="card p-12 text-center">
                    <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                        </svg>
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900 mb-2">No Grades Yet</h3>
                    <p className="text-slate-500">There are no grades to display at the moment.</p>
                </div>
            ) : (
                <div className="card overflow-hidden">
                    <div className="table-container">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Course</th>
                                    <th>Assignment</th>
                                    <th>Score</th>
                                    <th>Feedback</th>
                                    {canEditGrades && <th className="text-right">Actions</th>}
                                </tr>
                            </thead>
                            <tbody>
                                {grades.map((grade) => (
                                    <tr key={grade.id}>
                                        <td>
                                            <div>
                                                <p className="font-medium text-slate-900">{grade.courseName}</p>
                                                <p className="text-slate-500 text-sm">{grade.courseCode}</p>
                                            </div>
                                        </td>
                                        <td className="text-slate-700">{grade.assignmentTitle}</td>
                                        <td>
                                            {editingGrade === grade.id ? (
                                                <input
                                                    type="number"
                                                    value={editScore}
                                                    onChange={(e) => setEditScore(Number(e.target.value))}
                                                    className="input w-20 py-2"
                                                    min="0"
                                                    max="150"
                                                />
                                            ) : (
                                                <span className={`font-bold ${grade.score >= 90 ? 'text-emerald-600' : grade.score >= 70 ? 'text-amber-600' : 'text-red-600'}`}>
                                                    {grade.score}
                                                </span>
                                            )}
                                        </td>
                                        <td>
                                            {editingGrade === grade.id ? (
                                                <input
                                                    type="text"
                                                    value={editFeedback}
                                                    onChange={(e) => setEditFeedback(e.target.value)}
                                                    className="input w-full max-w-xs py-2"
                                                    placeholder="Enter feedback"
                                                />
                                            ) : (
                                                <span className="text-slate-500">{grade.feedback || '-'}</span>
                                            )}
                                        </td>
                                        {canEditGrades && (
                                            <td className="text-right">
                                                {editingGrade === grade.id ? (
                                                    <div className="flex justify-end gap-2">
                                                        <button onClick={() => handleSave(grade.id)} className="btn-success text-sm px-3 py-1.5">
                                                            Save
                                                        </button>
                                                        <button onClick={handleCancel} className="btn-secondary text-sm px-3 py-1.5">
                                                            Cancel
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <button onClick={() => handleEdit(grade)} className="btn-primary text-sm px-3 py-1.5">
                                                        Edit
                                                    </button>
                                                )}
                                            </td>
                                        )}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Role Info */}
            {!canEditGrades && (
                <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-blue-700 text-sm flex items-center gap-2">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                        </svg>
                        As a student, you can view your grades but cannot edit them.
                    </p>
                </div>
            )}
        </div>
    );
}
