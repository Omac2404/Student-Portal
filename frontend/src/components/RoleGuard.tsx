// ==========================================
// RoleGuard Component - Protect UI elements based on role
// ==========================================

import { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { UserRole, Permission } from 'rbac-types';

interface RoleGuardProps {
    children: ReactNode;
    allowedRoles?: UserRole[];
    requiredPermission?: Permission;
    fallback?: ReactNode;
    redirectTo?: string;
}

/**
 * Component that conditionally renders children based on user role/permission.
 * Used to protect routes or hide UI elements.
 */
export function RoleGuard({
    children,
    allowedRoles,
    requiredPermission,
    fallback = null,
    redirectTo,
}: RoleGuardProps) {
    const { user, hasRole, hasPermission, isLoading } = useAuth();

    // Wait for auth check to complete
    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[200px]">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
            </div>
        );
    }

    // If not logged in and redirect specified, redirect
    if (!user && redirectTo) {
        return <Navigate to={redirectTo} replace />;
    }

    // If not logged in and no redirect, show nothing
    if (!user) {
        return <>{fallback}</>;
    }

    // Check role-based access
    if (allowedRoles && !hasRole(...allowedRoles)) {
        if (redirectTo) {
            return <Navigate to={redirectTo} replace />;
        }
        return <>{fallback}</>;
    }

    // Check permission-based access
    if (requiredPermission && !hasPermission(requiredPermission)) {
        if (redirectTo) {
            return <Navigate to={redirectTo} replace />;
        }
        return <>{fallback}</>;
    }

    // User has access
    return <>{children}</>;
}

/**
 * Wrapper for protecting entire routes.
 * Redirects unauthenticated users to login.
 */
interface ProtectedRouteProps {
    children: ReactNode;
    allowedRoles?: UserRole[];
}

export function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
    const { user, isLoading } = useAuth();

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto mb-4"></div>
                    <p className="text-white/60">Loading...</p>
                </div>
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
        return <Navigate to="/unauthorized" replace />;
    }

    return <>{children}</>;
}
