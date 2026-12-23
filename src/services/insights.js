import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from './firebase';

function insightRef(uid, month) {
  return doc(db, 'users', uid, 'insights', month);
}

export async function getSavedInsight(uid, month) {
  const snap = await getDoc(insightRef(uid, month));
  return snap.exists() ? snap.data() : null;
}

export function saveInsight(uid, month, data) {
  return setDoc(insightRef(uid, month), {
    ...data,
    createdAt: serverTimestamp(),
  });
}