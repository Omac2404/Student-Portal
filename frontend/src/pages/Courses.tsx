// ==========================================
// Courses Page - Professional Theme
// ==========================================

import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { UserRole, Course } from 'rbac-types';

export function Courses() {
    const { user, hasRole } = useAuth();
    const [courses, setCourses] = useState<Course[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [newCourse, setNewCourse] = useState({
        name: '',
        code: '',
        description: '',
        teacherId: '',
    });

    useEffect(() => {
        fetchCourses();
    }, []);

    const fetchCourses = async () => {
        try {
            const response = await fetch('/api/courses', {
                credentials: 'include',
            });
            const data = await response.json();
            if (data.success) {
                setCourses(data.data);
            } else {
                setError(data.error || 'Failed to fetch courses');
            }
        } catch {
            setError('Network error');
        } finally {
            setIsLoading(false);
        }
    };

    const handleCreateCourse = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const response = await fetch('/api/courses', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify(newCourse),
            });

            const data = await response.json();

            if (data.success) {
                setCourses([...courses, data.data]);
                setShowCreateModal(false);
                setNewCourse({ name: '', code: '', description: '', teacherId: '' });
            } else {
                setError(data.error || 'Failed to create course');
            }
        } catch {
            setError('Network error');
        }
    };

    const handleDeleteCourse = async (courseId: string) => {
        if (!confirm('Are you sure you want to delete this course?')) return;

        try {
            const response = await fetch(`/api/courses/${courseId}`, {
                method: 'DELETE',
                credentials: 'include',
            });

            const data = await response.json();

            if (data.success) {
                setCourses(courses.filter(c => c.id !== courseId));
            } else {
                setError(data.error || 'Failed to delete course');
            }
        } catch {
            setError('Network error');
        }
    };

    const isAdmin = hasRole(UserRole.ADMIN);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
            <div className="flex justify-between items-center page-header">
                <div>
                    <h1 className="page-title">Courses</h1>
                    <p className="page-subtitle">
                        {user?.role === UserRole.STUDENT
                            ? 'Your enrolled courses'
                            : user?.role === UserRole.TEACHER
                                ? 'Courses you are teaching'
                                : 'All courses in the system'}
                    </p>
                </div>
                {isAdmin && (
                    <button onClick={() => setShowCreateModal(true)} className="btn-primary">
                        + Add Course
                    </button>
                )}
            </div>

            {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700 mb-6 flex items-center justify-between">
                    <span>{error}</span>
                    <button onClick={() => setError(null)} className="text-red-500 hover:text-red-700 font-medium">Dismiss</button>
                </div>
            )}

            {courses.length === 0 ? (
                <div className="card p-12 text-center">
                    <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                        </svg>
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900 mb-2">No Courses</h3>
                    <p className="text-slate-500">There are no courses to display at the moment.</p>
                </div>
            ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {courses.map((course) => (
                        <div key={course.id} className="card p-6 hover:shadow-lg transition-shadow duration-200">
                            <div className="flex justify-between items-start mb-4">
                                <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600">
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                                    </svg>
                                </div>
                                {isAdmin && (
                                    <button
                                        onClick={() => handleDeleteCourse(course.id)}
                                        className="text-slate-400 hover:text-red-500 transition-colors"
                                        title="Delete course"
                                    >
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    </button>
                                )}
                            </div>
                            <h3 className="text-lg font-semibold text-slate-900 mb-1">{course.name}</h3>
                            <p className="text-blue-600 text-sm font-medium mb-3">{course.code}</p>
                            <p className="text-slate-600 text-sm mb-4 line-clamp-2">{course.description}</p>
                            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                                <span className="text-slate-500 text-sm">
                                    {course.studentIds?.length || 0} students
                                </span>
                                <span className="badge bg-emerald-100 text-emerald-700 border border-emerald-200">Active</span>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Create Course Modal */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="card p-6 w-full max-w-md animate-slide-up">
                        <h2 className="text-xl font-bold text-slate-900 mb-6">Create New Course</h2>
                        <form onSubmit={handleCreateCourse} className="space-y-4">
                            <div>
                                <label className="label">Course Name</label>
                                <input
                                    type="text"
                                    value={newCourse.name}
                                    onChange={(e) => setNewCourse({ ...newCourse, name: e.target.value })}
                                    className="input"
                                    placeholder="e.g., Introduction to Programming"
                                    required
                                />
                            </div>
                            <div>
                                <label className="label">Course Code</label>
                                <input
                                    type="text"
                                    value={newCourse.code}
                                    onChange={(e) => setNewCourse({ ...newCourse, code: e.target.value })}
                                    className="input"
                                    placeholder="e.g., CS101"
                                    required
                                />
                            </div>
                            <div>
                                <label className="label">Description</label>
                                <textarea
                                    value={newCourse.description}
                                    onChange={(e) => setNewCourse({ ...newCourse, description: e.target.value })}
                                    className="input min-h-[100px]"
                                    placeholder="Course description..."
                                    required
                                />
                            </div>
                            <div>
                                <label className="label">Teacher ID</label>
                                <input
                                    type="text"
                                    value={newCourse.teacherId}
                                    onChange={(e) => setNewCourse({ ...newCourse, teacherId: e.target.value })}
                                    className="input"
                                    placeholder="e.g., user-teacher-1"
                                    required
                                />
                            </div>
                            <div className="flex justify-end gap-3 pt-4">
                                <button type="button" onClick={() => setShowCreateModal(false)} className="btn-secondary">
                                    Cancel
                                </button>
                                <button type="submit" className="btn-primary">
                                    Create Course
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
