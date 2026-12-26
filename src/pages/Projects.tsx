import React, { useEffect, useState, useCallback, memo } from 'react';
import { projectService } from '../services';
import { useAppSelector } from '../store/hooks';
import { Project, ProjectStatus, UserRole, CreateProjectData, UpdateProjectData } from '../types';
import {
    Button,
    Input,
    Select,
    Badge,
    Modal,
    Pagination,
    Spinner,
    Textarea,
} from '../components/ui';
import {
    PlusIcon,
    MagnifyingGlassIcon,
    PencilIcon,
    TrashIcon,
    ArrowPathIcon,
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import { AxiosError } from 'axios';

const statusOptions = [
    { value: '', label: 'All Status' },
    { value: ProjectStatus.ACTIVE, label: 'Active' },
    { value: ProjectStatus.ARCHIVED, label: 'Archived' },
];

const projectStatusOptions = [
    { value: ProjectStatus.ACTIVE, label: 'Active' },
    { value: ProjectStatus.ARCHIVED, label: 'Archived' },
];

const Projects: React.FC = () => {
    const { user } = useAppSelector((state) => state.auth);
    const isAdmin = user?.role === UserRole.ADMIN;
    const canEdit = isAdmin || user?.role === UserRole.MANAGER;

    const [projects, setProjects] = useState<Project[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [includeDeleted, setIncludeDeleted] = useState(false);
    const [pagination, setPagination] = useState({
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 0,
        hasNext: false,
        hasPrev: false,
    });

    // Modal states
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [selectedProject, setSelectedProject] = useState<Project | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Form state
    const [formData, setFormData] = useState<CreateProjectData>({
        name: '',
        description: '',
    });
    const [editFormData, setEditFormData] = useState<UpdateProjectData>({
        name: '',
        description: '',
        status: ProjectStatus.ACTIVE,
    });

    const fetchProjects = useCallback(async () => {
        try {
            setIsLoading(true);
            const response = await projectService.getProjects({
                page: pagination.page,
                limit: pagination.limit,
                search: search || undefined,
                status: (statusFilter as ProjectStatus) || undefined,
                includeDeleted: isAdmin ? includeDeleted : false,
            });

            setProjects(response.data || []);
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
            console.error('Failed to fetch projects:', error);
            toast.error('Failed to fetch projects');
        } finally {
            setIsLoading(false);
        }
    }, [pagination.page, pagination.limit, search, statusFilter, includeDeleted, isAdmin]);

    useEffect(() => {
        fetchProjects();
    }, [fetchProjects]);

    const handleSearch = () => {
        setPagination((prev) => ({ ...prev, page: 1 }));
        fetchProjects();
    };

    const handleCreateProject = async () => {
        if (!formData.name.trim()) {
            toast.error('Project name is required');
            return;
        }

        setIsSubmitting(true);
        try {
            const response = await projectService.createProject(formData);

            if (response.success) {
                toast.success('Project created successfully!');
                setIsCreateModalOpen(false);
                setFormData({ name: '', description: '' });
                fetchProjects();
            }
        } catch (error) {
            const axiosError = error as AxiosError<{ message: string }>;
            toast.error(axiosError.response?.data?.message || 'Failed to create project');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleEditProject = (project: Project) => {
        setSelectedProject(project);
        setEditFormData({
            name: project.name,
            description: project.description,
            status: project.status,
        });
        setIsEditModalOpen(true);
    };

    const handleUpdateProject = async () => {
        if (!selectedProject || !editFormData.name?.trim()) {
            toast.error('Project name is required');
            return;
        }

        setIsSubmitting(true);
        try {
            const projectId = selectedProject._id || selectedProject.id;
            const response = await projectService.updateProject(projectId, editFormData);

            if (response.success) {
                toast.success('Project updated successfully!');
                setIsEditModalOpen(false);
                fetchProjects();
            }
        } catch (error) {
            const axiosError = error as AxiosError<{ message: string }>;
            toast.error(axiosError.response?.data?.message || 'Failed to update project');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDeleteClick = (project: Project) => {
        setSelectedProject(project);
        setIsDeleteModalOpen(true);
    };

    const handleDeleteProject = async () => {
        if (!selectedProject) return;

        setIsSubmitting(true);
        try {
            const projectId = selectedProject._id || selectedProject.id;
            await projectService.deleteProject(projectId);
            toast.success('Project deleted successfully!');
            setIsDeleteModalOpen(false);
            fetchProjects();
        } catch (error) {
            const axiosError = error as AxiosError<{ message: string }>;
            toast.error(axiosError.response?.data?.message || 'Failed to delete project');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleRestoreProject = async (project: Project) => {
        try {
            const projectId = project._id || project.id;
            await projectService.restoreProject(projectId);
            toast.success('Project restored successfully!');
            fetchProjects();
        } catch (error) {
            const axiosError = error as AxiosError<{ message: string }>;
            toast.error(axiosError.response?.data?.message || 'Failed to restore project');
        }
    };

    const getStatusBadgeVariant = (status: ProjectStatus) => {
        switch (status) {
            case ProjectStatus.ACTIVE:
                return 'success';
            case ProjectStatus.ARCHIVED:
                return 'warning';
            case ProjectStatus.DELETED:
                return 'danger';
            default:
                return 'gray';
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                    Project Management
                </h1>
                <Button
                    leftIcon={<PlusIcon className="h-4 w-4" />}
                    onClick={() => setIsCreateModalOpen(true)}
                >
                    New Project
                </Button>
            </div>

            {/* Filters */}
            <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="md:col-span-2">
                        <Input
                            placeholder="Search projects..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                        />
                    </div>
                    <Select
                        options={statusOptions}
                        value={statusFilter}
                        onChange={(value) => {
                            setStatusFilter(value);
                            setPagination((prev) => ({ ...prev, page: 1 }));
                        }}
                        placeholder="Filter by status"
                    />
                    {isAdmin && (
                        <div className="flex items-center">
                            <label className="flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={includeDeleted}
                                    onChange={(e) => setIncludeDeleted(e.target.checked)}
                                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                                />
                                <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                                    Include deleted
                                </span>
                            </label>
                        </div>
                    )}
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

            {/* Projects Grid */}
            {isLoading ? (
                <div className="flex items-center justify-center h-64">
                    <Spinner size="lg" />
                </div>
            ) : projects.length === 0 ? (
                <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-12 text-center">
                    <p className="text-gray-500 dark:text-gray-400">No projects found</p>
                    <Button
                        className="mt-4"
                        onClick={() => setIsCreateModalOpen(true)}
                        leftIcon={<PlusIcon className="h-4 w-4" />}
                    >
                        Create your first project
                    </Button>
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {projects.map((project) => (
                            <div
                                key={project._id || project.id}
                                className={`bg-white dark:bg-gray-800 shadow rounded-lg overflow-hidden ${project.isDeleted ? 'opacity-60' : ''
                                    }`}
                            >
                                <div className="p-6">
                                    <div className="flex items-start justify-between">
                                        <h3 className="text-lg font-medium text-gray-900 dark:text-white truncate">
                                            {project.name}
                                        </h3>
                                        <Badge variant={getStatusBadgeVariant(project.status)}>
                                            {project.status}
                                        </Badge>
                                    </div>
                                    <p className="mt-2 text-sm text-gray-500 dark:text-gray-400 line-clamp-3">
                                        {project.description || 'No description'}
                                    </p>
                                    <div className="mt-4 text-xs text-gray-400 dark:text-gray-500">
                                        Created: {new Date(project.createdAt).toLocaleDateString()}
                                    </div>
                                </div>
                                {canEdit && (
                                    <div className="px-6 py-3 bg-gray-50 dark:bg-gray-700 flex justify-end space-x-2">
                                        {project.isDeleted ? (
                                            <Button
                                                variant="success"
                                                size="sm"
                                                onClick={() => handleRestoreProject(project)}
                                                leftIcon={<ArrowPathIcon className="h-4 w-4" />}
                                            >
                                                Restore
                                            </Button>
                                        ) : (
                                            <>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => handleEditProject(project)}
                                                    leftIcon={<PencilIcon className="h-4 w-4" />}
                                                >
                                                    Edit
                                                </Button>
                                                {isAdmin && (
                                                    <Button
                                                        variant="danger"
                                                        size="sm"
                                                        onClick={() => handleDeleteClick(project)}
                                                        leftIcon={<TrashIcon className="h-4 w-4" />}
                                                    >
                                                        Delete
                                                    </Button>
                                                )}
                                            </>
                                        )}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>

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

            {/* Create Project Modal */}
            <Modal
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                title="Create New Project"
                size="md"
            >
                <div className="space-y-4">
                    <Input
                        label="Project Name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Enter project name"
                    />

                    <Textarea
                        label="Description"
                        value={formData.description || ''}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        placeholder="Enter project description"
                        rows={4}
                    />

                    <div className="flex justify-end space-x-3 pt-4">
                        <Button variant="secondary" onClick={() => setIsCreateModalOpen(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleCreateProject} isLoading={isSubmitting}>
                            Create Project
                        </Button>
                    </div>
                </div>
            </Modal>

            {/* Edit Project Modal */}
            <Modal
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                title="Edit Project"
                size="md"
            >
                <div className="space-y-4">
                    <Input
                        label="Project Name"
                        value={editFormData.name || ''}
                        onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                        placeholder="Enter project name"
                    />

                    <Textarea
                        label="Description"
                        value={editFormData.description || ''}
                        onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })}
                        placeholder="Enter project description"
                        rows={4}
                    />

                    <Select
                        label="Status"
                        options={projectStatusOptions}
                        value={editFormData.status || ProjectStatus.ACTIVE}
                        onChange={(value) =>
                            setEditFormData({ ...editFormData, status: value as ProjectStatus })
                        }
                    />

                    <div className="flex justify-end space-x-3 pt-4">
                        <Button variant="secondary" onClick={() => setIsEditModalOpen(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleUpdateProject} isLoading={isSubmitting}>
                            Save Changes
                        </Button>
                    </div>
                </div>
            </Modal>

            {/* Delete Confirmation Modal */}
            <Modal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                title="Delete Project"
                size="sm"
            >
                <div className="space-y-4">
                    <p className="text-gray-500 dark:text-gray-400">
                        Are you sure you want to delete{' '}
                        <strong className="text-gray-900 dark:text-white">
                            {selectedProject?.name}
                        </strong>
                        ? This action can be undone by an admin.
                    </p>

                    <div className="flex justify-end space-x-3 pt-4">
                        <Button variant="secondary" onClick={() => setIsDeleteModalOpen(false)}>
                            Cancel
                        </Button>
                        <Button variant="danger" onClick={handleDeleteProject} isLoading={isSubmitting}>
                            Delete
                        </Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default memo(Projects);
