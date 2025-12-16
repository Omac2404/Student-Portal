// ==========================================
// Server Entry Point
// ==========================================

import { createApp } from './app.js';

const PORT = process.env.PORT || 3001;

const app = createApp();

app.listen(PORT, () => {
    console.log(`🚀 RBAC Student Portal Backend running on http://localhost:${PORT}`);
    console.log(`📚 API Documentation:`);
    console.log(`   POST /api/auth/login     - Login with username/password`);
    console.log(`   POST /api/auth/logout    - Logout current user`);
    console.log(`   GET  /api/auth/me        - Get current user info`);
    console.log(`   GET  /api/grades         - Get grades (role-filtered)`);
    console.log(`   PUT  /api/grades/:id     - Update grade (Teacher/Admin)`);
    console.log(`   GET  /api/users          - Get all users (Admin only)`);
    console.log(`   POST /api/users          - Create user (Admin only)`);
    console.log(`   DELETE /api/users/:id    - Delete user (Admin only)`);
    console.log(`   GET  /api/courses        - Get courses (role-filtered)`);
    console.log(`   POST /api/courses        - Create course (Admin only)`);
    console.log(`   GET  /api/assignments    - Get assignments (role-filtered)`);
    console.log(`\n👤 Mock Users:`);
    console.log(`   student1 / student123  (Student)`);
    console.log(`   teacher1 / teacher123  (Teacher)`);
    console.log(`   admin1   / admin123    (Admin)`);
});
