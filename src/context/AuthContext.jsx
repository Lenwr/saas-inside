// src/contexts/AuthContext.js
import React, { createContext, useContext, useEffect, useState } from "react";
import { auth, db } from "../firebase/config";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { getMessaging, getToken } from "firebase/messaging";

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        const docRef = doc(db, "users", user.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setUserData(docSnap.data());
          await saveDeviceToken(user.uid);
        }
      } else {
        setUserData(null);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  async function saveDeviceToken(userId) {
    try {
      const messaging = getMessaging();
      const token = await getToken(messaging, {
        vapidKey:
          "BMOzDHCm9FCMgXl3Zbm2_MW3D8R6KTwJUx17H1gshqlQwFeg6CwWmlo0BYxpWTf_RhxayCSaO0zSrXgFWxh2Evk",
      });
      if (token) {
        await setDoc(doc(db, "fcmTokens", userId), { token }, { merge: true });
      }
    } catch (err) {
      console.error("Erreur FCM", err);
    }
  }

  return (
    <AuthContext.Provider value={{ currentUser, userData, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
}
