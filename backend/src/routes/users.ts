// ==========================================
// Users Routes (Admin Only)
// ==========================================

import { Router, Request, Response } from 'express';
import { ApiResponse, SafeUser, CreateUserRequest, User, UserRole } from 'rbac-types';
import { users, findUserById, addUser, deleteUserById } from '../store.js';
import { requireAuth, checkRole } from '../middleware/auth.js';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

// All user routes require authentication
router.use(requireAuth);

/**
 * GET /api/users
 * Get all users - Admin only
 */
router.get(
    '/',
    checkRole(UserRole.ADMIN),
    (_req: Request, res: Response<ApiResponse<SafeUser[]>>) => {
        // Remove passwords before sending
        const safeUsers: SafeUser[] = users.map(({ password, ...user }) => user);

        res.json({
            success: true,
            data: safeUsers,
        });
    }
);

/**
 * GET /api/users/:id
 * Get a specific user - Admin only
 */
router.get(
    '/:id',
    checkRole(UserRole.ADMIN),
    (req: Request, res: Response<ApiResponse<SafeUser>>) => {
        const user = findUserById(req.params.id);

        if (!user) {
            res.status(404).json({
                success: false,
                error: 'User not found',
            });
            return;
        }

        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { password, ...safeUser } = user;

        res.json({
            success: true,
            data: safeUser,
        });
    }
);

/**
 * POST /api/users
 * Create a new user - Admin only
 */
router.post(
    '/',
    checkRole(UserRole.ADMIN),
    (req: Request<object, object, CreateUserRequest>, res: Response<ApiResponse<SafeUser>>) => {
        const { username, password, role, firstName, lastName, email } = req.body;

        // Validation
        if (!username || !password || !role || !firstName || !lastName || !email) {
            res.status(400).json({
                success: false,
                error: 'All fields are required: username, password, role, firstName, lastName, email',
            });
            return;
        }

        // Check if username already exists
        const existingUser = users.find((u) => u.username === username);
        if (existingUser) {
            res.status(409).json({
                success: false,
                error: 'Username already exists',
            });
            return;
        }

        // Validate role
        if (!Object.values(UserRole).includes(role)) {
            res.status(400).json({
                success: false,
                error: `Invalid role. Must be one of: ${Object.values(UserRole).join(', ')}`,
            });
            return;
        }

        const newUser: User = {
            id: `user-${uuidv4()}`,
            username,
            password,
            role,
            firstName,
            lastName,
            email,
            createdAt: new Date(),
        };

        addUser(newUser);

        // Return user without password
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { password: _, ...safeUser } = newUser;

        res.status(201).json({
            success: true,
            data: safeUser,
            message: 'User created successfully',
        });
    }
);

/**
 * DELETE /api/users/:id
 * Delete a user - Admin only
 */
router.delete(
    '/:id',
    checkRole(UserRole.ADMIN),
    (req: Request, res: Response<ApiResponse>) => {
        const { id } = req.params;
        const currentUser = req.user!;

        // Prevent admin from deleting themselves
        if (id === currentUser.id) {
            res.status(400).json({
                success: false,
                error: 'Cannot delete your own account',
            });
            return;
        }

        const deleted = deleteUserById(id);

        if (!deleted) {
            res.status(404).json({
                success: false,
                error: 'User not found',
            });
            return;
        }

        res.json({
            success: true,
            message: 'User deleted successfully',
        });
    }
);

export default router;
