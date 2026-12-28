import React, { memo, useCallback, useEffect, useState } from 'react';
import { ComputerDesktopIcon, DevicePhoneMobileIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import { authService } from '../services';
import { Session } from '../types';
import { Badge, Button, Spinner } from '../components/ui';

const firstMatch = (text: string, names: [RegExp, string][]): string | undefined =>
    names.find(([pattern]) => pattern.test(text))?.[1];

// Order matters: Edge and Opera also say "Chrome", and Chrome also says "Safari"
const describeDevice = (userAgent = ''): string => {
    const browser = firstMatch(userAgent, [
        [/Edg/, 'Edge'],
        [/OPR/, 'Opera'],
        [/Firefox|FxiOS/, 'Firefox'],
        [/Chrome|CriOS/, 'Chrome'],
        [/Safari/, 'Safari'],
    ]);
    const system = firstMatch(userAgent, [
        [/Android/, 'Android'],
        [/iPhone|iPad/, 'iOS'],
        [/Windows/, 'Windows'],
        [/Mac OS/, 'macOS'],
        [/Linux/, 'Linux'],
    ]);
    return [browser, system].filter(Boolean).join(' on ') || 'Unknown device';
};

const Sessions: React.FC = () => {
    const [sessions, setSessions] = useState<Session[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [hasError, setHasError] = useState(false);
    // The id of the session being ended, or 'others'
    const [ending, setEnding] = useState<string | null>(null);

    const fetchSessions = useCallback(async () => {
        try {
            const response = await authService.getSessions();
            setSessions(response.data || []);
            setHasError(false);
        } catch {
            setHasError(true);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchSessions();
    }, [fetchSessions]);

    const end = async (target: string, request: () => Promise<unknown>, message: string) => {
        setEnding(target);
        try {
            await request();
            toast.success(message);
        } catch {
            toast.error('Could not end the session');
        }
        await fetchSessions();
        setEnding(null);
    };

    const hasOthers = sessions.some((session) => !session.isCurrent);

    return (
        <div className="space-y-6 max-w-3xl">
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Sessions</h1>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                        Devices signed in to your account. End any session you do not recognise.
                    </p>
                </div>
                {hasOthers && (
                    <Button
                        variant="danger"
                        disabled={ending !== null}
                        isLoading={ending === 'others'}
                        onClick={() =>
                            end('others', authService.endOtherSessions, 'Other sessions ended')
                        }
                    >
                        Sign out other devices
                    </Button>
                )}
            </div>

            <div className="bg-white dark:bg-gray-800 shadow rounded-lg">
                {isLoading ? (
                    <div className="flex items-center justify-center h-40">
                        <Spinner size="lg" />
                    </div>
                ) : hasError ? (
                    <div className="text-center py-12 space-y-4">
                        <p className="text-gray-600 dark:text-gray-400">Could not load sessions.</p>
                        <Button variant="secondary" onClick={fetchSessions}>
                            Try again
                        </Button>
                    </div>
                ) : (
                    <ul className="divide-y divide-gray-200 dark:divide-gray-700">
                        {sessions.map((session) => {
                            const device = describeDevice(session.userAgent);
                            const Icon = /Android|iOS/.test(device)
                                ? DevicePhoneMobileIcon
                                : ComputerDesktopIcon;
                            return (
                                <li key={session.id} className="flex items-center gap-4 p-4">
                                    <Icon className="h-8 w-8 flex-shrink-0 text-gray-400" />
                                    <div className="min-w-0 flex-1">
                                        <p className="flex flex-wrap items-center gap-2 text-sm font-medium text-gray-900 dark:text-white">
                                            {device}
                                            {session.isCurrent && (
                                                <Badge variant="success">This device</Badge>
                                            )}
                                        </p>
                                        <p className="text-sm text-gray-600 dark:text-gray-400">
                                            Signed in {new Date(session.signedInAt).toLocaleString()}
                                            {session.ipAddress && ` from ${session.ipAddress}`}
                                        </p>
                                    </div>
                                    {!session.isCurrent && (
                                        <Button
                                            variant="secondary"
                                            size="sm"
                                            aria-label={`End session on ${device}`}
                                            disabled={ending !== null}
                                            isLoading={ending === session.id}
                                            onClick={() =>
                                                end(
                                                    session.id,
                                                    () => authService.endSession(session.id),
                                                    'Session ended'
                                                )
                                            }
                                        >
                                            End
                                        </Button>
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                )}
            </div>
        </div>
    );
};

export default memo(Sessions);
