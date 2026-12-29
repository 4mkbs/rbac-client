import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Button, Input } from '../components/ui';
import { errorMessage } from '../lib/errorMessage';
import { authService } from '../services';
import { useAppDispatch } from '../store/hooks';
import { setCredentials } from '../store/slices/authSlice';

const Signup: React.FC = () => {
    const [form, setForm] = useState({ organizationName: '', name: '', email: '', password: '' });
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const field = (name: keyof typeof form) => ({
        required: true,
        value: form[name],
        onChange: (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [name]: e.target.value }),
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            const response = await authService.register(form);
            dispatch(setCredentials(response.data!));
            navigate('/');
        } catch (error) {
            toast.error(errorMessage(error));
            setIsLoading(false);
        }
    };

    return (
        <main className="flex min-h-screen items-center justify-center bg-panel px-4 py-12">
            <div className="w-full max-w-md space-y-6">
                <div className="text-center">
                    <h1 className="text-3xl font-semibold tracking-tight">Set up your organization</h1>
                    <p className="mt-2 text-soft">See who can reach what, and close it when they leave.</p>
                </div>
                <form
                    onSubmit={handleSubmit}
                    className="space-y-5 rounded-xl border border-line bg-white p-6 sm:p-8"
                >
                    <Input label="Organization" maxLength={100} autoComplete="organization" {...field('organizationName')} />
                    <Input label="Your name" minLength={2} maxLength={100} autoComplete="name" {...field('name')} />
                    <Input label="Work email" type="email" autoComplete="email" {...field('email')} />
                    <Input
                        label="Password"
                        type="password"
                        minLength={8}
                        autoComplete="new-password"
                        helperText="At least 8 characters, with a capital letter, a small letter and a number"
                        {...field('password')}
                    />
                    <Button type="submit" isLoading={isLoading} className="w-full">
                        Create organization
                    </Button>
                </form>
                <p className="text-center text-soft">
                    Already have an account?{' '}
                    <Link to="/login" className="text-primary-600 underline">
                        Sign in
                    </Link>
                </p>
            </div>
        </main>
    );
};

export default Signup;
