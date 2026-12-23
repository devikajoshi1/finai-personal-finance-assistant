import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    increment,
    onSnapshot,
    orderBy,
    query,
    serverTimestamp,
    updateDoc,
} from 'firebase/firestore';
import { db } from './firebase';

function goalsRef(uid) {
    return collection(db, 'users', uid, 'goals');
}

function goalDoc(uid, id) {
    return doc(db, 'users', uid, 'goals', id);
}

export function addGoal(uid, data) {
    return addDoc(goalsRef(uid), {
        ...data,
        createdAt: serverTimestamp(),
    });
}

export function updateGoal(uid, id, data) {
    return updateDoc(goalDoc(uid, id), data);
}

// increment() adds on the server, so two quick clicks never lose money.
export function addMoneyToGoal(uid, id, amount) {
    return updateDoc(goalDoc(uid, id), { saved: increment(amount) });
}

export function deleteGoal(uid, id) {
    return deleteDoc(goalDoc(uid, id));
}

export function listenToGoals(uid, onData, onError) {
    const q = query(goalsRef(uid), orderBy('createdAt', 'asc'));
    return onSnapshot(
        q,
        (snapshot) => onData(snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))),
        onError,
    );
}
