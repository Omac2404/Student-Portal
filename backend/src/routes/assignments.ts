// ==========================================
// Assignments Routes
// ==========================================

import { Router, Request, Response } from 'express';
import { ApiResponse, Assignment, UserRole } from 'rbac-types';
import { getAllAssignments, getAssignmentsForCourse, courses } from '../store.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// All assignment routes require authentication
router.use(requireAuth);

/**
 * GET /api/assignments
 * Get assignments - filtered by role
 */
router.get('/', (req: Request, res: Response<ApiResponse<Assignment[]>>) => {
    const user = req.user!;

    let userAssignments: Assignment[];

    if (user.role === UserRole.ADMIN || user.role === UserRole.TEACHER) {
        // Admins and Teachers see all assignments
        userAssignments = getAllAssignments();
    } else {
        // Students only see assignments from their enrolled courses
        const studentCourses = courses.filter((c) => c.studentIds.includes(user.id));
        userAssignments = studentCourses.flatMap((course) => getAssignmentsForCourse(course.id));
    }

    // Enrich with course info
    const enrichedAssignments = userAssignments.map((assignment) => {
        const course = courses.find((c) => c.id === assignment.courseId);
        return {
            ...assignment,
            courseName: course?.name,
            courseCode: course?.code,
        };
    });

    res.json({
        success: true,
        data: enrichedAssignments as Assignment[],
    });
});

export default router;
