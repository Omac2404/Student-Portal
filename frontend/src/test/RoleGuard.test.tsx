// ==========================================
// RoleGuard Component Tests
// ==========================================

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { RoleGuard, ProtectedRoute } from '../components/RoleGuard';
import { UserRole } from 'rbac-types';

// Mock the AuthContext
const mockUseAuth = vi.fn();

vi.mock('../contexts/AuthContext', () => ({
    useAuth: () => mockUseAuth(),
}));

describe('RoleGuard', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('shows loading spinner while auth is loading', () => {
        mockUseAuth.mockReturnValue({
            user: null,
            isLoading: true,
            hasRole: () => false,
            hasPermission: () => false,
        });

        render(
            <MemoryRouter>
                <RoleGuard allowedRoles={[UserRole.ADMIN]}>
                    <div>Admin Content</div>
                </RoleGuard>
            </MemoryRouter>
        );

        expect(screen.queryByText('Admin Content')).not.toBeInTheDocument();
    });

    it('shows fallback when user is not logged in', () => {
        mockUseAuth.mockReturnValue({
            user: null,
            isLoading: false,
            hasRole: () => false,
            hasPermission: () => false,
        });

        render(
            <MemoryRouter>
                <RoleGuard allowedRoles={[UserRole.ADMIN]} fallback={<div>Please login</div>}>
                    <div>Admin Content</div>
                </RoleGuard>
            </MemoryRouter>
        );

        expect(screen.getByText('Please login')).toBeInTheDocument();
        expect(screen.queryByText('Admin Content')).not.toBeInTheDocument();
    });

    it('shows content when user has required role', () => {
        mockUseAuth.mockReturnValue({
            user: { id: '1', role: UserRole.ADMIN },
            isLoading: false,
            hasRole: (...roles: UserRole[]) => roles.includes(UserRole.ADMIN),
            hasPermission: () => true,
        });

        render(
            <MemoryRouter>
                <RoleGuard allowedRoles={[UserRole.ADMIN]}>
                    <div>Admin Content</div>
                </RoleGuard>
            </MemoryRouter>
        );

        expect(screen.getByText('Admin Content')).toBeInTheDocument();
    });

    it('hides content when user lacks required role', () => {
        mockUseAuth.mockReturnValue({
            user: { id: '1', role: UserRole.STUDENT },
            isLoading: false,
            hasRole: (...roles: UserRole[]) => roles.includes(UserRole.STUDENT),
            hasPermission: () => false,
        });

        render(
            <MemoryRouter>
                <RoleGuard allowedRoles={[UserRole.ADMIN]} fallback={<div>Access Denied</div>}>
                    <div>Admin Content</div>
                </RoleGuard>
            </MemoryRouter>
        );

        expect(screen.getByText('Access Denied')).toBeInTheDocument();
        expect(screen.queryByText('Admin Content')).not.toBeInTheDocument();
    });

    it('allows multiple roles', () => {
        mockUseAuth.mockReturnValue({
            user: { id: '1', role: UserRole.TEACHER },
            isLoading: false,
            hasRole: (...roles: UserRole[]) => roles.includes(UserRole.TEACHER),
            hasPermission: () => true,
        });

        render(
            <MemoryRouter>
                <RoleGuard allowedRoles={[UserRole.TEACHER, UserRole.ADMIN]}>
                    <div>Teacher or Admin Content</div>
                </RoleGuard>
            </MemoryRouter>
        );

        expect(screen.getByText('Teacher or Admin Content')).toBeInTheDocument();
    });
});

describe('ProtectedRoute', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('shows loading while checking auth', () => {
        mockUseAuth.mockReturnValue({
            user: null,
            isLoading: true,
        });

        render(
            <MemoryRouter>
                <ProtectedRoute>
                    <div>Protected Content</div>
                </ProtectedRoute>
            </MemoryRouter>
        );

        expect(screen.getByText('Loading...')).toBeInTheDocument();
        expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
    });

    it('shows content when user is authenticated', () => {
        mockUseAuth.mockReturnValue({
            user: { id: '1', role: UserRole.STUDENT },
            isLoading: false,
        });

        render(
            <MemoryRouter>
                <ProtectedRoute>
                    <div>Protected Content</div>
                </ProtectedRoute>
            </MemoryRouter>
        );

        expect(screen.getByText('Protected Content')).toBeInTheDocument();
    });

    it('shows content when user has allowed role', () => {
        mockUseAuth.mockReturnValue({
            user: { id: '1', role: UserRole.ADMIN },
            isLoading: false,
        });

        render(
            <MemoryRouter>
                <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
                    <div>Admin Only Content</div>
                </ProtectedRoute>
            </MemoryRouter>
        );

        expect(screen.getByText('Admin Only Content')).toBeInTheDocument();
    });
});
