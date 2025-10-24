import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getMessaging, getToken, onMessage } from "firebase/messaging";
import { getStorage } from "firebase/storage";



const firebaseConfig = {
  apiKey: "AIzaSyAVsGA7Wq5TzC5aOYlhzjlM4qYk-ZQISAw",
  authDomain: "inside-d5e59.firebaseapp.com",
  projectId: "inside-d5e59",
  storageBucket: "inside-d5e59.firebasestorage.app",
  messagingSenderId: "32501856387",
  appId: "1:32501856387:web:a00994316fa5f219e503b6"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const messaging = getMessaging(app);
export const storage = getStorage(app);