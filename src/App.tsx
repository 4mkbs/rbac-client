import React, { useEffect } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AccessProvider } from './access/AccessContext';
import { Layout, ProtectedRoute } from './components/layout';
import { Spinner } from './components/ui';
import { AccessMap, AccountsToClose, AuditLogs, Login, Register, Sessions, Signup, Users } from './pages';
import { refreshSession } from './services/api';
import { useAppDispatch, useAppSelector } from './store/hooks';
import { logout } from './store/slices/authSlice';
import { UserRole } from './types';

const App: React.FC = () => {
    const { isAuthenticated, isRestoring } = useAppSelector((state) => state.auth);
    const dispatch = useAppDispatch();

    useEffect(() => {
        refreshSession().catch(() => dispatch(logout()));
    }, [dispatch]);

    if (isRestoring) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Spinner />
            </div>
        );
    }

    const guestOnly = (page: React.ReactElement) => (isAuthenticated ? <Navigate to="/" replace /> : page);
    const only = (roles: UserRole[], page: React.ReactElement) => (
        <ProtectedRoute allowedRoles={roles}>{page}</ProtectedRoute>
    );

    return (
        <Routes>
            <Route path="/login" element={guestOnly(<Login />)} />
            <Route path="/signup" element={guestOnly(<Signup />)} />
            <Route path="/register" element={guestOnly(<Register />)} />
            <Route
                element={
                    <ProtectedRoute>
                        <AccessProvider>
                            <Layout />
                        </AccessProvider>
                    </ProtectedRoute>
                }
            >
                <Route path="/" element={<AccessMap />} />
                <Route path="/close" element={only([UserRole.OWNER, UserRole.MANAGER], <AccountsToClose />)} />
                <Route path="/history" element={only([UserRole.OWNER], <AuditLogs />)} />
                <Route path="/users" element={only([UserRole.OWNER], <Users />)} />
                <Route path="/sessions" element={<Sessions />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
};

export default App;
