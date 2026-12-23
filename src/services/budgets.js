import {
    collection,
    deleteDoc,
    doc,
    onSnapshot,
    serverTimestamp,
    setDoc,
    writeBatch,
} from 'firebase/firestore';
import { db } from './firebase';

// One document per category: users/{uid}/budgets/Food
function budgetsRef(uid) {
    return collection(db, 'users', uid, 'budgets');
}

export function saveBudget(uid, category, limit) {
    return setDoc(doc(budgetsRef(uid), category), {
        category,
        limit,
        updatedAt: serverTimestamp(),
    });
}

export function saveManyBudgets(uid, list) {
    const batch = writeBatch(db);
    for (const b of list) {
        batch.set(doc(budgetsRef(uid), b.category), {
            category: b.category,
            limit: b.limit,
            updatedAt: serverTimestamp(),
        });
    }
    return batch.commit();
}

export function deleteBudget(uid, category) {
    return deleteDoc(doc(budgetsRef(uid), category));
}

export function listenToBudgets(uid, onData, onError) {
    return onSnapshot(
        budgetsRef(uid),
        (snapshot) => onData(snapshot.docs.map((d) => d.data())),
        onError,
    );
}
