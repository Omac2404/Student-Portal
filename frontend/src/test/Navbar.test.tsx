// ==========================================
// Navbar Component Tests
// ==========================================

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { UserRole } from 'rbac-types';

// Mock the AuthContext
const mockUseAuth = vi.fn();
const mockNavigate = vi.fn();

vi.mock('../contexts/AuthContext', () => ({
    useAuth: () => mockUseAuth(),
}));

vi.mock('react-router-dom', async () => {
    const actual = await vi.importActual('react-router-dom');
    return {
        ...actual,
        useNavigate: () => mockNavigate,
    };
});

describe('Navbar', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    const createMockAuth = (role: UserRole) => ({
        user: {
            id: '1',
            username: 'testuser',
            role,
            firstName: 'Test',
            lastName: 'User',
            email: 'test@test.com',
            createdAt: new Date(),
        },
        logout: vi.fn(),
        hasRole: (...roles: UserRole[]) => roles.includes(role),
    });

    describe('Student Navigation', () => {
        it('shows basic navigation links for student', () => {
            mockUseAuth.mockReturnValue(createMockAuth(UserRole.STUDENT));

            render(
                <MemoryRouter>
                    <Navbar />
                </MemoryRouter>
            );

            expect(screen.getByText('Dashboard')).toBeInTheDocument();
            expect(screen.getByText('Grades')).toBeInTheDocument();
            expect(screen.getByText('Courses')).toBeInTheDocument();
            expect(screen.getByText('Assignments')).toBeInTheDocument();
        });

        it('hides Students link for student', () => {
            mockUseAuth.mockReturnValue(createMockAuth(UserRole.STUDENT));

            render(
                <MemoryRouter>
                    <Navbar />
                </MemoryRouter>
            );

            expect(screen.queryByText('Students')).not.toBeInTheDocument();
        });

        it('hides User Management link for student', () => {
            mockUseAuth.mockReturnValue(createMockAuth(UserRole.STUDENT));

            render(
                <MemoryRouter>
                    <Navbar />
                </MemoryRouter>
            );

            expect(screen.queryByText('User Management')).not.toBeInTheDocument();
        });

        it('shows student role badge', () => {
            mockUseAuth.mockReturnValue(createMockAuth(UserRole.STUDENT));

            render(
                <MemoryRouter>
                    <Navbar />
                </MemoryRouter>
            );

            expect(screen.getByText('Student')).toBeInTheDocument();
        });
    });

    describe('Teacher Navigation', () => {
        it('shows Students link for teacher', () => {
            mockUseAuth.mockReturnValue(createMockAuth(UserRole.TEACHER));

            render(
                <MemoryRouter>
                    <Navbar />
                </MemoryRouter>
            );

            expect(screen.getByText('Students')).toBeInTheDocument();
        });

        it('hides User Management link for teacher', () => {
            mockUseAuth.mockReturnValue(createMockAuth(UserRole.TEACHER));

            render(
                <MemoryRouter>
                    <Navbar />
                </MemoryRouter>
            );

            expect(screen.queryByText('User Management')).not.toBeInTheDocument();
        });

        it('shows teacher role badge', () => {
            mockUseAuth.mockReturnValue(createMockAuth(UserRole.TEACHER));

            render(
                <MemoryRouter>
                    <Navbar />
                </MemoryRouter>
            );

            expect(screen.getByText('Teacher')).toBeInTheDocument();
        });
    });

    describe('Admin Navigation', () => {
        it('shows all navigation links for admin', () => {
            mockUseAuth.mockReturnValue(createMockAuth(UserRole.ADMIN));

            render(
                <MemoryRouter>
                    <Navbar />
                </MemoryRouter>
            );

            expect(screen.getByText('Dashboard')).toBeInTheDocument();
            expect(screen.getByText('Grades')).toBeInTheDocument();
            expect(screen.getByText('Courses')).toBeInTheDocument();
            expect(screen.getByText('Assignments')).toBeInTheDocument();
            expect(screen.getByText('Students')).toBeInTheDocument();
            expect(screen.getByText('User Management')).toBeInTheDocument();
        });

        it('shows admin role badge', () => {
            mockUseAuth.mockReturnValue(createMockAuth(UserRole.ADMIN));

            render(
                <MemoryRouter>
                    <Navbar />
                </MemoryRouter>
            );

            expect(screen.getByText('Admin')).toBeInTheDocument();
        });
    });

    describe('User Info', () => {
        it('displays user name', () => {
            mockUseAuth.mockReturnValue(createMockAuth(UserRole.STUDENT));

            render(
                <MemoryRouter>
                    <Navbar />
                </MemoryRouter>
            );

            expect(screen.getByText('Test User')).toBeInTheDocument();
        });

        it('shows logout button', () => {
            mockUseAuth.mockReturnValue(createMockAuth(UserRole.STUDENT));

            render(
                <MemoryRouter>
                    <Navbar />
                </MemoryRouter>
            );

            expect(screen.getByText('Logout')).toBeInTheDocument();
        });
    });
});
