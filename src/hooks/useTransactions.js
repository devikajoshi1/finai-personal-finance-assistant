import { useState } from "react";
import { useAuth } from "./useAuth";
import { listenToTransactions } from "../services/transactions";
import { useEffect } from "react";

export function useTransactions(){
    const {user} = useAuth();
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const unsubscribe = listenToTransactions(
            user.uid,
            (data)=>{
                setTransactions(data);
                setLoading(false);
            },
            ()=>{
                setError('Could not load your transactions.');
                setLoading(false);
            }
        );
        return unsubscribe;
    }, [user.uid]);

    return{ transactions, loading, error };
}