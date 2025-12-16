# 🛡️ RBAC Student Portal (Role-Based Access Control Student Portal)

This project is a comprehensive full-stack application designed to demonstrate mastery of **Role-Based Access Control (RBAC)** architecture, ensuring specialized access and functionality for different user types (Student, Teacher, Admin).

The backend authorization logic is developed with a strict focus on code quality, enforced by **mandatory 90%+ Unit Test coverage**, making this a strong portfolio piece demonstrating commitment to robust and secure application development.

## ✨ Key Features

* **Role-Based Access Control (RBAC):** Implementation of robust backend middleware to restrict API endpoint access based on roles (Teacher can update grades; Student cannot).
* **Mandatory Unit Testing:** All critical backend authorization logic is covered by **over 90% Unit Tests** using Supertest and Jest, proving reliability and security.
* **Dynamic Frontend:** The React interface dynamically renders navigation and components (e.g., 'Edit' buttons) based on the authenticated user's role.
* **Full-Stack Monorepo:** Structured as a monorepository with separate workspaces for the Frontend and Backend services, leveraging TypeScript for type safety across the entire stack.

## 👥 User Roles and Permissions

| Role | Tasks / Permissions | Access Level |
| :--- | :--- | :--- |
| **Student** | Views own assignments and grades. | Read-Only (Own Data) |
| **Teacher** | Views and updates all students' grades and statuses. | Read/Write (All Student Data) |
| **Admin** | Manages users and courses (Create/Delete). | Full CRUD Access |

## 🛠️ Technology Stack

| Category | Technology | Focus / Libraries |
| :--- | :--- | :--- |
| **Frontend** | React, TypeScript | Advanced state management and dynamic UI rendering. |
| **Backend** | Node.js, Express.js, TypeScript | API endpoints, Authentication (AuthN), and **Authorization (AuthZ)**. |
| **Test Libraries** | Jest, Supertest, RTL | Unit, Integration, and Component testing. |
| **Data Storage**| In-Memory State | Used for quick start and focused testing (No Database required). |

## 🚀 Getting Started (Local Setup)

This project avoids heavy dependencies (like Docker), running directly on your local Node.js environment.

### Prerequisites

* Node.js (LTS Recommended)
* npm or Yarn

### 1. Cloning the Repository

```bash
git clone [YOUR_REPO_URL]
cd rbac-student-portal
