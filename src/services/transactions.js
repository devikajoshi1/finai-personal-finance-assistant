import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    onSnapshot,
    orderBy,
    query,
    serverTimestamp,
    updateDoc,
    writeBatch
} from 'firebase/firestore';
import { db } from './firebase';

function transactionsRef(uid) {
  return collection(db, 'users', uid, 'transactions');
}

export function addTransaction(uid, data) {
  return addDoc(transactionsRef(uid), {
    ...data,
    createdAt: serverTimestamp(),
  });
}

export function updateTransaction(uid, id, data) {
  return updateDoc(doc(db, 'users', uid, 'transactions', id), data);
}

export function deleteTransaction(uid, id) {
  return deleteDoc(doc(db, 'users', uid, 'transactions', id));
}

export function listenToTransactions(uid, onData, onError) {
  const q = query(transactionsRef(uid), orderBy('date', 'desc'));

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      onData(items);
    },
    onError,
  );
}

export function addManyTransactions(uid, list) {
  const batch = writeBatch(db);
  for (const data of list) {
    const ref = doc(transactionsRef(uid));
    batch.set(ref, {
      ...data,
      createdAt: serverTimestamp(),
    });
  }
  return batch.commit();
}