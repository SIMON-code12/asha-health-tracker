import {
  collection, doc, addDoc, updateDoc, deleteDoc, setDoc,
  getDocs, getDoc, query, where, orderBy, serverTimestamp, Timestamp
} from "firebase/firestore";
import { db } from "./config";

// ─── FAMILIES ───────────────────────────────────────────────────────────────

export async function getFamilies(workerId) {
  const q = query(collection(db, "families"), where("workerId", "==", workerId), orderBy("houseName"));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function addFamily(data) {
  return addDoc(collection(db, "families"), { ...data, createdAt: serverTimestamp() });
}

export async function updateFamily(id, data) {
  return updateDoc(doc(db, "families", id), data);
}

export async function deleteFamily(id) {
  return deleteDoc(doc(db, "families", id));
}

// ─── MEMBERS ────────────────────────────────────────────────────────────────

export async function getMembers(familyId) {
  const q = query(collection(db, "members"), where("familyId", "==", familyId), orderBy("name"));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function addMember(data) {
  return addDoc(collection(db, "members"), { ...data, createdAt: serverTimestamp() });
}

export async function updateMember(id, data) {
  return updateDoc(doc(db, "members", id), data);
}

export async function deleteMember(id) {
  return deleteDoc(doc(db, "members", id));
}

// ─── VISITS ─────────────────────────────────────────────────────────────────

export async function getVisits(memberId) {
  const q = query(collection(db, "visits"), where("memberId", "==", memberId), orderBy("visitDate", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function getAllVisitsByWorker(workerId) {
  const q = query(collection(db, "visits"), where("workerId", "==", workerId), orderBy("visitDate", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function addVisit(data) {
  return addDoc(collection(db, "visits"), { ...data, visitDate: serverTimestamp(), createdAt: serverTimestamp() });
}

export async function updateVisit(id, data) {
  return updateDoc(doc(db, "visits", id), data);
}

// ─── WORKERS ────────────────────────────────────────────────────────────────

export async function getWorker(uid) {
  const ref = doc(db, "workers", uid);
  const snap = await getDoc(ref);
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

export async function createWorker(uid, data) {
  return updateDoc(doc(db, "workers", uid), data).catch(() =>
    addDoc(collection(db, "workers"), { uid, ...data, createdAt: serverTimestamp() })
  );
}

export async function upsertWorker(uid, data) {
  const ref = doc(db, "workers", uid);
  const snap = await getDoc(ref);
  if (snap.exists()) {
    return updateDoc(ref, data);
  } else {
    return setDoc(ref, { uid, ...data, createdAt: serverTimestamp() });
  }
}

// ─── DASHBOARD HELPERS ───────────────────────────────────────────────────────

export async function getAllFamiliesForDashboard(workerId) {
  const families = await getFamilies(workerId);
  return families;
}

export async function getRecentVisits(workerId, limitCount = 20) {
  const q = query(collection(db, "visits"), where("workerId", "==", workerId), orderBy("visitDate", "desc"));
  const snap = await getDocs(q);
  return snap.docs.slice(0, limitCount).map(d => ({ id: d.id, ...d.data() }));
}
