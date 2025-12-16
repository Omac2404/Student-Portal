// ==========================================
// Grades Routes
// ==========================================

import { Router, Request, Response } from 'express';
import { ApiResponse, Grade, UpdateGradeRequest, UserRole } from 'rbac-types';
import { grades, findGradeById, updateGrade, findGradesByStudentId, assignments, courses } from '../store.js';
import { requireAuth, checkRole } from '../middleware/auth.js';

const router = Router();

// All grades routes require authentication
router.use(requireAuth);

/**
 * GET /api/grades
 * Get grades - Students see only their own, Teachers/Admins see all
 */
router.get('/', (req: Request, res: Response<ApiResponse<Grade[]>>) => {
    const user = req.user!;

    let userGrades: Grade[];

    if (user.role === UserRole.STUDENT) {
        // Students can only see their own grades
        userGrades = findGradesByStudentId(user.id);
    } else {
        // Teachers and Admins can see all grades
        userGrades = grades;
    }

    // Enrich grades with assignment and course info
    const enrichedGrades = userGrades.map((grade) => {
        const assignment = assignments.find((a) => a.id === grade.assignmentId);
        const course = courses.find((c) => c.id === grade.courseId);
        return {
            ...grade,
            assignmentTitle: assignment?.title,
            courseName: course?.name,
            courseCode: course?.code,
        };
    });

    res.json({
        success: true,
        data: enrichedGrades as Grade[],
    });
});

/**
 * GET /api/grades/:id
 * Get a specific grade
 */
router.get('/:id', (req: Request, res: Response<ApiResponse<Grade>>) => {
    const user = req.user!;
    const grade = findGradeById(req.params.id);

    if (!grade) {
        res.status(404).json({
            success: false,
            error: 'Grade not found',
        });
        return;
    }

    // Students can only view their own grades
    if (user.role === UserRole.STUDENT && grade.studentId !== user.id) {
        res.status(403).json({
            success: false,
            error: 'You can only view your own grades',
        });
        return;
    }

    res.json({
        success: true,
        data: grade,
    });
});

/**
 * PUT /api/grades/:id
 * Update a grade - Teachers and Admins only
 */
router.put(
    '/:id',
    checkRole(UserRole.TEACHER, UserRole.ADMIN),
    (req: Request<{ id: string }, object, UpdateGradeRequest>, res: Response<ApiResponse<Grade>>) => {
        const { id } = req.params;
        const { score, feedback } = req.body;
        const user = req.user!;

        const grade = findGradeById(id);

        if (!grade) {
            res.status(404).json({
                success: false,
                error: 'Grade not found',
            });
            return;
        }

        if (score === undefined || score === null) {
            res.status(400).json({
                success: false,
                error: 'Score is required',
            });
            return;
        }

        const updatedGrade = updateGrade(id, {
            score,
            feedback,
            gradedBy: user.id,
            gradedAt: new Date(),
        });

        res.json({
            success: true,
            data: updatedGrade,
            message: 'Grade updated successfully',
        });
    }
);

export default router;
