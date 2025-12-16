// ==========================================
// Authentication Routes
// ==========================================

import { Router, Request, Response } from 'express';
import { LoginRequest, LoginResponse, ApiResponse, SafeUser } from 'rbac-types';
import { findUserByUsername } from '../store.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

/**
 * POST /api/auth/login
 * Authenticate user and create session
 */
router.post('/login', (req: Request<object, object, LoginRequest>, res: Response<LoginResponse>) => {
    const { username, password } = req.body;

    if (!username || !password) {
        res.status(400).json({
            success: false,
            message: 'Username and password are required',
        });
        return;
    }

    const user = findUserByUsername(username);

    if (!user || user.password !== password) {
        res.status(401).json({
            success: false,
            message: 'Invalid username or password',
        });
        return;
    }

    // Create session without password
    const safeUser: SafeUser = {
        id: user.id,
        username: user.username,
        role: user.role,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        createdAt: user.createdAt,
    };

    req.session.user = safeUser;

    res.json({
        success: true,
        user: safeUser,
        message: 'Login successful',
    });
});

/**
 * POST /api/auth/logout
 * Destroy session and log out user
 */
router.post('/logout', (req: Request, res: Response<ApiResponse>) => {
    req.session.destroy((err) => {
        if (err) {
            res.status(500).json({
                success: false,
                error: 'Failed to logout',
            });
            return;
        }
        res.json({
            success: true,
            message: 'Logged out successfully',
        });
    });
});

/**
 * GET /api/auth/me
 * Get current authenticated user info
 */
router.get('/me', requireAuth, (req: Request, res: Response<ApiResponse<SafeUser>>) => {
    res.json({
        success: true,
        data: req.user,
    });
});

export default router;
