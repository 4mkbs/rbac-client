import React, { useEffect, useState, useCallback, memo } from 'react';
import { userService, authService } from '../services';
import { ROLE_LABELS, User, UserRole, UserStatus, Invite, InviteData } from '../types';
import {
    Button,
    Input,
    Select,
    Badge,
    Modal,
    Pagination,
    Spinner,
} from '../components/ui';
import {
    PlusIcon,
    MagnifyingGlassIcon,
    PencilIcon,
    ClipboardDocumentIcon,
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import { AxiosError } from 'axios';

const roleOptions = [
    { value: '', label: 'All roles' },
    { value: UserRole.OWNER, label: 'Owner' },
    { value: UserRole.MANAGER, label: 'Manager' },
    { value: UserRole.MEMBER, label: 'Member' },
];

const statusOptions = [
    { value: '', label: 'All statuses' },
    { value: UserStatus.ACTIVE, label: 'Active' },
    { value: UserStatus.INACTIVE, label: 'Inactive' },
];

const inviteRoleOptions = [
    { value: UserRole.OWNER, label: 'Owner' },
    { value: UserRole.MANAGER, label: 'Manager' },
    { value: UserRole.MEMBER, label: 'Member' },
];

const Users: React.FC = () => {
    const [users, setUsers] = useState<User[]>([]);
    const [invites, setInvites] = useState<Invite[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [roleFilter, setRoleFilter] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [pagination, setPagination] = useState({
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 0,
        hasNext: false,
        hasPrev: false,
    });

    // Modal states
    const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Invite form
    const [inviteEmail, setInviteEmail] = useState('');
    const [inviteRole, setInviteRole] = useState<UserRole>(UserRole.MEMBER);
    const [lastInviteLink, setLastInviteLink] = useState('');

    // Edit form
    const [editRole, setEditRole] = useState<UserRole>(UserRole.MEMBER);
    const [editStatus, setEditStatus] = useState<UserStatus>(UserStatus.ACTIVE);

    // Tabs
    const [activeTab, setActiveTab] = useState<'users' | 'invites'>('users');

    const fetchUsers = useCallback(async () => {
        try {
            setIsLoading(true);
            const response = await userService.getUsers({
                page: pagination.page,
                limit: pagination.limit,
                search: search || undefined,
                role: (roleFilter as UserRole) || undefined,
                status: (statusFilter as UserStatus) || undefined,
            });

            setUsers((response.data || []) as User[]);
            if (response.pagination) {
                setPagination((prev) => ({
                    ...prev,
                    total: response.pagination!.total,
                    totalPages: response.pagination!.totalPages,
                    hasNext: response.pagination!.hasNext,
                    hasPrev: response.pagination!.hasPrev,
                }));
            }
        } catch (error) {
            console.error('Failed to fetch users:', error);
            toast.error('Failed to fetch users');
        } finally {
            setIsLoading(false);
        }
    }, [pagination.page, pagination.limit, search, roleFilter, statusFilter]);

    const fetchInvites = useCallback(async () => {
        try {
            const response = await userService.getInvites({ page: 1, limit: 50 });
            setInvites((response.data || []) as Invite[]);
        } catch (error) {
            console.error('Failed to fetch invites:', error);
        }
    }, []);

    useEffect(() => {
        fetchUsers();
        fetchInvites();
    }, [fetchUsers, fetchInvites]);

    const handleSearch = () => {
        setPagination((prev) => ({ ...prev, page: 1 }));
        fetchUsers();
    };

    const handleCreateInvite = async () => {
        if (!inviteEmail) {
            toast.error('Email is required');
            return;
        }

        setIsSubmitting(true);
        try {
            const response = await authService.createInvite({
                email: inviteEmail,
                role: inviteRole,
            } as InviteData);

            if (response.success && response.data) {
                toast.success('Invite created successfully!');
                setLastInviteLink(response.data.inviteLink);
                setInviteEmail('');
                setInviteRole(UserRole.MEMBER);
                fetchInvites();
            }
        } catch (error) {
            const axiosError = error as AxiosError<{ message: string }>;
            toast.error(axiosError.response?.data?.message || 'Failed to create invite');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleRenewInvite = async (invite: Invite) => {
        setIsSubmitting(true);
        try {
            const response = await authService.renewInvite(invite._id || invite.id);
            setLastInviteLink(response.data!.inviteLink);
            setIsInviteModalOpen(true);
        } catch (error) {
            const axiosError = error as AxiosError<{ message: string }>;
            toast.error(axiosError.response?.data?.message || 'Failed to create a new link');
        } finally {
            setIsSubmitting(false);
            fetchInvites();
        }
    };

    const handleCancelInvite = async (invite: Invite) => {
        setIsSubmitting(true);
        try {
            await authService.cancelInvite(invite._id || invite.id);
            toast.success('Invite cancelled');
        } catch (error) {
            const axiosError = error as AxiosError<{ message: string }>;
            toast.error(axiosError.response?.data?.message || 'Failed to cancel invite');
        } finally {
            setIsSubmitting(false);
            fetchInvites();
        }
    };

    const handleCopyInviteLink = async () => {
        try {
            await navigator.clipboard.writeText(lastInviteLink);
            toast.success('Invite link copied to clipboard!');
        } catch {
            toast.error('Could not copy. Select the link and copy it.');
        }
    };

    const handleEditUser = (user: User) => {
        setSelectedUser(user);
        setEditRole(user.role);
        setEditStatus(user.status);
        setIsEditModalOpen(true);
    };

    const handleUpdateUser = async () => {
        if (!selectedUser) return;

        setIsSubmitting(true);
        try {
            const userId = selectedUser._id || selectedUser.id;

            // Update role if changed
            if (editRole !== selectedUser.role) {
                await userService.updateUserRole(userId, editRole);
            }

            // Update status if changed
            if (editStatus !== selectedUser.status) {
                await userService.updateUserStatus(userId, editStatus);
            }

            toast.success('User updated successfully!');
            setIsEditModalOpen(false);
            fetchUsers();
        } catch (error) {
            const axiosError = error as AxiosError<{ message: string }>;
            toast.error(axiosError.response?.data?.message || 'Failed to update user');
        } finally {
            setIsSubmitting(false);
        }
    };


    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-4xl font-semibold tracking-tight ">
                    Sign-ins
                </h1>
                <Button
                    leftIcon={<PlusIcon className="h-4 w-4" />}
                    onClick={() => setIsInviteModalOpen(true)}
                >
                    Invite someone
                </Button>
            </div>

            {/* Tabs */}
            <div className="border-b border-gray-200 ">
                <nav className="-mb-px flex space-x-8">
                    <button
                        onClick={() => setActiveTab('users')}
                        className={`py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'users'
                            ? 'border-primary-500 text-primary-600 '
                            : 'border-transparent text-soft hover:text-gray-700 hover:border-gray-300 '
                            }`}
                    >
                        Users
                    </button>
                    <button
                        onClick={() => setActiveTab('invites')}
                        className={`py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'invites'
                            ? 'border-primary-500 text-primary-600 '
                            : 'border-transparent text-soft hover:text-gray-700 hover:border-gray-300 '
                            }`}
                    >
                        Invites ({invites.length})
                    </button>
                </nav>
            </div>

            {activeTab === 'users' ? (
                <>
                    {/* Filters */}
                    <div className="bg-white border border-line rounded-xl p-4">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <div className="md:col-span-2">
                                <Input
                                    placeholder="Search by name or email..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                                />
                            </div>
                            <Select
                                options={roleOptions}
                                value={roleFilter}
                                onChange={(value) => {
                                    setRoleFilter(value);
                                    setPagination((prev) => ({ ...prev, page: 1 }));
                                }}
                                placeholder="Filter by role"
                            />
                            <Select
                                options={statusOptions}
                                value={statusFilter}
                                onChange={(value) => {
                                    setStatusFilter(value);
                                    setPagination((prev) => ({ ...prev, page: 1 }));
                                }}
                                placeholder="Filter by status"
                            />
                        </div>
                        <div className="mt-4 flex justify-end">
                            <Button
                                variant="secondary"
                                leftIcon={<MagnifyingGlassIcon className="h-4 w-4" />}
                                onClick={handleSearch}
                            >
                                Search
                            </Button>
                        </div>
                    </div>

                    {/* Users Table */}
                    <div className="bg-white border border-line rounded-xl overflow-hidden">
                        {isLoading ? (
                            <div className="flex items-center justify-center h-64">
                                <Spinner size="lg" />
                            </div>
                        ) : (
                            <>
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-gray-200 ">
                                        <thead className="bg-gray-50 ">
                                            <tr>
                                                <th className="px-6 py-3 text-left text-sm font-semibold ">
                                                    User
                                                </th>
                                                <th className="px-6 py-3 text-left text-sm font-semibold ">
                                                    Role
                                                </th>
                                                <th className="px-6 py-3 text-left text-sm font-semibold ">
                                                    Status
                                                </th>
                                                <th className="px-6 py-3 text-left text-sm font-semibold ">
                                                    Joined
                                                </th>
                                                <th className="px-6 py-3 text-right text-sm font-semibold ">
                                                    Actions
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-200 ">
                                            {users.map((user) => (
                                                <tr key={user._id || user.id}>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div>
                                                            <div className="text-sm font-medium text-ink ">
                                                                {user.name}
                                                            </div>
                                                            <div className="text-sm text-soft ">
                                                                {user.email}
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        {ROLE_LABELS[user.role]}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <Badge
                                                            variant={user.status === UserStatus.ACTIVE ? 'success' : 'gray'}
                                                        >
                                                            {user.status === UserStatus.ACTIVE ? 'Active' : 'Inactive'}
                                                        </Badge>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-soft ">
                                                        {new Date(user.createdAt).toLocaleDateString()}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => handleEditUser(user)}
                                                            leftIcon={<PencilIcon className="h-4 w-4" />}
                                                        >
                                                            Edit
                                                        </Button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                {users.length === 0 && (
                                    <div className="text-center py-12 text-soft ">
                                        No users found
                                    </div>
                                )}

                                {pagination.totalPages > 1 && (
                                    <Pagination
                                        currentPage={pagination.page}
                                        totalPages={pagination.totalPages}
                                        hasNext={pagination.hasNext}
                                        hasPrev={pagination.hasPrev}
                                        onPageChange={(page) => setPagination((prev) => ({ ...prev, page }))}
                                    />
                                )}
                            </>
                        )}
                    </div>
                </>
            ) : (
                // Invites Tab
                <div className="bg-white border border-line rounded-xl overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200 ">
                            <thead className="bg-gray-50 ">
                                <tr>
                                    <th className="px-6 py-3 text-left text-sm font-semibold ">
                                        Email
                                    </th>
                                    <th className="px-6 py-3 text-left text-sm font-semibold ">
                                        Role
                                    </th>
                                    <th className="px-6 py-3 text-left text-sm font-semibold ">
                                        Status
                                    </th>
                                    <th className="px-6 py-3 text-left text-sm font-semibold ">
                                        Expires
                                    </th>
                                    <th className="px-6 py-3 text-right text-sm font-semibold ">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200 ">
                                {invites.map((invite) => {
                                    const isExpired = new Date(invite.expiresAt) < new Date();
                                    const isAccepted = !!invite.acceptedAt;
                                    const isCancelled = !!invite.cancelledAt;
                                    const [label, variant] = isAccepted
                                        ? (['Accepted', 'success'] as const)
                                        : isCancelled
                                          ? (['Cancelled', 'gray'] as const)
                                          : isExpired
                                            ? (['Expired', 'danger'] as const)
                                            : (['Pending', 'warning'] as const);

                                    return (
                                        <tr key={invite._id || invite.id}>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-ink ">
                                                {invite.email}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                {ROLE_LABELS[invite.role]}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <Badge variant={variant}>{label}</Badge>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-soft ">
                                                {new Date(invite.expiresAt).toLocaleString()}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right">
                                                {!isAccepted && !isCancelled && (
                                                    <>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            disabled={isSubmitting}
                                                            onClick={() => handleRenewInvite(invite)}
                                                        >
                                                            New link
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            disabled={isSubmitting}
                                                            onClick={() => handleCancelInvite(invite)}
                                                        >
                                                            Cancel
                                                        </Button>
                                                    </>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    {invites.length === 0 && (
                        <div className="text-center py-12 text-soft ">
                            No invites found
                        </div>
                    )}
                </div>
            )}

            {/* Invite Modal */}
            <Modal
                isOpen={isInviteModalOpen}
                onClose={() => {
                    setIsInviteModalOpen(false);
                    setLastInviteLink('');
                }}
                title={lastInviteLink ? 'Invite Link' : 'Invite New User'}
                size="md"
            >
                <div className="space-y-4">
                    {!lastInviteLink && (<>
                    <Input
                        label="Email Address"
                        type="email"
                        value={inviteEmail}
                        onChange={(e) => setInviteEmail(e.target.value)}
                        placeholder="user@example.com"
                    />

                    <Select
                        label="Role"
                        options={inviteRoleOptions}
                        value={inviteRole}
                        onChange={(value) => setInviteRole(value as UserRole)}
                    />
                    </>)}

                    {lastInviteLink && (
                        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                            <p className="text-sm font-medium text-green-800 mb-2">
                                Copy this link now. It is shown only once.
                            </p>
                            <div className="flex items-center space-x-2">
                                <input
                                    type="text"
                                    readOnly
                                    value={lastInviteLink}
                                    className="flex-1 text-xs p-2 bg-white border border-gray-300 rounded"
                                />
                                <Button
                                    size="sm"
                                    variant="secondary"
                                    onClick={handleCopyInviteLink}
                                    leftIcon={<ClipboardDocumentIcon className="h-4 w-4" />}
                                >
                                    Copy
                                </Button>
                            </div>
                        </div>
                    )}

                    <div className="flex justify-end space-x-3 pt-4">
                        <Button
                            variant="secondary"
                            onClick={() => {
                                setIsInviteModalOpen(false);
                                setLastInviteLink('');
                            }}
                        >
                            Close
                        </Button>
                        {!lastInviteLink && (
                            <Button onClick={handleCreateInvite} isLoading={isSubmitting}>
                                Create Invite
                            </Button>
                        )}
                    </div>
                </div>
            </Modal>

            {/* Edit User Modal */}
            <Modal
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                title="Edit User"
                size="md"
            >
                {selectedUser && (
                    <div className="space-y-4">
                        <div>
                            <p className="text-sm font-medium text-gray-700 ">User</p>
                            <p className="text-ink ">{selectedUser.name}</p>
                            <p className="text-sm text-soft ">
                                {selectedUser.email}
                            </p>
                        </div>

                        <Select
                            label="Role"
                            options={inviteRoleOptions}
                            value={editRole}
                            onChange={(value) => setEditRole(value as UserRole)}
                        />

                        <Select
                            label="Status"
                            options={[
                                { value: UserStatus.ACTIVE, label: 'Active' },
                                { value: UserStatus.INACTIVE, label: 'Inactive' },
                            ]}
                            value={editStatus}
                            onChange={(value) => setEditStatus(value as UserStatus)}
                        />

                        <div className="flex justify-end space-x-3 pt-4">
                            <Button variant="secondary" onClick={() => setIsEditModalOpen(false)}>
                                Cancel
                            </Button>
                            <Button onClick={handleUpdateUser} isLoading={isSubmitting}>
                                Save Changes
                            </Button>
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    );
};

export default memo(Users);
