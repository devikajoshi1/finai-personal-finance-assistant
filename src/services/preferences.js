import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { db } from './firebase';

export const DEFAULT_PREFERENCES = {
    monthlyIncome: 0,
    budgetWarnings: true,
};

// One document: users/{uid}/settings/preferences
function prefsRef(uid) {
    return doc(db, 'users', uid, 'settings', 'preferences');
}

export function savePreferences(uid, data) {
    return setDoc(prefsRef(uid), data, { merge: true });
}

export function listenToPreferences(uid, onData, onError) {
    return onSnapshot(
        prefsRef(uid),
        (snap) => onData({ ...DEFAULT_PREFERENCES, ...(snap.exists() ? snap.data() : {}) }),
        onError,
    );
}
