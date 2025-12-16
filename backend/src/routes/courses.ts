// ==========================================
// Courses Routes
// ==========================================

import { Router, Request, Response } from 'express';
import { ApiResponse, Course, CreateCourseRequest, UserRole } from 'rbac-types';
import { courses, findCourseById, addCourse, deleteCourseById, getCoursesForUser, getAssignmentsForCourse } from '../store.js';
import { requireAuth, checkRole } from '../middleware/auth.js';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

// All course routes require authentication
router.use(requireAuth);

/**
 * GET /api/courses
 * Get courses - filtered by role
 */
router.get('/', (req: Request, res: Response<ApiResponse<Course[]>>) => {
    const user = req.user!;
    const userCourses = getCoursesForUser(user.id, user.role);

    res.json({
        success: true,
        data: userCourses,
    });
});

/**
 * GET /api/courses/:id
 * Get a specific course
 */
router.get('/:id', (req: Request, res: Response<ApiResponse<Course & { assignments?: unknown[] }>>) => {
    const user = req.user!;
    const course = findCourseById(req.params.id);

    if (!course) {
        res.status(404).json({
            success: false,
            error: 'Course not found',
        });
        return;
    }

    // Check access
    if (user.role === UserRole.STUDENT && !course.studentIds.includes(user.id)) {
        res.status(403).json({
            success: false,
            error: 'You are not enrolled in this course',
        });
        return;
    }

    if (user.role === UserRole.TEACHER && course.teacherId !== user.id) {
        res.status(403).json({
            success: false,
            error: 'You are not the teacher of this course',
        });
        return;
    }

    // Include assignments
    const assignments = getAssignmentsForCourse(course.id);

    res.json({
        success: true,
        data: {
            ...course,
            assignments,
        },
    });
});

/**
 * POST /api/courses
 * Create a new course - Admin only
 */
router.post(
    '/',
    checkRole(UserRole.ADMIN),
    (req: Request<object, object, CreateCourseRequest>, res: Response<ApiResponse<Course>>) => {
        const { name, code, description, teacherId, studentIds = [] } = req.body;

        if (!name || !code || !description || !teacherId) {
            res.status(400).json({
                success: false,
                error: 'Required fields: name, code, description, teacherId',
            });
            return;
        }

        // Check if course code already exists
        const existingCourse = courses.find((c) => c.code === code);
        if (existingCourse) {
            res.status(409).json({
                success: false,
                error: 'Course code already exists',
            });
            return;
        }

        const newCourse: Course = {
            id: `course-${uuidv4()}`,
            name,
            code,
            description,
            teacherId,
            studentIds,
            createdAt: new Date(),
        };

        addCourse(newCourse);

        res.status(201).json({
            success: true,
            data: newCourse,
            message: 'Course created successfully',
        });
    }
);

/**
 * DELETE /api/courses/:id
 * Delete a course - Admin only
 */
router.delete(
    '/:id',
    checkRole(UserRole.ADMIN),
    (req: Request, res: Response<ApiResponse>) => {
        const { id } = req.params;
        const deleted = deleteCourseById(id);

        if (!deleted) {
            res.status(404).json({
                success: false,
                error: 'Course not found',
            });
            return;
        }

        res.json({
            success: true,
            message: 'Course deleted successfully',
        });
    }
);

export default router;
