import React, { useEffect, useState, memo } from 'react';
import { useAppSelector } from '../store/hooks';
import { projectService, userService } from '../services';
import { Project, User, UserRole } from '../types';
import { Spinner, Badge } from '../components/ui';
import {
    FolderIcon,
    UserGroupIcon,
    UserPlusIcon,
    CheckCircleIcon,
} from '@heroicons/react/24/outline';

interface StatsCard {
    name: string;
    value: number;
    icon: React.ComponentType<{ className?: string }>;
    color: string;
}

const Dashboard: React.FC = () => {
    const { user } = useAppSelector((state) => state.auth);
    const [isLoading, setIsLoading] = useState(true);
    const [projects, setProjects] = useState<Project[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [stats, setStats] = useState<StatsCard[]>([]);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            setIsLoading(true);

            const projectRes = await projectService.getProjects({ limit: 5 });
            setProjects(projectRes.data || []);

            if (user?.role === UserRole.ADMIN) {
                const userRes = await userService.getUsers({ limit: 5 });
                setUsers((userRes.data || []) as User[]);

                setStats([
                    {
                        name: 'Total Projects',
                        value: projectRes.pagination?.total || 0,
                        icon: FolderIcon,
                        color: 'bg-blue-500',
                    },
                    {
                        name: 'Total Users',
                        value: userRes.pagination?.total || 0,
                        icon: UserGroupIcon,
                        color: 'bg-green-500',
                    },
                    {
                        name: 'Active Projects',
                        value: (projectRes.data || []).filter((p) => p.status === 'ACTIVE').length,
                        icon: CheckCircleIcon,
                        color: 'bg-yellow-500',
                    },
                    {
                        name: 'Pending Invites',
                        value: 0, // Would need a separate API call
                        icon: UserPlusIcon,
                        color: 'bg-purple-500',
                    },
                ]);
            } else {
                setStats([
                    {
                        name: 'Total Projects',
                        value: projectRes.pagination?.total || 0,
                        icon: FolderIcon,
                        color: 'bg-blue-500',
                    },
                    {
                        name: 'Active Projects',
                        value: (projectRes.data || []).filter((p) => p.status === 'ACTIVE').length,
                        icon: CheckCircleIcon,
                        color: 'bg-green-500',
                    },
                ]);
            }
        } catch (error) {
            console.error('Failed to fetch dashboard data:', error);
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Spinner size="lg" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Welcome Section */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                    Welcome back, {user?.name}!
                </h1>
                <p className="mt-1 text-gray-500 dark:text-gray-400">
                    Here's what's happening with your projects today.
                </p>
                <div className="mt-2">
                    <Badge
                        variant={
                            user?.role === UserRole.ADMIN
                                ? 'danger'
                                : user?.role === UserRole.MANAGER
                                    ? 'warning'
                                    : 'info'
                        }
                    >
                        {user?.role}
                    </Badge>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {stats.map((stat) => (
                    <div
                        key={stat.name}
                        className="bg-white dark:bg-gray-800 overflow-hidden shadow rounded-lg"
                    >
                        <div className="p-5">
                            <div className="flex items-center">
                                <div className={`flex-shrink-0 ${stat.color} rounded-md p-3`}>
                                    <stat.icon className="h-6 w-6 text-white" />
                                </div>
                                <div className="ml-5 w-0 flex-1">
                                    <dl>
                                        <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                                            {stat.name}
                                        </dt>
                                        <dd className="text-lg font-semibold text-gray-900 dark:text-white">
                                            {stat.value}
                                        </dd>
                                    </dl>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {/* Recent Projects */}
                <div className="bg-white dark:bg-gray-800 shadow rounded-lg">
                    <div className="px-4 py-5 sm:px-6 border-b border-gray-200 dark:border-gray-700">
                        <h2 className="text-lg font-medium text-gray-900 dark:text-white">
                            Recent Projects
                        </h2>
                    </div>
                    <ul className="divide-y divide-gray-200 dark:divide-gray-700">
                        {projects.length === 0 ? (
                            <li className="px-4 py-4 text-center text-gray-500 dark:text-gray-400">
                                No projects found
                            </li>
                        ) : (
                            projects.map((project) => (
                                <li key={project._id || project.id} className="px-4 py-4">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm font-medium text-gray-900 dark:text-white">
                                                {project.name}
                                            </p>
                                            <p className="text-sm text-gray-500 dark:text-gray-400 truncate max-w-xs">
                                                {project.description || 'No description'}
                                            </p>
                                        </div>
                                        <Badge
                                            variant={
                                                project.status === 'ACTIVE'
                                                    ? 'success'
                                                    : project.status === 'ARCHIVED'
                                                        ? 'warning'
                                                        : 'danger'
                                            }
                                        >
                                            {project.status}
                                        </Badge>
                                    </div>
                                </li>
                            ))
                        )}
                    </ul>
                </div>

                {/* Recent Users (Admin only) */}
                {user?.role === UserRole.ADMIN && (
                    <div className="bg-white dark:bg-gray-800 shadow rounded-lg">
                        <div className="px-4 py-5 sm:px-6 border-b border-gray-200 dark:border-gray-700">
                            <h2 className="text-lg font-medium text-gray-900 dark:text-white">
                                Recent Users
                            </h2>
                        </div>
                        <ul className="divide-y divide-gray-200 dark:divide-gray-700">
                            {users.length === 0 ? (
                                <li className="px-4 py-4 text-center text-gray-500 dark:text-gray-400">
                                    No users found
                                </li>
                            ) : (
                                users.map((u) => (
                                    <li key={u._id || u.id} className="px-4 py-4">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="text-sm font-medium text-gray-900 dark:text-white">
                                                    {u.name}
                                                </p>
                                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                                    {u.email}
                                                </p>
                                            </div>
                                            <div className="flex items-center space-x-2">
                                                <Badge
                                                    variant={
                                                        u.role === UserRole.ADMIN
                                                            ? 'danger'
                                                            : u.role === UserRole.MANAGER
                                                                ? 'warning'
                                                                : 'info'
                                                    }
                                                >
                                                    {u.role}
                                                </Badge>
                                                <Badge variant={u.status === 'ACTIVE' ? 'success' : 'gray'}>
                                                    {u.status}
                                                </Badge>
                                            </div>
                                        </div>
                                    </li>
                                ))
                            )}
                        </ul>
                    </div>
                )}
            </div>
        </div>
    );
};

export default memo(Dashboard);
