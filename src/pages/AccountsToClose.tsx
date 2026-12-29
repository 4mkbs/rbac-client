import React from 'react';
import { useAccess } from '../access/AccessContext';
import { useSave } from '../access/useSave';
import { Button, Spinner } from '../components/ui';
import { accountsToClose, LEVEL_LABELS } from '../lib/access';
import { accessService } from '../services';

const AccountsToClose: React.FC = () => {
    const { map, error } = useAccess();
    const { isSaving, save } = useSave();
    const groups = map ? accountsToClose(map) : [];

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-4xl font-semibold tracking-tight">Accounts to close</h1>
                <p className="mt-2 text-soft">
                    Remove each account in the app itself, then confirm it here. Your name and the time go into
                    the history.
                </p>
            </div>
            {error && (
                <p role="alert" className="rounded-xl bg-close-soft px-5 py-3 text-close-text">
                    {error}
                </p>
            )}
            {!map && !error && (
                <div className="flex justify-center py-16">
                    <Spinner size="lg" />
                </div>
            )}
            {map && groups.length === 0 && (
                <p className="rounded-xl bg-done px-6 py-10 text-center font-semibold text-done-text">
                    Every account that should be closed is closed.
                </p>
            )}
            <div className="grid items-start gap-5 lg:grid-cols-2">
                {groups.map((group) => (
                    <section key={group.key} className="overflow-hidden rounded-xl border border-line">
                        <div
                            className={`flex items-center justify-between gap-4 p-5 ${group.urgent ? 'bg-close text-close-text' : 'bg-ending text-ending-text'
                                }`}
                        >
                            <div>
                                <h2 className="text-xl font-semibold">{group.title}</h2>
                                <p>{group.note}</p>
                            </div>
                            <p className="whitespace-nowrap text-2xl font-semibold">{`${group.items.length} open`}</p>
                        </div>
                        <ul className="divide-y divide-line">
                            {group.items.map(({ person, grant, appName }) => (
                                <li
                                    key={grant.id}
                                    className="flex flex-wrap items-center justify-between gap-3 px-5 py-3"
                                >
                                    <span>
                                        {group.key === 'ended' && `${person.name}, `}
                                        <strong className="font-semibold">{appName}</strong>
                                        {`, ${LEVEL_LABELS[grant.level]}`}
                                    </span>
                                    <Button
                                        variant="secondary"
                                        disabled={isSaving}
                                        aria-label={`I have removed ${person.name} from ${appName}`}
                                        onClick={() =>
                                            save(
                                                () => accessService.removeGrant(grant.id),
                                                `${person.name} no longer has ${appName}`
                                            )
                                        }
                                    >
                                        I have removed it
                                    </Button>
                                </li>
                            ))}
                        </ul>
                    </section>
                ))}
            </div>
        </div>
    );
};

export default AccountsToClose;
