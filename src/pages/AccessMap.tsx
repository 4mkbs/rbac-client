import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAccess } from '../access/AccessContext';
import AppModal from '../access/AppModal';
import GrantModal from '../access/GrantModal';
import ImportModal from '../access/ImportModal';
import PersonModal from '../access/PersonModal';
import { Button, Input, Spinner } from '../components/ui';
import { grantNote, GrantState, grantState, hasLeft, LEVEL_LABELS, personNote, plural } from '../lib/access';
import { useAppSelector } from '../store/hooks';
import { AccessLevel, Grant, ManagedApp, Person, UserRole } from '../types';

const LEVEL_STYLES: Record<AccessLevel, string> = {
    READ: 'bg-primary-50 text-primary-800',
    WRITE: 'bg-primary-200 text-primary-800',
    ADMIN: 'bg-primary-600 text-white',
};

const STATE_STYLES: Record<Exclude<GrantState, 'open'>, string> = {
    temporary: 'bg-ending text-ending-text',
    ended: 'bg-close text-close-text',
    left: 'bg-close text-close-text',
};

const FILTERS = {
    all: { label: 'Everything', matches: () => true },
    admin: { label: 'Admins', matches: (_: GrantState, grant: Grant) => grant.level === 'ADMIN' },
    temporary: { label: 'Temporary', matches: (_: GrantState, grant: Grant) => grant.endsOn !== null },
    close: { label: 'Should be closed', matches: (state: GrantState) => state === 'left' || state === 'ended' },
};

type Dialog =
    | { kind: 'grant'; person: Person; app: ManagedApp }
    | { kind: 'person'; person?: Person }
    | { kind: 'app'; app?: ManagedApp }
    | { kind: 'import' };

const AccessMap: React.FC = () => {
    const { map, error, reload } = useAccess();
    const user = useAppSelector((state) => state.auth.user)!;
    const canEdit = user.role !== UserRole.MEMBER;
    const [filter, setFilter] = useState<keyof typeof FILTERS>('all');
    const [search, setSearch] = useState('');
    const [dialog, setDialog] = useState<Dialog | null>(null);

    if (!map) {
        return error ? (
            <div className="py-16 text-center space-y-4">
                <p role="alert">{error}</p>
                <Button variant="secondary" onClick={reload}>
                    Try again
                </Button>
            </div>
        ) : (
            <div className="flex justify-center py-16">
                <Spinner size="lg" />
            </div>
        );
    }

    const { people, apps, grants } = map;
    const grantFor = new Map(grants.map((grant) => [`${grant.personId}.${grant.appId}`, grant]));
    const text = search.trim().toLowerCase();
    const shown = people.filter((person) =>
        [person.name, person.email, person.jobTitle].some((value) => value?.toLowerCase().includes(text))
    );
    const leftOpen = people.filter(
        (person) => hasLeft(person) && grants.some((grant) => grant.personId === person.id)
    );
    const close = () => setDialog(null);

    const renderCell = (person: Person, app: ManagedApp) => {
        const grant = grantFor.get(`${person.id}.${app.id}`);
        const label = `${person.name}, ${app.name}: ${grant ? LEVEL_LABELS[grant.level] : 'None'}`;
        if (!grant) {
            return canEdit ? (
                <button
                    type="button"
                    aria-label={`${label}. Record access`}
                    onClick={() => setDialog({ kind: 'grant', person, app })}
                    className="block w-full min-h-[48px] px-2.5 rounded-md text-left text-soft hover:bg-panel"
                >
                    None
                </button>
            ) : (
                <span className="block px-2.5 text-soft">None</span>
            );
        }
        const state = grantState(person, grant);
        const note = grantNote(person, grant);
        const style = state === 'open' ? LEVEL_STYLES[grant.level] : STATE_STYLES[state];
        const faded = FILTERS[filter].matches(state, grant) ? '' : 'opacity-20';
        const content = (
            <>
                <span className="block font-semibold">{LEVEL_LABELS[grant.level]}</span>
                {note && <span className="block text-sm">{note}</span>}
            </>
        );
        const className = `block w-full min-h-[48px] px-2.5 py-1 rounded-md text-left leading-tight ${style} ${faded}`;
        return canEdit ? (
            <button
                type="button"
                aria-label={note ? `${label}, ${note}` : label}
                onClick={() => setDialog({ kind: 'grant', person, app })}
                className={`${className} hover:brightness-95`}
            >
                {content}
            </button>
        ) : (
            <span className={className}>{content}</span>
        );
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="text-4xl font-semibold tracking-tight">
                        {canEdit ? 'Who can reach what' : 'Your access'}
                    </h1>
                    <p className="mt-2 text-soft">
                        {canEdit
                            ? `${plural(people.length, 'person', 'people')}, ${plural(apps.length, 'app')}, ${plural(grants.length, 'open account')}.`
                            : `What ${user.organization?.name} has recorded for ${user.email}.`}
                    </p>
                </div>
                {canEdit && (
                    <div className="flex flex-wrap gap-2">
                        <Button variant="secondary" onClick={() => setDialog({ kind: 'import' })}>
                            Import CSV
                        </Button>
                        <Button variant="secondary" onClick={() => setDialog({ kind: 'app' })}>
                            Add app
                        </Button>
                        <Button onClick={() => setDialog({ kind: 'person' })}>Add person</Button>
                    </div>
                )}
            </div>

            {error && (
                <p role="alert" className="rounded-xl bg-close-soft px-5 py-3 text-close-text">
                    {`${error} This page may be out of date.`}
                </p>
            )}

            {canEdit && leftOpen.length > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-close bg-close-soft px-5 py-3.5 text-close-text">
                    <p className="text-lg font-semibold">
                        {leftOpen.length === 1
                            ? `${leftOpen[0].name} has left and still has open access.`
                            : `${leftOpen.length} people have left and still have open access.`}
                    </p>
                    <Link to="/close" className="rounded-md bg-close-solid px-4 py-2.5 font-semibold text-white">
                        Close access
                    </Link>
                </div>
            )}

            {people.length === 0 || apps.length === 0 ? (
                <div className="rounded-xl bg-panel px-6 py-14 text-center">
                    {canEdit ? (
                        <>
                            <h2 className="text-xl font-semibold">
                                {people.length === 0 ? 'Add the people in your team' : 'Now add the apps they use'}
                            </h2>
                            <p className="mx-auto mt-2 max-w-lg text-soft">
                                If you already have a spreadsheet of who has access to what, import it as CSV.
                                Otherwise add people and apps here, then select a cell to record access.
                            </p>
                        </>
                    ) : (
                        <p>No access is recorded for you yet.</p>
                    )}
                </div>
            ) : (
                <>
                    {canEdit && (
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="w-full sm:w-72">
                                <Input
                                    aria-label="Find a person"
                                    placeholder="Find a person"
                                    type="search"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                            </div>
                            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Highlight">
                                {Object.entries(FILTERS).map(([key, { label }]) => (
                                    <button
                                        key={key}
                                        type="button"
                                        aria-pressed={filter === key}
                                        onClick={() => setFilter(key as keyof typeof FILTERS)}
                                        className={`min-h-[40px] rounded-full border px-4 font-semibold ${filter === key
                                            ? 'border-primary-300 bg-primary-100 text-primary-700'
                                            : 'border-gray-300 hover:bg-panel'
                                            }`}
                                    >
                                        {label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                    <div className="overflow-x-auto">
                        <table className="w-full border-separate border-spacing-0 text-left">
                            <thead>
                                <tr>
                                    <th
                                        scope="col"
                                        className="sticky left-0 z-10 min-w-[150px] border-b border-line bg-white py-2 pr-3 font-semibold sm:min-w-[210px]"
                                    >
                                        Person
                                    </th>
                                    {apps.map((app) => (
                                        <th
                                            key={app.id}
                                            scope="col"
                                            className="min-w-[116px] border-b border-line px-1 py-2 font-semibold"
                                        >
                                            {canEdit ? (
                                                <button
                                                    type="button"
                                                    onClick={() => setDialog({ kind: 'app', app })}
                                                    className="max-w-[160px] truncate rounded px-1.5 py-1 hover:bg-panel"
                                                >
                                                    {app.name}
                                                </button>
                                            ) : (
                                                app.name
                                            )}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {shown.map((person) => (
                                    <tr key={person.id}>
                                        <th
                                            scope="row"
                                            className="sticky left-0 z-10 border-b border-line bg-white py-1.5 pr-3 font-normal"
                                        >
                                            {canEdit ? (
                                                <button
                                                    type="button"
                                                    onClick={() => setDialog({ kind: 'person', person })}
                                                    className="text-left font-semibold hover:underline"
                                                >
                                                    {person.name}
                                                </button>
                                            ) : (
                                                <span className="font-semibold">{person.name}</span>
                                            )}
                                            <span
                                                className={`block text-sm ${hasLeft(person) ? 'text-close-solid' : person.lastDay ? 'text-ending-text' : 'text-soft'}`}
                                            >
                                                {personNote(person)}
                                            </span>
                                        </th>
                                        {apps.map((app) => (
                                            <td key={app.id} className="border-b border-line p-1">
                                                {renderCell(person, app)}
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {shown.length === 0 && <p className="py-10 text-center text-soft">Nobody matches this search.</p>}
                    </div>
                </>
            )}

            {dialog?.kind === 'grant' && (
                <GrantModal
                    person={dialog.person}
                    app={dialog.app}
                    grant={grantFor.get(`${dialog.person.id}.${dialog.app.id}`)}
                    onClose={close}
                />
            )}
            {dialog?.kind === 'person' && <PersonModal person={dialog.person} onClose={close} />}
            {dialog?.kind === 'app' && <AppModal app={dialog.app} onClose={close} />}
            {dialog?.kind === 'import' && <ImportModal onClose={close} />}
        </div>
    );
};

export default AccessMap;
