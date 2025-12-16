// ==========================================
// Express Application Setup
// ==========================================

import express, { Express } from 'express';
import cors from 'cors';
import session from 'express-session';

// Import routes
import authRoutes from './routes/auth.js';
import gradesRoutes from './routes/grades.js';
import usersRoutes from './routes/users.js';
import coursesRoutes from './routes/courses.js';
import assignmentsRoutes from './routes/assignments.js';

/**
 * Creates and configures the Express application.
 * Exported separately for testing purposes.
 */
export function createApp(): Express {
    const app = express();

    // Middleware
    app.use(cors({
        origin: 'http://localhost:5173', // Vite dev server
        credentials: true,
    }));
    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));

    // Session configuration
    app.use(session({
        secret: 'student-portal-secret-key-change-in-production',
        resave: false,
        saveUninitialized: false,
        cookie: {
            secure: false, // Set to true in production with HTTPS
            httpOnly: true,
            maxAge: 24 * 60 * 60 * 1000, // 24 hours
        },
    }));

    // API Routes
    app.use('/api/auth', authRoutes);
    app.use('/api/grades', gradesRoutes);
    app.use('/api/users', usersRoutes);
    app.use('/api/courses', coursesRoutes);
    app.use('/api/assignments', assignmentsRoutes);

    // Health check
    app.get('/api/health', (_req, res) => {
        res.json({ status: 'ok', timestamp: new Date().toISOString() });
    });

    return app;
}
