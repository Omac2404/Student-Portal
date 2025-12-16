export declare enum UserRole {
    STUDENT = "student",
    TEACHER = "teacher",
    ADMIN = "admin"
}
export declare enum Permission {
    VIEW_OWN_GRADES = "view_own_grades",
    VIEW_ALL_GRADES = "view_all_grades",
    EDIT_GRADES = "edit_grades",
    VIEW_OWN_ASSIGNMENTS = "view_own_assignments",
    VIEW_ALL_ASSIGNMENTS = "view_all_assignments",
    MANAGE_ASSIGNMENTS = "manage_assignments",
    VIEW_USERS = "view_users",
    CREATE_USER = "create_user",
    DELETE_USER = "delete_user",
    VIEW_COURSES = "view_courses",
    CREATE_COURSE = "create_course",
    DELETE_COURSE = "delete_course"
}
export declare const RolePermissions: Record<UserRole, Permission[]>;
export interface User {
    id: string;
    username: string;
    password: string;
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
export type SafeUser = Omit<User, 'password'>;
export interface CreateUserRequest {
    username: string;
    password: string;
    role: UserRole;
    firstName: string;
    lastName: string;
    email: string;
}
export interface UpdateGradeRequest {
    score: number;
    feedback?: string;
}
export interface CreateCourseRequest {
    name: string;
    code: string;
    description: string;
    teacherId: string;
    studentIds?: string[];
}
export declare function hasPermission(role: UserRole, permission: Permission): boolean;
export declare function hasRole(userRole: UserRole, allowedRoles: UserRole[]): boolean;
//# sourceMappingURL=index.d.ts.map