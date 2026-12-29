import React, { useState } from 'react';
import { Button, Input, Modal, Select } from '../components/ui';
import { LEVEL_LABELS, today } from '../lib/access';
import { accessService } from '../services';
import { AccessLevel, Grant, ManagedApp, Person } from '../types';
import { useSave } from './useSave';

interface GrantModalProps {
    person: Person;
    app: ManagedApp;
    grant?: Grant;
    onClose: () => void;
}

const levelOptions = Object.entries(LEVEL_LABELS).map(([value, label]) => ({ value, label }));

const GrantModal: React.FC<GrantModalProps> = ({ person, app, grant, onClose }) => {
    const [level, setLevel] = useState<AccessLevel>(grant?.level ?? 'READ');
    const [endsOn, setEndsOn] = useState(grant?.endsOn ?? '');
    const { isSaving, save } = useSave(onClose);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        save(
            () =>
                accessService.setGrant({
                    personId: person.id,
                    appId: app.id,
                    level,
                    endsOn: endsOn || null,
                }),
            'Access recorded'
        );
    };

    return (
        <Modal isOpen onClose={onClose} title={`${person.name} on ${app.name}`}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <p className="text-soft">
                    {`This records what is true in ${app.name}. It does not change ${app.name} itself.`}
                </p>
                <Select
                    label="Level"
                    options={levelOptions}
                    value={level}
                    onChange={(value) => setLevel(value as AccessLevel)}
                />
                <Input
                    label="Last day (empty if it has no end)"
                    type="date"
                    // An old date stays valid while it is not changed
                    min={grant?.endsOn && grant.endsOn < today() ? undefined : today()}
                    value={endsOn}
                    onChange={(e) => setEndsOn(e.target.value)}
                />
                <Button type="submit" isLoading={isSaving} className="w-full">
                    Save
                </Button>
            </form>
            {grant && (
                <div className="mt-6 border-t border-line pt-4 space-y-3">
                    <p className="text-soft">{`Remove ${person.name} in ${app.name} first, then confirm it here.`}</p>
                    <Button
                        variant="danger"
                        disabled={isSaving}
                        className="w-full"
                        onClick={() =>
                            save(
                                () => accessService.removeGrant(grant.id),
                                `${person.name} no longer has ${app.name}`
                            )
                        }
                    >
                        I have removed it
                    </Button>
                </div>
            )}
        </Modal>
    );
};

export default GrantModal;
