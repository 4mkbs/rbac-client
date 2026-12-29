import React, { useState } from 'react';
import { Button, Input, Modal } from '../components/ui';
import { accessService } from '../services';
import { Person } from '../types';
import { useSave } from './useSave';

const PersonModal: React.FC<{ person?: Person; onClose: () => void }> = ({ person, onClose }) => {
    const [form, setForm] = useState({
        name: person?.name ?? '',
        email: person?.email ?? '',
        jobTitle: person?.jobTitle ?? '',
        lastDay: person?.lastDay ?? '',
    });
    const { isSaving, save } = useSave(onClose);
    const field = (name: keyof typeof form) => ({
        value: form[name],
        onChange: (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [name]: e.target.value }),
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        save(
            () =>
                accessService.savePerson(person?.id, {
                    ...form,
                    email: form.email.trim() || null,
                    lastDay: form.lastDay || null,
                }),
            person ? 'Saved' : `${form.name.trim()} added`
        );
    };

    return (
        <Modal isOpen onClose={onClose} title={person ? person.name : 'Add a person'}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <Input label="Name" required maxLength={100} {...field('name')} />
                <Input label="Email (optional)" type="email" {...field('email')} />
                <Input label="Job title (optional)" maxLength={100} {...field('jobTitle')} />
                <Input
                    label="Last working day"
                    type="date"
                    helperText="Fill this in when someone is leaving. Their access then appears in Accounts to close."
                    {...field('lastDay')}
                />
                <Button type="submit" isLoading={isSaving} className="w-full">
                    {person ? 'Save' : 'Add person'}
                </Button>
            </form>
            {person && (
                <div className="mt-6 border-t border-line pt-4">
                    <Button
                        variant="danger"
                        disabled={isSaving}
                        className="w-full"
                        onClick={() => save(() => accessService.deletePerson(person.id), `${person.name} deleted`)}
                    >
                        Delete person
                    </Button>
                    <p className="mt-2 text-sm text-soft">
                        Possible once none of their access is open. The history stays.
                    </p>
                </div>
            )}
        </Modal>
    );
};

export default PersonModal;
