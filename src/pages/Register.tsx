import React, { useState, useEffect, memo } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useAppDispatch } from '../store/hooks';
import { setCredentials } from '../store/slices/authSlice';
import { authService } from '../services';
import { Input, Button, Spinner, Badge } from '../components/ui';
import toast from 'react-hot-toast';
import { AxiosError } from 'axios';
import { UserRole } from '../types';

const Register: React.FC = () => {
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token') || '';

    const [inviteToken, setInviteToken] = useState(token);
    const [name, setName] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isValidating, setIsValidating] = useState(false);
    const [inviteInfo, setInviteInfo] = useState<{
        email: string;
        role: UserRole;
        expiresAt: string;
    } | null>(null);
    const [errors, setErrors] = useState<{
        token?: string;
        name?: string;
        password?: string;
        confirmPassword?: string;
    }>({});

    const navigate = useNavigate();
    const dispatch = useAppDispatch();

    useEffect(() => {
        if (token) {
            validateToken(token);
        }
    }, [token]);

    const validateToken = async (tokenToValidate: string) => {
        setIsValidating(true);
        try {
            const response = await authService.validateInvite(tokenToValidate);
            if (response.success && response.data) {
                setInviteInfo(response.data);
                setErrors({});
            }
        } catch (error) {
            const axiosError = error as AxiosError<{ message: string }>;
            setErrors({ token: axiosError.response?.data?.message || 'Invalid invite token' });
            setInviteInfo(null);
        } finally {
            setIsValidating(false);
        }
    };

    const handleValidateToken = () => {
        if (!inviteToken.trim()) {
            setErrors({ token: 'Invite token is required' });
            return;
        }
        validateToken(inviteToken);
    };

    const validate = (): boolean => {
        const newErrors: typeof errors = {};

        if (!inviteToken) {
            newErrors.token = 'Invite token is required';
        }

        if (!name) {
            newErrors.name = 'Name is required';
        } else if (name.length < 2) {
            newErrors.name = 'Name must be at least 2 characters';
        }

        if (!password) {
            newErrors.password = 'Password is required';
        } else if (password.length < 8) {
            newErrors.password = 'Password must be at least 8 characters';
        } else if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password)) {
            newErrors.password =
                'Password must contain at least one uppercase letter, one lowercase letter, and one number';
        }

        if (password !== confirmPassword) {
            newErrors.confirmPassword = 'Passwords do not match';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validate()) return;

        setIsLoading(true);

        try {
            const response = await authService.registerViaInvite({
                token: inviteToken,
                name,
                password,
            });

            if (response.success && response.data) {
                dispatch(setCredentials(response.data));
                toast.success('Registration successful! Welcome!');
                navigate('/dashboard');
            }
        } catch (error) {
            const axiosError = error as AxiosError<{ message: string }>;
            toast.error(axiosError.response?.data?.message || 'Registration failed');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-8">
                <div>
                    <h1 className="text-center text-3xl font-bold text-primary-600">
                        RBAC Admin System
                    </h1>
                    <h2 className="mt-6 text-center text-2xl font-semibold text-gray-900 dark:text-white">
                        Complete your registration
                    </h2>
                    <p className="mt-2 text-center text-sm text-gray-600 dark:text-gray-400">
                        Already have an account?{' '}
                        <Link to="/login" className="text-primary-600 hover:text-primary-500">
                            Sign in
                        </Link>
                    </p>
                </div>

                <div className="bg-white dark:bg-gray-800 py-8 px-4 shadow sm:rounded-lg sm:px-10">
                    {!inviteInfo ? (
                        <div className="space-y-6">
                            <Input
                                label="Invite Token"
                                type="text"
                                value={inviteToken}
                                onChange={(e) => setInviteToken(e.target.value)}
                                error={errors.token}
                                placeholder="Enter your invite token"
                            />

                            {isValidating ? (
                                <div className="flex justify-center">
                                    <Spinner />
                                </div>
                            ) : (
                                <Button
                                    type="button"
                                    onClick={handleValidateToken}
                                    className="w-full"
                                >
                                    Validate Token
                                </Button>
                            )}
                        </div>
                    ) : (
                        <form className="space-y-6" onSubmit={handleSubmit}>
                            <div className="bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 rounded-lg p-4 mb-4">
                                <h3 className="text-sm font-medium text-green-800 dark:text-green-200 mb-2">
                                    Invite Details
                                </h3>
                                <div className="text-sm text-green-700 dark:text-green-300 space-y-1">
                                    <p>
                                        <strong>Email:</strong> {inviteInfo.email}
                                    </p>
                                    <p className="flex items-center">
                                        <strong className="mr-2">Role:</strong>
                                        <Badge
                                            variant={
                                                inviteInfo.role === UserRole.ADMIN
                                                    ? 'danger'
                                                    : inviteInfo.role === UserRole.MANAGER
                                                        ? 'warning'
                                                        : 'info'
                                            }
                                        >
                                            {inviteInfo.role}
                                        </Badge>
                                    </p>
                                    <p>
                                        <strong>Expires:</strong>{' '}
                                        {new Date(inviteInfo.expiresAt).toLocaleString()}
                                    </p>
                                </div>
                            </div>

                            <Input
                                label="Full Name"
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                error={errors.name}
                                placeholder="John Doe"
                                autoComplete="name"
                            />

                            <Input
                                label="Password"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                error={errors.password}
                                placeholder="••••••••"
                                helperText="At least 8 characters with uppercase, lowercase, and number"
                                autoComplete="new-password"
                            />

                            <Input
                                label="Confirm Password"
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                error={errors.confirmPassword}
                                placeholder="••••••••"
                                autoComplete="new-password"
                            />

                            <Button
                                type="submit"
                                isLoading={isLoading}
                                className="w-full"
                            >
                                Complete Registration
                            </Button>

                            <button
                                type="button"
                                onClick={() => setInviteInfo(null)}
                                className="w-full text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                            >
                                Use a different token
                            </button>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
};

export default memo(Register);
