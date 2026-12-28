import React, { memo, useEffect, useState } from 'react';
import { auditLogService } from '../services';
import { AUDIT_ACTIONS, AuditAction, AuditLog, PaginationMeta } from '../types';
import { Badge, Button, Input, Pagination, Select, Spinner } from '../components/ui';

const actionOptions = [
    { value: '', label: 'All actions' },
    ...Object.entries(AUDIT_ACTIONS).map(([value, label]) => ({ value, label })),
];

const noFilters = { action: '', user: '', from: '', to: '' };

const badgeFor = (action: AuditAction) => {
    if (/DELETED|CANCELLED|ENDED/.test(action)) return 'danger';
    if (/CHANGED|UPDATED|RENEWED/.test(action)) return 'warning';
    if (/CREATED|ACCEPTED/.test(action)) return 'success';
    return 'gray';
};

/** Start of a local calendar day, so the filter matches the dates on screen. */
const startOfDay = (day: string, addDays = 0): string | undefined => {
    if (!day) return undefined;
    const date = new Date(`${day}T00:00:00`);
    date.setDate(date.getDate() + addDays);
    return date.toISOString();
};

const describe = ({ details = {} }: AuditLog): string => {
    const { oldRole, newRole, oldStatus, newStatus, name, email, role, ended } = details;
    if (newRole) return `${oldRole} → ${newRole}`;
    if (newStatus) return `${oldStatus} → ${newStatus}`;
    if (ended) return `${ended} other sessions`;
    return [name, email, role].filter(Boolean).join(', ');
};

const AuditLogs: React.FC = () => {
    const [filters, setFilters] = useState(noFilters);
    const [userSearch, setUserSearch] = useState('');
    const [page, setPage] = useState(1);
    const [attempt, setAttempt] = useState(0);
    const [logs, setLogs] = useState<AuditLog[]>([]);
    const [pagination, setPagination] = useState<PaginationMeta | null>(null);
    const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

    const changeFilters = (changes: Partial<typeof noFilters>) => {
        setFilters((current) => ({ ...current, ...changes }));
        setPage(1);
    };

    // Search once typing pauses
    useEffect(() => {
        const user = userSearch.trim();
        if (user === filters.user) return;
        const timer = setTimeout(() => changeFilters({ user }), 300);
        return () => clearTimeout(timer);
    }, [userSearch, filters.user]);

    useEffect(() => {
        // A slow answer to an earlier filter must not replace a newer one
        let isCurrent = true;
        setStatus('loading');
        auditLogService
            .getAuditLogs({
                page,
                limit: 20,
                action: (filters.action as AuditAction) || undefined,
                user: filters.user || undefined,
                from: startOfDay(filters.from),
                to: startOfDay(filters.to, 1),
            })
            .then((response) => {
                if (!isCurrent) return;
                setLogs(response.data || []);
                setPagination(response.pagination);
                setStatus('ready');
            })
            .catch(() => {
                if (isCurrent) setStatus('error');
            });
        return () => {
            isCurrent = false;
        };
    }, [filters, page, attempt]);

    const hasFilters = Object.values(filters).some(Boolean) || userSearch !== '';

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Audit Log</h1>
                <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                    Who did what, and when.
                    {pagination && status === 'ready' && ` ${pagination.total} entries.`}
                </p>
            </div>

            <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <Input
                    id="audit-user"
                    label="Person"
                    placeholder="Name or email"
                    maxLength={100}
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                />
                <Select
                    id="audit-action"
                    label="Action"
                    options={actionOptions}
                    value={filters.action}
                    onChange={(action) => changeFilters({ action })}
                />
                <Input
                    id="audit-from"
                    label="From"
                    type="date"
                    max={filters.to || undefined}
                    value={filters.from}
                    onChange={(e) => changeFilters({ from: e.target.value })}
                />
                <Input
                    id="audit-to"
                    label="To"
                    type="date"
                    min={filters.from || undefined}
                    value={filters.to}
                    onChange={(e) => changeFilters({ to: e.target.value })}
                />
                {hasFilters && (
                    <div className="sm:col-span-2 lg:col-span-4">
                        <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => {
                                setUserSearch('');
                                changeFilters(noFilters);
                            }}
                        >
                            Clear filters
                        </Button>
                    </div>
                )}
            </div>

            <div className="bg-white dark:bg-gray-800 shadow rounded-lg overflow-hidden">
                {status === 'loading' ? (
                    <div className="flex items-center justify-center h-64">
                        <Spinner size="lg" />
                    </div>
                ) : status === 'error' ? (
                    <div className="text-center py-12 space-y-4">
                        <p className="text-gray-600 dark:text-gray-400">
                            Could not load the audit log.
                        </p>
                        <Button variant="secondary" onClick={() => setAttempt((n) => n + 1)}>
                            Try again
                        </Button>
                    </div>
                ) : logs.length === 0 ? (
                    <p className="text-center py-12 text-gray-600 dark:text-gray-400">
                        No entries match these filters.
                    </p>
                ) : (
                    <>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                <thead className="bg-gray-50 dark:bg-gray-700">
                                    <tr>
                                        {['Time', 'Person', 'Action', 'Details', 'IP address'].map((heading) => (
                                            <th
                                                key={heading}
                                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider"
                                            >
                                                {heading}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 dark:divide-gray-700 text-sm text-gray-600 dark:text-gray-400">
                                    {logs.map((log) => (
                                        <tr key={log._id}>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                {new Date(log.createdAt).toLocaleString()}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="font-medium text-gray-900 dark:text-white">
                                                    {log.userId?.name ?? 'Unknown'}
                                                </div>
                                                <div>{log.userId?.email}</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <Badge variant={badgeFor(log.action)}>
                                                    {AUDIT_ACTIONS[log.action] ?? log.action}
                                                </Badge>
                                            </td>
                                            <td className="px-6 py-4">{describe(log)}</td>
                                            <td className="px-6 py-4 whitespace-nowrap">{log.ipAddress}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        {pagination && pagination.totalPages > 1 && (
                            <Pagination
                                currentPage={pagination.page}
                                totalPages={pagination.totalPages}
                                hasNext={pagination.hasNext}
                                hasPrev={pagination.hasPrev}
                                onPageChange={setPage}
                            />
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default memo(AuditLogs);
