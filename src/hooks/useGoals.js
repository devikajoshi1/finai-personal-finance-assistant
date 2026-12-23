import { useEffect, useState } from 'react';
import { useAuth } from './useAuth';
import { listenToGoals } from '../services/goals';

export function useGoals() {
    const { user } = useAuth();
    const [goals, setGoals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const unsubscribe = listenToGoals(
            user.uid,
            (data) => {
                setGoals(data);
                setLoading(false);
            },
            () => {
                setError('Could not load your goals.');
                setLoading(false);
            },
        );
        return unsubscribe;
    }, [user.uid]);

    return { goals, loading, error };
}
