// ==========================================
// In-Memory Data Store
// ==========================================

import {
    User,
    Course,
    Assignment,
    Grade,
    UserRole,
} from 'rbac-types';

// ==========================================
// Mock Users (one per role)
// ==========================================

export const users: User[] = [
    {
        id: 'user-student-1',
        username: 'student1',
        password: 'student123',
        role: UserRole.STUDENT,
        firstName: 'Alice',
        lastName: 'Johnson',
        email: 'alice.johnson@school.edu',
        createdAt: new Date('2024-01-15'),
    },
    {
        id: 'user-student-2',
        username: 'student2',
        password: 'student123',
        role: UserRole.STUDENT,
        firstName: 'Bob',
        lastName: 'Williams',
        email: 'bob.williams@school.edu',
        createdAt: new Date('2024-01-16'),
    },
    {
        id: 'user-teacher-1',
        username: 'teacher1',
        password: 'teacher123',
        role: UserRole.TEACHER,
        firstName: 'Dr. Sarah',
        lastName: 'Smith',
        email: 'sarah.smith@school.edu',
        createdAt: new Date('2023-08-01'),
    },
    {
        id: 'user-admin-1',
        username: 'admin1',
        password: 'admin123',
        role: UserRole.ADMIN,
        firstName: 'System',
        lastName: 'Administrator',
        email: 'admin@school.edu',
        createdAt: new Date('2023-01-01'),
    },
];

// ==========================================
// Mock Courses
// ==========================================

export const courses: Course[] = [
    {
        id: 'course-1',
        name: 'Introduction to Computer Science',
        code: 'CS101',
        description: 'Fundamentals of programming and computational thinking',
        teacherId: 'user-teacher-1',
        studentIds: ['user-student-1', 'user-student-2'],
        createdAt: new Date('2024-01-01'),
    },
    {
        id: 'course-2',
        name: 'Data Structures',
        code: 'CS201',
        description: 'Advanced data structures and algorithms',
        teacherId: 'user-teacher-1',
        studentIds: ['user-student-1'],
        createdAt: new Date('2024-01-01'),
    },
];

// ==========================================
// Mock Assignments
// ==========================================

export const assignments: Assignment[] = [
    {
        id: 'assignment-1',
        courseId: 'course-1',
        title: 'Hello World Program',
        description: 'Write your first program that prints "Hello, World!"',
        dueDate: new Date('2024-02-15'),
        maxScore: 100,
        createdAt: new Date('2024-01-10'),
    },
    {
        id: 'assignment-2',
        courseId: 'course-1',
        title: 'Variables and Data Types',
        description: 'Practice with different data types and variables',
        dueDate: new Date('2024-02-28'),
        maxScore: 100,
        createdAt: new Date('2024-01-20'),
    },
    {
        id: 'assignment-3',
        courseId: 'course-2',
        title: 'Linked List Implementation',
        description: 'Implement a singly linked list with basic operations',
        dueDate: new Date('2024-03-15'),
        maxScore: 150,
        createdAt: new Date('2024-02-01'),
    },
];

// ==========================================
// Mock Grades
// ==========================================

export const grades: Grade[] = [
    {
        id: 'grade-1',
        studentId: 'user-student-1',
        assignmentId: 'assignment-1',
        courseId: 'course-1',
        score: 95,
        feedback: 'Excellent work! Clean code and good comments.',
        gradedBy: 'user-teacher-1',
        gradedAt: new Date('2024-02-16'),
    },
    {
        id: 'grade-2',
        studentId: 'user-student-2',
        assignmentId: 'assignment-1',
        courseId: 'course-1',
        score: 88,
        feedback: 'Good job! Consider adding more comments.',
        gradedBy: 'user-teacher-1',
        gradedAt: new Date('2024-02-16'),
    },
    {
        id: 'grade-3',
        studentId: 'user-student-1',
        assignmentId: 'assignment-2',
        courseId: 'course-1',
        score: 92,
        feedback: 'Great understanding of data types!',
        gradedBy: 'user-teacher-1',
        gradedAt: new Date('2024-03-01'),
    },
    {
        id: 'grade-4',
        studentId: 'user-student-1',
        assignmentId: 'assignment-3',
        courseId: 'course-2',
        score: 140,
        feedback: 'Outstanding implementation with bonus features!',
        gradedBy: 'user-teacher-1',
        gradedAt: new Date('2024-03-16'),
    },
];

// ==========================================
// Store Helper Functions
// ==========================================

export function findUserByUsername(username: string): User | undefined {
    return users.find((u) => u.username === username);
}

export function findUserById(id: string): User | undefined {
    return users.find((u) => u.id === id);
}

export function findGradesByStudentId(studentId: string): Grade[] {
    return grades.filter((g) => g.studentId === studentId);
}

export function findGradeById(id: string): Grade | undefined {
    return grades.find((g) => g.id === id);
}

export function updateGrade(id: string, updates: Partial<Grade>): Grade | undefined {
    const index = grades.findIndex((g) => g.id === id);
    if (index === -1) return undefined;
    grades[index] = { ...grades[index], ...updates };
    return grades[index];
}

export function addUser(user: User): User {
    users.push(user);
    return user;
}

export function deleteUserById(id: string): boolean {
    const index = users.findIndex((u) => u.id === id);
    if (index === -1) return false;
    users.splice(index, 1);
    return true;
}

export function addCourse(course: Course): Course {
    courses.push(course);
    return course;
}

export function deleteCourseById(id: string): boolean {
    const index = courses.findIndex((c) => c.id === id);
    if (index === -1) return false;
    courses.splice(index, 1);
    return true;
}

export function findCourseById(id: string): Course | undefined {
    return courses.find((c) => c.id === id);
}

export function getCoursesForUser(userId: string, role: UserRole): Course[] {
    if (role === UserRole.ADMIN) {
        return courses;
    }
    if (role === UserRole.TEACHER) {
        return courses.filter((c) => c.teacherId === userId);
    }
    // Student
    return courses.filter((c) => c.studentIds.includes(userId));
}

export function getAssignmentsForCourse(courseId: string): Assignment[] {
    return assignments.filter((a) => a.courseId === courseId);
}

export function getAllAssignments(): Assignment[] {
    return assignments;
}
