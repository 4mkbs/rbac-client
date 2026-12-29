import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { accessService } from '../services';
import { AccessMap } from '../types';
import { errorMessage } from '../lib/errorMessage';

interface AccessState {
    map: AccessMap | null;
    error: string;
    reload: () => Promise<void>;
}

const AccessContext = createContext<AccessState | null>(null);

export const useAccess = (): AccessState => useContext(AccessContext)!;

/** One copy of the access map, shared by the pages and the menu counts. */
export const AccessProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [map, setMap] = useState<AccessMap | null>(null);
    const [error, setError] = useState('');
    const latest = useRef(0);

    const reload = useCallback(async () => {
        // A slow answer must not replace a newer one
        const request = ++latest.current;
        try {
            const next = await accessService.getMap();
            if (request !== latest.current) return;
            setMap(next);
            setError('');
        } catch (e) {
            if (request === latest.current) setError(errorMessage(e));
        }
    }, []);

    useEffect(() => {
        reload();
        // Someone else may have changed it while this tab was in the background
        const onVisible = () => document.visibilityState === 'visible' && reload();
        document.addEventListener('visibilitychange', onVisible);
        return () => document.removeEventListener('visibilitychange', onVisible);
    }, [reload]);

    return <AccessContext.Provider value={{ map, error, reload }}>{children}</AccessContext.Provider>;
};
