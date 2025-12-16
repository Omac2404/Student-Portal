// ==========================================
// Auth Middleware Tests
// ==========================================

import { Request, Response, NextFunction } from 'express';
import { requireAuth, checkRole, hasRole } from '../../middleware/auth';
import { UserRole, SafeUser } from 'rbac-types';

// Mock request, response, and next function
const mockResponse = () => {
    const res: Partial<Response> = {};
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    return res as Response;
};

const mockNext: NextFunction = jest.fn();

describe('Auth Middleware', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('requireAuth', () => {
        it('should return 401 if no session exists', () => {
            const req = { session: {} } as Request;
            const res = mockResponse();

            requireAuth(req, res, mockNext);

            expect(res.status).toHaveBeenCalledWith(401);
            expect(res.json).toHaveBeenCalledWith({
                success: false,
                error: 'Authentication required. Please log in.',
            });
            expect(mockNext).not.toHaveBeenCalled();
        });

        it('should return 401 if session has no user', () => {
            const req = { session: { user: undefined } } as Request;
            const res = mockResponse();

            requireAuth(req, res, mockNext);

            expect(res.status).toHaveBeenCalledWith(401);
            expect(mockNext).not.toHaveBeenCalled();
        });

        it('should call next and attach user if authenticated', () => {
            const mockUser: SafeUser = {
                id: 'test-user',
                username: 'testuser',
                role: UserRole.STUDENT,
                firstName: 'Test',
                lastName: 'User',
                email: 'test@test.com',
                createdAt: new Date(),
            };

            const req = { session: { user: mockUser } } as unknown as Request;
            const res = mockResponse();

            requireAuth(req, res, mockNext);

            expect(mockNext).toHaveBeenCalled();
            expect(req.user).toEqual(mockUser);
            expect(res.status).not.toHaveBeenCalled();
        });
    });

    describe('checkRole', () => {
        const createAuthenticatedRequest = (role: UserRole): Request => {
            const user: SafeUser = {
                id: 'test-user',
                username: 'testuser',
                role,
                firstName: 'Test',
                lastName: 'User',
                email: 'test@test.com',
                createdAt: new Date(),
            };
            return { user, session: { user } } as unknown as Request;
        };

        it('should return 401 if user is not attached to request', () => {
            const req = { user: undefined } as Request;
            const res = mockResponse();
            const middleware = checkRole(UserRole.ADMIN);

            middleware(req, res, mockNext);

            expect(res.status).toHaveBeenCalledWith(401);
            expect(res.json).toHaveBeenCalledWith({
                success: false,
                error: 'Authentication required. Please log in.',
            });
            expect(mockNext).not.toHaveBeenCalled();
        });

        it('should return 403 if user role is not in allowed roles', () => {
            const req = createAuthenticatedRequest(UserRole.STUDENT);
            const res = mockResponse();
            const middleware = checkRole(UserRole.ADMIN);

            middleware(req, res, mockNext);

            expect(res.status).toHaveBeenCalledWith(403);
            expect(res.json).toHaveBeenCalledWith({
                success: false,
                error: expect.stringContaining('Access denied'),
            });
            expect(mockNext).not.toHaveBeenCalled();
        });

        it('should allow access if user role matches single allowed role', () => {
            const req = createAuthenticatedRequest(UserRole.ADMIN);
            const res = mockResponse();
            const middleware = checkRole(UserRole.ADMIN);

            middleware(req, res, mockNext);

            expect(mockNext).toHaveBeenCalled();
            expect(res.status).not.toHaveBeenCalled();
        });

        it('should allow access if user role matches one of multiple allowed roles', () => {
            const req = createAuthenticatedRequest(UserRole.TEACHER);
            const res = mockResponse();
            const middleware = checkRole(UserRole.TEACHER, UserRole.ADMIN);

            middleware(req, res, mockNext);

            expect(mockNext).toHaveBeenCalled();
            expect(res.status).not.toHaveBeenCalled();
        });

        it('should block student from teacher/admin only routes', () => {
            const req = createAuthenticatedRequest(UserRole.STUDENT);
            const res = mockResponse();
            const middleware = checkRole(UserRole.TEACHER, UserRole.ADMIN);

            middleware(req, res, mockNext);

            expect(res.status).toHaveBeenCalledWith(403);
            expect(mockNext).not.toHaveBeenCalled();
        });

        it('should work with string role values', () => {
            const req = createAuthenticatedRequest(UserRole.ADMIN);
            const res = mockResponse();
            const middleware = checkRole('admin');

            middleware(req, res, mockNext);

            expect(mockNext).toHaveBeenCalled();
        });

        it('should block when string role does not match', () => {
            const req = createAuthenticatedRequest(UserRole.STUDENT);
            const res = mockResponse();
            const middleware = checkRole('admin', 'teacher');

            middleware(req, res, mockNext);

            expect(res.status).toHaveBeenCalledWith(403);
            expect(mockNext).not.toHaveBeenCalled();
        });
    });

    describe('hasRole', () => {
        const mockUser: SafeUser = {
            id: 'test-user',
            username: 'testuser',
            role: UserRole.TEACHER,
            firstName: 'Test',
            lastName: 'User',
            email: 'test@test.com',
            createdAt: new Date(),
        };

        it('should return false if user is undefined', () => {
            expect(hasRole(undefined, UserRole.TEACHER)).toBe(false);
        });

        it('should return true if user has matching role', () => {
            expect(hasRole(mockUser, UserRole.TEACHER)).toBe(true);
        });

        it('should return true if user role is in allowed roles array', () => {
            expect(hasRole(mockUser, UserRole.TEACHER, UserRole.ADMIN)).toBe(true);
        });

        it('should return false if user role is not in allowed roles', () => {
            expect(hasRole(mockUser, UserRole.STUDENT, UserRole.ADMIN)).toBe(false);
        });
    });
});
