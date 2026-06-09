import React, { createContext, useContext, useEffect, useState } from "react";
import {
  signInWithEmailAndPassword, createUserWithEmailAndPassword,
  signOut, onAuthStateChanged
} from "firebase/auth";
import { auth } from "../firebase/config";
import { upsertWorker, getWorker } from "../firebase/firestore";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [worker, setWorker] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        const w = await getWorker(u.uid);
        setWorker(w);
      } else {
        setWorker(null);
      }
      setLoading(false);
    });
    return unsub;
  }, []);

  const login = (email, password) => signInWithEmailAndPassword(auth, email, password);

  const register = async (email, password, workerData) => {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await upsertWorker(cred.user.uid, { email, ...workerData });
    const w = await getWorker(cred.user.uid);
    setWorker(w);
    return cred;
  };

  const logout = () => signOut(auth);

  return (
    <AuthContext.Provider value={{ user, worker, loading, login, register, logout }}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
