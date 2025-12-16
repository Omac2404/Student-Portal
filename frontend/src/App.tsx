// ==========================================
// App Component - Main Router
// ==========================================

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { Navbar } from './components/Navbar';
import { ProtectedRoute } from './components/RoleGuard';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { Grades } from './pages/Grades';
import { UserManagement } from './pages/UserManagement';
import { Courses } from './pages/Courses';
import { Assignments } from './pages/Assignments';
import { Students } from './pages/Students';
import { Unauthorized } from './pages/Unauthorized';
import { UserRole } from 'rbac-types';

function AppLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="min-h-screen">
            <Navbar />
            <main>{children}</main>
        </div>
    );
}

function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>
                    {/* Public routes */}
                    <Route path="/login" element={<Login />} />
                    <Route path="/unauthorized" element={
                        <AppLayout><Unauthorized /></AppLayout>
                    } />

                    {/* Protected routes */}
                    <Route path="/" element={<Navigate to="/dashboard" replace />} />

                    <Route path="/dashboard" element={
                        <ProtectedRoute>
                            <AppLayout><Dashboard /></AppLayout>
                        </ProtectedRoute>
                    } />

                    <Route path="/grades" element={
                        <ProtectedRoute>
                            <AppLayout><Grades /></AppLayout>
                        </ProtectedRoute>
                    } />

                    <Route path="/courses" element={
                        <ProtectedRoute>
                            <AppLayout><Courses /></AppLayout>
                        </ProtectedRoute>
                    } />

                    <Route path="/assignments" element={
                        <ProtectedRoute>
                            <AppLayout><Assignments /></AppLayout>
                        </ProtectedRoute>
                    } />

                    {/* Teacher/Admin only */}
                    <Route path="/students" element={
                        <ProtectedRoute allowedRoles={[UserRole.TEACHER, UserRole.ADMIN]}>
                            <AppLayout><Students /></AppLayout>
                        </ProtectedRoute>
                    } />

                    {/* Admin only */}
                    <Route path="/users" element={
                        <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
                            <AppLayout><UserManagement /></AppLayout>
                        </ProtectedRoute>
                    } />

                    {/* Fallback */}
                    <Route path="*" element={<Navigate to="/dashboard" replace />} />
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
}

export default App;
