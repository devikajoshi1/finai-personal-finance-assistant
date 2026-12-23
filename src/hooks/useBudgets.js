import { useEffect, useState } from 'react';
import { useAuth } from './useAuth';
import { listenToBudgets } from '../services/budgets';

export function useBudgets() {
    const { user } = useAuth();
    const [budgets, setBudgets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const unsubscribe = listenToBudgets(
            user.uid,
            (data) => {
                setBudgets(data);
                setLoading(false);
            },
            () => {
                setError('Could not load your budgets.');
                setLoading(false);
            },
        );
        return unsubscribe;
    }, [user.uid]);

    return { budgets, loading, error };
}
