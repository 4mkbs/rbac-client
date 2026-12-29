import { useState } from 'react';
import toast from 'react-hot-toast';
import { errorMessage } from '../lib/errorMessage';
import { useAccess } from './AccessContext';

/** Run a change, then show its result and the new map. */
export const useSave = (onDone?: () => void) => {
    const { reload } = useAccess();
    const [isSaving, setIsSaving] = useState(false);

    const save = async (work: () => Promise<unknown>, message: string): Promise<void> => {
        setIsSaving(true);
        try {
            await work();
            toast.success(message);
            onDone?.();
        } catch (error) {
            toast.error(errorMessage(error));
        } finally {
            setIsSaving(false);
            // Also after a failure: the map may be out of date
            await reload();
        }
    };

    return { isSaving, save };
};
