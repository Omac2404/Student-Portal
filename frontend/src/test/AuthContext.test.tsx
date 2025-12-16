// ==========================================
// AuthContext Tests
// ==========================================

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuthProvider, useAuth } from '../contexts/AuthContext';
import { UserRole, Permission } from 'rbac-types';

// Mock fetch
const mockFetch = vi.fn();
global.fetch = mockFetch;

// Test component that uses the auth context
function TestComponent() {
    const { user, isLoading, error, login, logout, hasRole, hasPermission } = useAuth();

    return (
        <div>
            <div data-testid="loading">{isLoading ? 'Loading' : 'Ready'}</div>
            <div data-testid="error">{error || 'No Error'}</div>
            <div data-testid="user">{user ? user.username : 'No User'}</div>
            <div data-testid="role">{user ? user.role : 'No Role'}</div>
            <div data-testid="hasStudentRole">{hasRole(UserRole.STUDENT) ? 'Yes' : 'No'}</div>
            <div data-testid="hasAdminRole">{hasRole(UserRole.ADMIN) ? 'Yes' : 'No'}</div>
            <div data-testid="hasViewGrades">{hasPermission(Permission.VIEW_OWN_GRADES) ? 'Yes' : 'No'}</div>
            <button onClick={() => login('testuser', 'password')}>Login</button>
            <button onClick={() => logout()}>Logout</button>
        </div>
    );
}

describe('AuthContext', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('starts with loading state and checks auth', async () => {
        mockFetch.mockResolvedValueOnce({
            ok: false,
            json: async () => ({ success: false }),
        });

        render(
            <AuthProvider>
                <TestComponent />
            </AuthProvider>
        );

        await waitFor(() => {
            expect(screen.getByTestId('loading')).toHaveTextContent('Ready');
        });

        expect(screen.getByTestId('user')).toHaveTextContent('No User');
    });

    it('loads existing session on mount', async () => {
        const mockUser = {
            id: '1',
            username: 'student1',
            role: UserRole.STUDENT,
            firstName: 'Test',
            lastName: 'Student',
            email: 'test@test.com',
            createdAt: new Date().toISOString(),
        };

        mockFetch.mockResolvedValueOnce({
            ok: true,
            json: async () => ({ success: true, data: mockUser }),
        });

        render(
            <AuthProvider>
                <TestComponent />
            </AuthProvider>
        );

        await waitFor(() => {
            expect(screen.getByTestId('user')).toHaveTextContent('student1');
        });
    });

    it('login sets user on success', async () => {
        const mockUser = {
            id: '1',
            username: 'testuser',
            role: UserRole.TEACHER,
            firstName: 'Test',
            lastName: 'Teacher',
            email: 'test@test.com',
            createdAt: new Date().toISOString(),
        };

        mockFetch.mockResolvedValueOnce({
            ok: false,
            json: async () => ({ success: false }),
        });

        mockFetch.mockResolvedValueOnce({
            ok: true,
            json: async () => ({ success: true, user: mockUser }),
        });

        render(
            <AuthProvider>
                <TestComponent />
            </AuthProvider>
        );

        await waitFor(() => {
            expect(screen.getByTestId('loading')).toHaveTextContent('Ready');
        });

        const user = userEvent.setup();
        await user.click(screen.getByText('Login'));

        await waitFor(() => {
            expect(screen.getByTestId('user')).toHaveTextContent('testuser');
            expect(screen.getByTestId('role')).toHaveTextContent('teacher');
        });
    });

    it('login shows error on failure', async () => {
        mockFetch.mockResolvedValueOnce({
            ok: false,
            json: async () => ({ success: false }),
        });

        mockFetch.mockResolvedValueOnce({
            ok: true,
            json: async () => ({ success: false, message: 'Invalid credentials' }),
        });

        render(
            <AuthProvider>
                <TestComponent />
            </AuthProvider>
        );

        await waitFor(() => {
            expect(screen.getByTestId('loading')).toHaveTextContent('Ready');
        });

        const user = userEvent.setup();
        await user.click(screen.getByText('Login'));

        await waitFor(() => {
            expect(screen.getByTestId('error')).toHaveTextContent('Invalid credentials');
        });
    });

    it('logout clears user', async () => {
        const mockUser = {
            id: '1',
            username: 'student1',
            role: UserRole.STUDENT,
            firstName: 'Test',
            lastName: 'Student',
            email: 'test@test.com',
            createdAt: new Date().toISOString(),
        };

        mockFetch.mockResolvedValueOnce({
            ok: true,
            json: async () => ({ success: true, data: mockUser }),
        });

        mockFetch.mockResolvedValueOnce({
            ok: true,
            json: async () => ({ success: true }),
        });

        render(
            <AuthProvider>
                <TestComponent />
            </AuthProvider>
        );

        await waitFor(() => {
            expect(screen.getByTestId('user')).toHaveTextContent('student1');
        });

        const user = userEvent.setup();
        await user.click(screen.getByText('Logout'));

        await waitFor(() => {
            expect(screen.getByTestId('user')).toHaveTextContent('No User');
        });
    });

    it('hasRole returns correct values', async () => {
        const mockUser = {
            id: '1',
            username: 'student1',
            role: UserRole.STUDENT,
            firstName: 'Test',
            lastName: 'Student',
            email: 'test@test.com',
            createdAt: new Date().toISOString(),
        };

        mockFetch.mockResolvedValueOnce({
            ok: true,
            json: async () => ({ success: true, data: mockUser }),
        });

        render(
            <AuthProvider>
                <TestComponent />
            </AuthProvider>
        );

        await waitFor(() => {
            expect(screen.getByTestId('hasStudentRole')).toHaveTextContent('Yes');
            expect(screen.getByTestId('hasAdminRole')).toHaveTextContent('No');
        });
    });

    it('hasPermission returns correct values', async () => {
        const mockUser = {
            id: '1',
            username: 'student1',
            role: UserRole.STUDENT,
            firstName: 'Test',
            lastName: 'Student',
            email: 'test@test.com',
            createdAt: new Date().toISOString(),
        };

        mockFetch.mockResolvedValueOnce({
            ok: true,
            json: async () => ({ success: true, data: mockUser }),
        });

        render(
            <AuthProvider>
                <TestComponent />
            </AuthProvider>
        );

        await waitFor(() => {
            expect(screen.getByTestId('hasViewGrades')).toHaveTextContent('Yes');
        });
    });
});
