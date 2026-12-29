import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAccess } from '../../access/AccessContext';
import { accountsToClose } from '../../lib/access';
import { authService } from '../../services';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { logout } from '../../store/slices/authSlice';
import { ROLE_LABELS, UserRole } from '../../types';

const Layout: React.FC = () => {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const user = useAppSelector((state) => state.auth.user)!;
    const { map } = useAccess();
    const toClose = map ? accountsToClose(map).reduce((sum, group) => sum + group.items.length, 0) : 0;

    const pages = [
        { name: 'Access map', href: '/', for: Object.values(UserRole) },
        { name: 'Accounts to close', href: '/close', for: [UserRole.OWNER, UserRole.MANAGER], count: toClose },
        { name: 'History', href: '/history', for: [UserRole.OWNER] },
        { name: 'Sign-ins', href: '/users', for: [UserRole.OWNER] },
        { name: 'Your devices', href: '/sessions', for: Object.values(UserRole) },
    ].filter((page) => page.for.includes(user.role));

    const handleLogout = async () => {
        try {
            await authService.logout();
        } catch {
            // The session on this device ends anyway
        }
        dispatch(logout());
        navigate('/login');
    };

    return (
        <div className="min-h-screen lg:flex">
            <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-line bg-panel px-4 py-3 lg:fixed lg:inset-y-0 lg:w-56 lg:flex-col lg:flex-nowrap lg:items-stretch lg:justify-start lg:gap-6 lg:border-r lg:py-6">
                <div className="flex items-center gap-2.5 px-2">
                    <svg
                        aria-hidden="true"
                        className="h-7 w-7 text-primary-600"
                        viewBox="0 0 30 30"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.6"
                        strokeLinecap="round"
                    >
                        <circle cx="10" cy="10" r="6.5" />
                        <path d="M15 15l11 11M21 21l3.5-3.5M25 25l2-2" />
                    </svg>
                    <span className="text-xl font-bold tracking-tight">Keyroster</span>
                </div>
                <nav
                    aria-label="Main"
                    className="order-last -mx-2 flex w-[calc(100%+1rem)] gap-1 overflow-x-auto px-2 lg:order-none lg:mx-0 lg:w-full lg:flex-col lg:px-0"
                >
                    {pages.map(({ name, href, count }) => (
                        <NavLink
                            key={href}
                            to={href}
                            end
                            className={({ isActive }) =>
                                `flex min-h-[44px] flex-none items-center justify-between gap-2 rounded-lg px-3 font-semibold ${isActive ? 'bg-primary-100 text-primary-700' : 'text-gray-700 hover:bg-primary-50'}`
                            }
                        >
                            {name}
                            {count ? <span>{count}</span> : null}
                        </NavLink>
                    ))}
                </nav>
                <div className="flex items-center gap-3 px-2 text-sm lg:mt-auto lg:block">
                    <div className="hidden sm:block">
                        <p className="font-semibold">{user.name}</p>
                        <p className="text-soft">{`${ROLE_LABELS[user.role]}, ${user.organization?.name}`}</p>
                    </div>
                    <button type="button" onClick={handleLogout} className="py-2 text-primary-600 underline">
                        Sign out
                    </button>
                </div>
            </header>
            <main className="min-w-0 flex-1 px-4 py-8 sm:px-8 lg:ml-56">
                <Outlet />
            </main>
        </div>
    );
};

export default Layout;
