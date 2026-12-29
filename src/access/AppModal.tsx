import React, { useState } from 'react';
import { Button, Input, Modal } from '../components/ui';
import { accessService } from '../services';
import { ManagedApp } from '../types';
import { useSave } from './useSave';

const AppModal: React.FC<{ app?: ManagedApp; onClose: () => void }> = ({ app, onClose }) => {
    const [name, setName] = useState(app?.name ?? '');
    const { isSaving, save } = useSave(onClose);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        save(() => accessService.saveApp(app?.id, name), app ? 'Saved' : `${name.trim()} added`);
    };

    return (
        <Modal isOpen onClose={onClose} title={app ? app.name : 'Add an app'}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                    label="Name"
                    required
                    maxLength={60}
                    placeholder="For example GitHub, AWS or Figma"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                />
                <Button type="submit" isLoading={isSaving} className="w-full">
                    {app ? 'Save' : 'Add app'}
                </Button>
            </form>
            {app && (
                <div className="mt-6 border-t border-line pt-4">
                    <Button
                        variant="danger"
                        disabled={isSaving}
                        className="w-full"
                        onClick={() => save(() => accessService.deleteApp(app.id), `${app.name} deleted`)}
                    >
                        Delete app
                    </Button>
                    <p className="mt-2 text-sm text-soft">Possible once nobody has access to it.</p>
                </div>
            )}
        </Modal>
    );
};

export default AppModal;
