// ==========================================
// Auth Context - Manages authentication state
// ==========================================

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { SafeUser, UserRole, Permission, hasPermission as checkPermission } from 'rbac-types';

interface AuthContextType {
    user: SafeUser | null;
    isLoading: boolean;
    error: string | null;
    login: (username: string, password: string) => Promise<boolean>;
    logout: () => Promise<void>;
    hasRole: (...roles: UserRole[]) => boolean;
    hasPermission: (permission: Permission) => boolean;
    clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
    children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
    const [user, setUser] = useState<SafeUser | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Check if user is already logged in on mount
    useEffect(() => {
        checkAuth();
    }, []);

    const checkAuth = async () => {
        try {
            const response = await fetch('/api/auth/me', {
                credentials: 'include',
            });

            if (response.ok) {
                const data = await response.json();
                if (data.success && data.data) {
                    setUser(data.data);
                }
            }
        } catch {
            // User not authenticated, that's fine
        } finally {
            setIsLoading(false);
        }
    };

    const login = async (username: string, password: string): Promise<boolean> => {
        setIsLoading(true);
        setError(null);

        try {
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
                body: JSON.stringify({ username, password }),
            });

            const data = await response.json();

            if (data.success && data.user) {
                setUser(data.user);
                return true;
            } else {
                setError(data.message || 'Login failed');
                return false;
            }
        } catch {
            setError('Network error. Please try again.');
            return false;
        } finally {
            setIsLoading(false);
        }
    };

    const logout = async (): Promise<void> => {
        try {
            await fetch('/api/auth/logout', {
                method: 'POST',
                credentials: 'include',
            });
        } finally {
            setUser(null);
        }
    };

    const hasRole = (...roles: UserRole[]): boolean => {
        if (!user) return false;
        return roles.includes(user.role);
    };

    const hasPermission = (permission: Permission): boolean => {
        if (!user) return false;
        return checkPermission(user.role, permission);
    };

    const clearError = () => setError(null);

    return (
        <AuthContext.Provider
            value={{
                user,
                isLoading,
                error,
                login,
                logout,
                hasRole,
                hasPermission,
                clearError,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth(): AuthContextType {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
