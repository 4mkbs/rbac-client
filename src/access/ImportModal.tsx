import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { Button, Input, Modal } from '../components/ui';
import { plural } from '../lib/access';
import { errorMessage } from '../lib/errorMessage';
import { accessService } from '../services';
import { ImportResult } from '../types';
import { useSave } from './useSave';

const EXAMPLE = `Person,Email,Job title,App,Level,Ends on
Nadia Rahman,nadia@company.com,Lead,GitHub,Admin,
Rafi Ahmed,rafi@company.com,Contractor,AWS,Read,2027-01-31`;

const names = (list: string[]): string =>
    list.length === 0 ? '' : ` (${list.slice(0, 5).join(', ')}${list.length > 5 ? ' and more' : ''})`;

const ImportModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
    const [csv, setCsv] = useState('');
    const [preview, setPreview] = useState<ImportResult | null>(null);
    const { isSaving, save } = useSave(onClose);

    const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        setPreview(null);
        if (!file) return;
        try {
            const text = await file.text();
            setPreview(await accessService.importCsv(text, false));
            setCsv(text);
        } catch (error) {
            toast.error(errorMessage(error));
            // So that the same file can be chosen again after it is corrected
            e.target.value = '';
        }
    };

    const apply = async () => {
        const result = await accessService.importCsv(csv, true);
        if (!result.applied) {
            setPreview(result);
            throw new Error('Not applied');
        }
    };

    const changes = preview ? preview.given + preview.changed : 0;

    return (
        <Modal isOpen onClose={onClose} title="Import from a spreadsheet" size="xl">
            <div className="space-y-4">
                <p className="text-soft">
                    Save your sheet as CSV, one row for each person and app. Nothing is removed, and you see
                    the changes before they are saved.
                </p>
                <pre className="overflow-x-auto rounded-lg bg-panel p-3 text-sm">{EXAMPLE}</pre>
                <Input label="CSV file" type="file" accept=".csv,text/csv" onChange={handleFile} />

                {preview && preview.errors.length > 0 && (
                    <div role="alert" className="rounded-lg bg-close-soft p-4 text-close-text">
                        <p className="font-semibold">Correct these rows and choose the file again:</p>
                        <ul className="mt-2 max-h-48 overflow-y-auto">
                            {preview.errors.map(({ row, message }) => (
                                <li key={row}>{`Row ${row}: ${message}`}</li>
                            ))}
                        </ul>
                    </div>
                )}
                {preview && preview.errors.length === 0 && (
                    <ul className="rounded-lg bg-panel p-4">
                        <li>{`${plural(preview.newPeople.length, 'new person', 'new people')}${names(preview.newPeople)}`}</li>
                        <li>{`${plural(preview.newApps.length, 'new app')}${names(preview.newApps)}`}</li>
                        <li>{`${preview.given} new access, ${preview.changed} changed, ${preview.unchanged} already the same`}</li>
                    </ul>
                )}
                <Button
                    className="w-full"
                    isLoading={isSaving}
                    disabled={!preview || preview.errors.length > 0 || changes === 0}
                    onClick={() => save(apply, 'Import finished')}
                >
                    {preview && changes === 0 && preview.errors.length === 0 ? 'Nothing to import' : 'Import'}
                </Button>
            </div>
        </Modal>
    );
};

export default ImportModal;
