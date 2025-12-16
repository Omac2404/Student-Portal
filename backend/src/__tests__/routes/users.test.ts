// ==========================================
// Users Routes Tests (Admin Only)
// ==========================================

import request from 'supertest';
import { createApp } from '../../app';
import { Express } from 'express';
import { UserRole } from 'rbac-types';

let app: Express;

// Helper to create authenticated session
const loginAs = async (username: string, password: string) => {
    const agent = request.agent(app);
    await agent
        .post('/api/auth/login')
        .send({ username, password })
        .expect(200);
    return agent;
};

describe('Users Routes', () => {
    beforeAll(() => {
        app = createApp();
    });

    describe('GET /api/users', () => {
        it('should return 401 for unauthenticated users', async () => {
            const res = await request(app).get('/api/users');
            expect(res.status).toBe(401);
        });

        it('should return 403 for student', async () => {
            const agent = await loginAs('student1', 'student123');
            const res = await agent.get('/api/users');

            expect(res.status).toBe(403);
            expect(res.body.error).toContain('Access denied');
        });

        it('should return 403 for teacher', async () => {
            const agent = await loginAs('teacher1', 'teacher123');
            const res = await agent.get('/api/users');

            expect(res.status).toBe(403);
            expect(res.body.error).toContain('Access denied');
        });

        it('should return all users for admin', async () => {
            const agent = await loginAs('admin1', 'admin123');
            const res = await agent.get('/api/users');

            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(Array.isArray(res.body.data)).toBe(true);
            expect(res.body.data.length).toBeGreaterThan(0);

            // Verify passwords are not returned
            res.body.data.forEach((user: { password?: string }) => {
                expect(user.password).toBeUndefined();
            });
        });
    });

    describe('GET /api/users/:id', () => {
        it('should return 401 for unauthenticated users', async () => {
            const res = await request(app).get('/api/users/user-student-1');
            expect(res.status).toBe(401);
        });

        it('should return 403 for student', async () => {
            const agent = await loginAs('student1', 'student123');
            const res = await agent.get('/api/users/user-student-1');

            expect(res.status).toBe(403);
        });

        it('should return 403 for teacher', async () => {
            const agent = await loginAs('teacher1', 'teacher123');
            const res = await agent.get('/api/users/user-student-1');

            expect(res.status).toBe(403);
        });

        it('should return user for admin', async () => {
            const agent = await loginAs('admin1', 'admin123');
            const res = await agent.get('/api/users/user-student-1');

            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.data.id).toBe('user-student-1');
            expect(res.body.data.password).toBeUndefined();
        });

        it('should return 404 for non-existent user', async () => {
            const agent = await loginAs('admin1', 'admin123');
            const res = await agent.get('/api/users/non-existent');

            expect(res.status).toBe(404);
        });
    });

    describe('POST /api/users', () => {
        it('should return 401 for unauthenticated users', async () => {
            const res = await request(app)
                .post('/api/users')
                .send({
                    username: 'newuser',
                    password: 'password123',
                    role: UserRole.STUDENT,
                    firstName: 'New',
                    lastName: 'User',
                    email: 'new@test.com',
                });
            expect(res.status).toBe(401);
        });

        it('should return 403 for student', async () => {
            const agent = await loginAs('student1', 'student123');
            const res = await agent
                .post('/api/users')
                .send({
                    username: 'newuser',
                    password: 'password123',
                    role: UserRole.STUDENT,
                    firstName: 'New',
                    lastName: 'User',
                    email: 'new@test.com',
                });

            expect(res.status).toBe(403);
            expect(res.body.error).toContain('Access denied');
        });

        it('should return 403 for teacher', async () => {
            const agent = await loginAs('teacher1', 'teacher123');
            const res = await agent
                .post('/api/users')
                .send({
                    username: 'newuser',
                    password: 'password123',
                    role: UserRole.STUDENT,
                    firstName: 'New',
                    lastName: 'User',
                    email: 'new@test.com',
                });

            expect(res.status).toBe(403);
        });

        it('should create user for admin', async () => {
            const agent = await loginAs('admin1', 'admin123');
            const res = await agent
                .post('/api/users')
                .send({
                    username: 'testnewuser',
                    password: 'password123',
                    role: UserRole.STUDENT,
                    firstName: 'New',
                    lastName: 'User',
                    email: 'new@test.com',
                });

            expect(res.status).toBe(201);
            expect(res.body.success).toBe(true);
            expect(res.body.data.username).toBe('testnewuser');
            expect(res.body.data.password).toBeUndefined();
        });

        it('should return 400 for missing fields', async () => {
            const agent = await loginAs('admin1', 'admin123');
            const res = await agent
                .post('/api/users')
                .send({
                    username: 'incomplete',
                });

            expect(res.status).toBe(400);
            expect(res.body.error).toContain('required');
        });

        it('should return 409 for duplicate username', async () => {
            const agent = await loginAs('admin1', 'admin123');
            const res = await agent
                .post('/api/users')
                .send({
                    username: 'student1', // Already exists
                    password: 'password123',
                    role: UserRole.STUDENT,
                    firstName: 'Duplicate',
                    lastName: 'User',
                    email: 'dup@test.com',
                });

            expect(res.status).toBe(409);
            expect(res.body.error).toContain('already exists');
        });

        it('should return 400 for invalid role', async () => {
            const agent = await loginAs('admin1', 'admin123');
            const res = await agent
                .post('/api/users')
                .send({
                    username: 'invalidrole',
                    password: 'password123',
                    role: 'superuser', // Invalid role
                    firstName: 'Invalid',
                    lastName: 'Role',
                    email: 'invalid@test.com',
                });

            expect(res.status).toBe(400);
            expect(res.body.error).toContain('Invalid role');
        });
    });

    describe('DELETE /api/users/:id', () => {
        it('should return 401 for unauthenticated users', async () => {
            const res = await request(app).delete('/api/users/user-student-2');
            expect(res.status).toBe(401);
        });

        it('should return 403 for student', async () => {
            const agent = await loginAs('student1', 'student123');
            const res = await agent.delete('/api/users/user-student-2');

            expect(res.status).toBe(403);
        });

        it('should return 403 for teacher', async () => {
            const agent = await loginAs('teacher1', 'teacher123');
            const res = await agent.delete('/api/users/user-student-2');

            expect(res.status).toBe(403);
        });

        it('should not allow admin to delete themselves', async () => {
            const agent = await loginAs('admin1', 'admin123');
            const res = await agent.delete('/api/users/user-admin-1');

            expect(res.status).toBe(400);
            expect(res.body.error).toContain('Cannot delete your own account');
        });

        it('should return 404 for non-existent user', async () => {
            const agent = await loginAs('admin1', 'admin123');
            const res = await agent.delete('/api/users/non-existent');

            expect(res.status).toBe(404);
        });
    });
});
