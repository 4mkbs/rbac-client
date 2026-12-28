import React, { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Layout, ProtectedRoute } from './components/layout';
import { Login, Register, Dashboard, Users, Projects, Sessions, AuditLogs } from './pages';
import { Spinner } from './components/ui';
import { refreshSession } from './services/api';
import { useAppDispatch, useAppSelector } from './store/hooks';
import { logout } from './store/slices/authSlice';
import { UserRole } from './types';

const App: React.FC = () => {
    const { isAuthenticated, isRestoring } = useAppSelector((state) => state.auth);
    const dispatch = useAppDispatch();

    useEffect(() => {
        // Older versions stored tokens here
        localStorage.removeItem('auth');
        refreshSession().catch(() => dispatch(logout()));
    }, [dispatch]);

    if (isRestoring) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900">
                <Spinner />
            </div>
        );
    }

    return (
        <Routes>
            {/* Public Routes */}
            <Route
                path="/login"
                element={
                    isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />
                }
            />
            <Route
                path="/register"
                element={
                    isAuthenticated ? <Navigate to="/dashboard" replace /> : <Register />
                }
            />

            {/* Protected Routes */}
            <Route
                path="/dashboard"
                element={
                    <ProtectedRoute>
                        <Layout>
                            <Dashboard />
                        </Layout>
                    </ProtectedRoute>
                }
            />

            <Route
                path="/projects"
                element={
                    <ProtectedRoute>
                        <Layout>
                            <Projects />
                        </Layout>
                    </ProtectedRoute>
                }
            />

            <Route
                path="/users"
                element={
                    <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
                        <Layout>
                            <Users />
                        </Layout>
                    </ProtectedRoute>
                }
            />

            <Route
                path="/audit-log"
                element={
                    <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
                        <Layout>
                            <AuditLogs />
                        </Layout>
                    </ProtectedRoute>
                }
            />

            <Route
                path="/sessions"
                element={
                    <ProtectedRoute>
                        <Layout>
                            <Sessions />
                        </Layout>
                    </ProtectedRoute>
                }
            />

            {/* Default redirect */}
            <Route
                path="/"
                element={<Navigate to={isAuthenticated ? '/dashboard' : '/login'} replace />}
            />

            {/* 404 - Redirect to dashboard or login */}
            <Route
                path="*"
                element={<Navigate to={isAuthenticated ? '/dashboard' : '/login'} replace />}
            />
        </Routes>
    );
};

export default App;
