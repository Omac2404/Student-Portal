// ==========================================
// RBAC Types - Shared Type Definitions
// ==========================================

// User Roles
export enum UserRole {
    STUDENT = 'student',
    TEACHER = 'teacher',
    ADMIN = 'admin',
}

// Permissions
export enum Permission {
    // Grade permissions
    VIEW_OWN_GRADES = 'view_own_grades',
    VIEW_ALL_GRADES = 'view_all_grades',
    EDIT_GRADES = 'edit_grades',

    // Assignment permissions
    VIEW_OWN_ASSIGNMENTS = 'view_own_assignments',
    VIEW_ALL_ASSIGNMENTS = 'view_all_assignments',
    MANAGE_ASSIGNMENTS = 'manage_assignments',

    // User management permissions
    VIEW_USERS = 'view_users',
    CREATE_USER = 'create_user',
    DELETE_USER = 'delete_user',

    // Course management permissions
    VIEW_COURSES = 'view_courses',
    CREATE_COURSE = 'create_course',
    DELETE_COURSE = 'delete_course',
}

// Role-Permission Mapping
export const RolePermissions: Record<UserRole, Permission[]> = {
    [UserRole.STUDENT]: [
        Permission.VIEW_OWN_GRADES,
        Permission.VIEW_OWN_ASSIGNMENTS,
        Permission.VIEW_COURSES,
    ],
    [UserRole.TEACHER]: [
        Permission.VIEW_OWN_GRADES,
        Permission.VIEW_ALL_GRADES,
        Permission.EDIT_GRADES,
        Permission.VIEW_OWN_ASSIGNMENTS,
        Permission.VIEW_ALL_ASSIGNMENTS,
        Permission.MANAGE_ASSIGNMENTS,
        Permission.VIEW_COURSES,
    ],
    [UserRole.ADMIN]: [
        Permission.VIEW_OWN_GRADES,
        Permission.VIEW_ALL_GRADES,
        Permission.EDIT_GRADES,
        Permission.VIEW_OWN_ASSIGNMENTS,
        Permission.VIEW_ALL_ASSIGNMENTS,
        Permission.MANAGE_ASSIGNMENTS,
        Permission.VIEW_USERS,
        Permission.CREATE_USER,
        Permission.DELETE_USER,
        Permission.VIEW_COURSES,
        Permission.CREATE_COURSE,
        Permission.DELETE_COURSE,
    ],
};

// ==========================================
// Data Models
// ==========================================

export interface User {
    id: string;
    username: string;
    password: string; // In production, this would be hashed
    role: UserRole;
    firstName: string;
    lastName: string;
    email: string;
    createdAt: Date;
}

export interface Course {
    id: string;
    name: string;
    code: string;
    description: string;
    teacherId: string;
    studentIds: string[];
    createdAt: Date;
}

export interface Assignment {
    id: string;
    courseId: string;
    title: string;
    description: string;
    dueDate: Date;
    maxScore: number;
    createdAt: Date;
}

export interface Grade {
    id: string;
    studentId: string;
    assignmentId: string;
    courseId: string;
    score: number;
    feedback?: string;
    gradedBy: string;
    gradedAt: Date;
}

// ==========================================
// API Types
// ==========================================

export interface LoginRequest {
    username: string;
    password: string;
}

export interface LoginResponse {
    success: boolean;
    user?: Omit<User, 'password'>;
    message?: string;
}

export interface ApiResponse<T = unknown> {
    success: boolean;
    data?: T;
    message?: string;
    error?: string;
}

// User without password for frontend usage
export type SafeUser = Omit<User, 'password'>;

// Create user request (admin only)
export interface CreateUserRequest {
    username: string;
    password: string;
    role: UserRole;
    firstName: string;
    lastName: string;
    email: string;
}

// Update grade request
export interface UpdateGradeRequest {
    score: number;
    feedback?: string;
}

// Create course request
export interface CreateCourseRequest {
    name: string;
    code: string;
    description: string;
    teacherId: string;
    studentIds?: string[];
}

// ==========================================
// Utility Functions
// ==========================================

export function hasPermission(role: UserRole, permission: Permission): boolean {
    return RolePermissions[role]?.includes(permission) ?? false;
}

export function hasRole(userRole: UserRole, allowedRoles: UserRole[]): boolean {
    return allowedRoles.includes(userRole);
}
