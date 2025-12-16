"use strict";
// ==========================================
// RBAC Types - Shared Type Definitions
// ==========================================
Object.defineProperty(exports, "__esModule", { value: true });
exports.RolePermissions = exports.Permission = exports.UserRole = void 0;
exports.hasPermission = hasPermission;
exports.hasRole = hasRole;
// User Roles
var UserRole;
(function (UserRole) {
    UserRole["STUDENT"] = "student";
    UserRole["TEACHER"] = "teacher";
    UserRole["ADMIN"] = "admin";
})(UserRole || (exports.UserRole = UserRole = {}));
// Permissions
var Permission;
(function (Permission) {
    // Grade permissions
    Permission["VIEW_OWN_GRADES"] = "view_own_grades";
    Permission["VIEW_ALL_GRADES"] = "view_all_grades";
    Permission["EDIT_GRADES"] = "edit_grades";
    // Assignment permissions
    Permission["VIEW_OWN_ASSIGNMENTS"] = "view_own_assignments";
    Permission["VIEW_ALL_ASSIGNMENTS"] = "view_all_assignments";
    Permission["MANAGE_ASSIGNMENTS"] = "manage_assignments";
    // User management permissions
    Permission["VIEW_USERS"] = "view_users";
    Permission["CREATE_USER"] = "create_user";
    Permission["DELETE_USER"] = "delete_user";
    // Course management permissions
    Permission["VIEW_COURSES"] = "view_courses";
    Permission["CREATE_COURSE"] = "create_course";
    Permission["DELETE_COURSE"] = "delete_course";
})(Permission || (exports.Permission = Permission = {}));
// Role-Permission Mapping
exports.RolePermissions = {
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
// Utility Functions
// ==========================================
function hasPermission(role, permission) {
    return exports.RolePermissions[role]?.includes(permission) ?? false;
}
function hasRole(userRole, allowedRoles) {
    return allowedRoles.includes(userRole);
}
//# sourceMappingURL=index.js.map