// ==========================================
// Courses Routes Tests
// ==========================================

import request from 'supertest';
import { createApp } from '../../app';
import { Express } from 'express';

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

describe('Courses Routes', () => {
    beforeAll(() => {
        app = createApp();
    });

    describe('GET /api/courses', () => {
        it('should return 401 for unauthenticated users', async () => {
            const res = await request(app).get('/api/courses');
            expect(res.status).toBe(401);
        });

        it('should return enrolled courses for student', async () => {
            const agent = await loginAs('student1', 'student123');
            const res = await agent.get('/api/courses');

            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(Array.isArray(res.body.data)).toBe(true);

            // Student should see at least their enrolled courses
            res.body.data.forEach((course: { studentIds: string[] }) => {
                expect(course.studentIds).toContain('user-student-1');
            });
        });

        it('should return taught courses for teacher', async () => {
            const agent = await loginAs('teacher1', 'teacher123');
            const res = await agent.get('/api/courses');

            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);

            res.body.data.forEach((course: { teacherId: string }) => {
                expect(course.teacherId).toBe('user-teacher-1');
            });
        });

        it('should return all courses for admin', async () => {
            const agent = await loginAs('admin1', 'admin123');
            const res = await agent.get('/api/courses');

            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.data.length).toBeGreaterThan(0);
        });
    });

    describe('GET /api/courses/:id', () => {
        it('should return 401 for unauthenticated users', async () => {
            const res = await request(app).get('/api/courses/course-1');
            expect(res.status).toBe(401);
        });

        it('should allow student to view enrolled course', async () => {
            const agent = await loginAs('student1', 'student123');
            const res = await agent.get('/api/courses/course-1');

            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.data.id).toBe('course-1');
            expect(res.body.data.assignments).toBeDefined();
        });

        it('should block student from viewing non-enrolled course', async () => {
            const agent = await loginAs('student2', 'student123');
            const res = await agent.get('/api/courses/course-2'); // student2 not enrolled

            expect(res.status).toBe(403);
            expect(res.body.error).toContain('not enrolled');
        });

        it('should allow teacher to view their course', async () => {
            const agent = await loginAs('teacher1', 'teacher123');
            const res = await agent.get('/api/courses/course-1');

            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
        });

        it('should allow admin to view any course', async () => {
            const agent = await loginAs('admin1', 'admin123');
            const res = await agent.get('/api/courses/course-1');

            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
        });

        it('should return 404 for non-existent course', async () => {
            const agent = await loginAs('admin1', 'admin123');
            const res = await agent.get('/api/courses/non-existent');

            expect(res.status).toBe(404);
        });
    });

    describe('POST /api/courses', () => {
        it('should return 401 for unauthenticated users', async () => {
            const res = await request(app)
                .post('/api/courses')
                .send({
                    name: 'New Course',
                    code: 'NC101',
                    description: 'A new course',
                    teacherId: 'user-teacher-1',
                });
            expect(res.status).toBe(401);
        });

        it('should return 403 for student', async () => {
            const agent = await loginAs('student1', 'student123');
            const res = await agent
                .post('/api/courses')
                .send({
                    name: 'New Course',
                    code: 'NC101',
                    description: 'A new course',
                    teacherId: 'user-teacher-1',
                });

            expect(res.status).toBe(403);
            expect(res.body.error).toContain('Access denied');
        });

        it('should return 403 for teacher', async () => {
            const agent = await loginAs('teacher1', 'teacher123');
            const res = await agent
                .post('/api/courses')
                .send({
                    name: 'New Course',
                    code: 'NC102',
                    description: 'A new course',
                    teacherId: 'user-teacher-1',
                });

            expect(res.status).toBe(403);
        });

        it('should create course for admin', async () => {
            const agent = await loginAs('admin1', 'admin123');
            const res = await agent
                .post('/api/courses')
                .send({
                    name: 'Test New Course',
                    code: 'TNC101',
                    description: 'A test new course',
                    teacherId: 'user-teacher-1',
                });

            expect(res.status).toBe(201);
            expect(res.body.success).toBe(true);
            expect(res.body.data.name).toBe('Test New Course');
            expect(res.body.data.code).toBe('TNC101');
        });

        it('should return 400 for missing fields', async () => {
            const agent = await loginAs('admin1', 'admin123');
            const res = await agent
                .post('/api/courses')
                .send({
                    name: 'Incomplete Course',
                });

            expect(res.status).toBe(400);
            expect(res.body.error).toContain('Required fields');
        });

        it('should return 409 for duplicate course code', async () => {
            const agent = await loginAs('admin1', 'admin123');
            const res = await agent
                .post('/api/courses')
                .send({
                    name: 'Duplicate Course',
                    code: 'CS101', // Already exists
                    description: 'Duplicate code',
                    teacherId: 'user-teacher-1',
                });

            expect(res.status).toBe(409);
            expect(res.body.error).toContain('already exists');
        });
    });

    describe('DELETE /api/courses/:id', () => {
        it('should return 401 for unauthenticated users', async () => {
            const res = await request(app).delete('/api/courses/course-1');
            expect(res.status).toBe(401);
        });

        it('should return 403 for student', async () => {
            const agent = await loginAs('student1', 'student123');
            const res = await agent.delete('/api/courses/course-1');

            expect(res.status).toBe(403);
        });

        it('should return 403 for teacher', async () => {
            const agent = await loginAs('teacher1', 'teacher123');
            const res = await agent.delete('/api/courses/course-1');

            expect(res.status).toBe(403);
        });

        it('should return 404 for non-existent course', async () => {
            const agent = await loginAs('admin1', 'admin123');
            const res = await agent.delete('/api/courses/non-existent');

            expect(res.status).toBe(404);
        });
    });
});
