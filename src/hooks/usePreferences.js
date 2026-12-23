import { useEffect, useState } from 'react';
import { useAuth } from './useAuth';
import { DEFAULT_PREFERENCES, listenToPreferences } from '../services/preferences';

export function usePreferences() {
    const { user } = useAuth();
    const [preferences, setPreferences] = useState(DEFAULT_PREFERENCES);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = listenToPreferences(
            user.uid,
            (data) => {
                setPreferences(data);
                setLoading(false);
            },
            // If it fails we keep the defaults, the app still works.
            () => setLoading(false),
        );
        return unsubscribe;
    }, [user.uid]);

    return { preferences, loading };
}
