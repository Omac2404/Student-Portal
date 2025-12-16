// ==========================================
// Grades Routes Tests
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

describe('Grades Routes', () => {
    beforeAll(() => {
        app = createApp();
    });

    describe('GET /api/grades', () => {
        it('should return 401 for unauthenticated users', async () => {
            const res = await request(app).get('/api/grades');
            expect(res.status).toBe(401);
            expect(res.body.success).toBe(false);
        });

        it('should return only own grades for student', async () => {
            const agent = await loginAs('student1', 'student123');
            const res = await agent.get('/api/grades');

            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(Array.isArray(res.body.data)).toBe(true);

            // All grades should belong to this student
            res.body.data.forEach((grade: { studentId: string }) => {
                expect(grade.studentId).toBe('user-student-1');
            });
        });

        it('should return all grades for teacher', async () => {
            const agent = await loginAs('teacher1', 'teacher123');
            const res = await agent.get('/api/grades');

            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(Array.isArray(res.body.data)).toBe(true);
            expect(res.body.data.length).toBeGreaterThan(0);
        });

        it('should return all grades for admin', async () => {
            const agent = await loginAs('admin1', 'admin123');
            const res = await agent.get('/api/grades');

            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(Array.isArray(res.body.data)).toBe(true);
        });
    });

    describe('GET /api/grades/:id', () => {
        it('should return 401 for unauthenticated users', async () => {
            const res = await request(app).get('/api/grades/grade-1');
            expect(res.status).toBe(401);
        });

        it('should allow student to view their own grade', async () => {
            const agent = await loginAs('student1', 'student123');
            const res = await agent.get('/api/grades/grade-1');

            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.data.id).toBe('grade-1');
        });

        it('should block student from viewing another student grade', async () => {
            const agent = await loginAs('student1', 'student123');
            const res = await agent.get('/api/grades/grade-2'); // belongs to student2

            expect(res.status).toBe(403);
            expect(res.body.error).toContain('only view your own grades');
        });

        it('should allow teacher to view any grade', async () => {
            const agent = await loginAs('teacher1', 'teacher123');
            const res = await agent.get('/api/grades/grade-2');

            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
        });

        it('should return 404 for non-existent grade', async () => {
            const agent = await loginAs('admin1', 'admin123');
            const res = await agent.get('/api/grades/non-existent-grade');

            expect(res.status).toBe(404);
            expect(res.body.error).toContain('not found');
        });
    });

    describe('PUT /api/grades/:id', () => {
        it('should return 401 for unauthenticated users', async () => {
            const res = await request(app)
                .put('/api/grades/grade-1')
                .send({ score: 100 });
            expect(res.status).toBe(401);
        });

        it('should return 403 for student trying to update grade', async () => {
            const agent = await loginAs('student1', 'student123');
            const res = await agent
                .put('/api/grades/grade-1')
                .send({ score: 100 });

            expect(res.status).toBe(403);
            expect(res.body.error).toContain('Access denied');
        });

        it('should allow teacher to update grade', async () => {
            const agent = await loginAs('teacher1', 'teacher123');
            const res = await agent
                .put('/api/grades/grade-1')
                .send({ score: 98, feedback: 'Updated feedback' });

            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.data.score).toBe(98);
            expect(res.body.data.feedback).toBe('Updated feedback');
        });

        it('should allow admin to update grade', async () => {
            const agent = await loginAs('admin1', 'admin123');
            const res = await agent
                .put('/api/grades/grade-2')
                .send({ score: 90 });

            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.data.score).toBe(90);
        });

        it('should return 400 if score is missing', async () => {
            const agent = await loginAs('teacher1', 'teacher123');
            const res = await agent
                .put('/api/grades/grade-1')
                .send({ feedback: 'No score provided' });

            expect(res.status).toBe(400);
            expect(res.body.error).toContain('Score is required');
        });

        it('should return 404 for non-existent grade', async () => {
            const agent = await loginAs('admin1', 'admin123');
            const res = await agent
                .put('/api/grades/non-existent')
                .send({ score: 100 });

            expect(res.status).toBe(404);
        });
    });
});
