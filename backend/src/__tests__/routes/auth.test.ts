// ==========================================
// Auth Routes Tests
// ==========================================

import request from 'supertest';
import { createApp } from '../../app';
import { Express } from 'express';

let app: Express;

describe('Auth Routes', () => {
    beforeAll(() => {
        app = createApp();
    });

    describe('POST /api/auth/login', () => {
        it('should return 400 if username is missing', async () => {
            const res = await request(app)
                .post('/api/auth/login')
                .send({ password: 'test123' });

            expect(res.status).toBe(400);
            expect(res.body.success).toBe(false);
            expect(res.body.message).toContain('required');
        });

        it('should return 400 if password is missing', async () => {
            const res = await request(app)
                .post('/api/auth/login')
                .send({ username: 'test' });

            expect(res.status).toBe(400);
            expect(res.body.success).toBe(false);
        });

        it('should return 401 for invalid username', async () => {
            const res = await request(app)
                .post('/api/auth/login')
                .send({ username: 'nonexistent', password: 'test123' });

            expect(res.status).toBe(401);
            expect(res.body.success).toBe(false);
            expect(res.body.message).toContain('Invalid');
        });

        it('should return 401 for invalid password', async () => {
            const res = await request(app)
                .post('/api/auth/login')
                .send({ username: 'student1', password: 'wrongpassword' });

            expect(res.status).toBe(401);
            expect(res.body.success).toBe(false);
        });

        it('should login successfully with valid credentials (student)', async () => {
            const res = await request(app)
                .post('/api/auth/login')
                .send({ username: 'student1', password: 'student123' });

            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.user).toBeDefined();
            expect(res.body.user.username).toBe('student1');
            expect(res.body.user.role).toBe('student');
            expect(res.body.user.password).toBeUndefined();
        });

        it('should login successfully with valid credentials (teacher)', async () => {
            const res = await request(app)
                .post('/api/auth/login')
                .send({ username: 'teacher1', password: 'teacher123' });

            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.user.role).toBe('teacher');
        });

        it('should login successfully with valid credentials (admin)', async () => {
            const res = await request(app)
                .post('/api/auth/login')
                .send({ username: 'admin1', password: 'admin123' });

            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.user.role).toBe('admin');
        });
    });

    describe('POST /api/auth/logout', () => {
        it('should logout successfully', async () => {
            const agent = request.agent(app);

            // First login
            await agent
                .post('/api/auth/login')
                .send({ username: 'student1', password: 'student123' })
                .expect(200);

            // Then logout
            const res = await agent.post('/api/auth/logout');

            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.message).toContain('Logged out');
        });
    });

    describe('GET /api/auth/me', () => {
        it('should return 401 if not authenticated', async () => {
            const res = await request(app).get('/api/auth/me');

            expect(res.status).toBe(401);
            expect(res.body.success).toBe(false);
        });

        it('should return user info if authenticated', async () => {
            const agent = request.agent(app);

            // First login
            await agent
                .post('/api/auth/login')
                .send({ username: 'student1', password: 'student123' })
                .expect(200);

            // Then get user info
            const res = await agent.get('/api/auth/me');

            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.data.username).toBe('student1');
            expect(res.body.data.password).toBeUndefined();
        });

        it('should return 401 after logout', async () => {
            const agent = request.agent(app);

            // Login
            await agent
                .post('/api/auth/login')
                .send({ username: 'student1', password: 'student123' })
                .expect(200);

            // Logout
            await agent.post('/api/auth/logout').expect(200);

            // Try to get user info
            const res = await agent.get('/api/auth/me');

            expect(res.status).toBe(401);
        });
    });
});
