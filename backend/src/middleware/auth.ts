// ==========================================
// Authentication & Authorization Middleware
// ==========================================

import { Request, Response, NextFunction } from 'express';
import { UserRole, SafeUser } from 'rbac-types';

// Extend Express Session to include user
declare module 'express-session' {
    interface SessionData {
        user?: SafeUser;
    }
}

// Extend Express Request to include user
declare global {
    namespace Express {
        interface Request {
            user?: SafeUser;
        }
    }
}

/**
 * Middleware to require authentication.
 * Attaches user to request if authenticated.
 */
export function requireAuth(
    req: Request,
    res: Response,
    next: NextFunction
): void {
    if (!req.session?.user) {
        res.status(401).json({
            success: false,
            error: 'Authentication required. Please log in.',
        });
        return;
    }

    // Attach user to request for downstream middleware
    req.user = req.session.user;
    next();
}

/**
 * Middleware factory to check if user has one of the allowed roles.
 * Must be used after requireAuth middleware.
 * 
 * @param allowedRoles - Array of roles that are allowed to access the endpoint
 * @returns Express middleware function
 * 
 * @example
 * router.put('/grades/:id', requireAuth, checkRole('teacher', 'admin'), updateGrade);
 */
export function checkRole(...allowedRoles: (UserRole | string)[]) {
    return (req: Request, res: Response, next: NextFunction): void => {
        // User should already be attached by requireAuth
        if (!req.user) {
            res.status(401).json({
                success: false,
                error: 'Authentication required. Please log in.',
            });
            return;
        }

        const userRole = req.user.role;

        // Convert string roles to UserRole enum values for comparison
        const normalizedAllowedRoles = allowedRoles.map((role) => {
            if (typeof role === 'string') {
                return role.toLowerCase() as UserRole;
            }
            return role;
        });

        if (!normalizedAllowedRoles.includes(userRole)) {
            res.status(403).json({
                success: false,
                error: `Access denied. Required role(s): ${allowedRoles.join(' or ')}. Your role: ${userRole}`,
            });
            return;
        }

        next();
    };
}

/**
 * Helper to check if user has a specific role.
 */
export function hasRole(user: SafeUser | undefined, ...roles: UserRole[]): boolean {
    if (!user) return false;
    return roles.includes(user.role);
}
