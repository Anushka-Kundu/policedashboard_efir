// src/firebase.ts
import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBbuBMY3Vcfg6LypKPKuIAvvTcyrBv7-JM",
  authDomain: "policedashboard-91f4e.firebaseapp.com",
  projectId: "policedashboard-91f4e",
  storageBucket: "policedashboard-91f4e.appspot.com",
  messagingSenderId: "1017168082310",
  appId: "1:1017168082310:web:72646a2f8f823e3aa66807",
};

// ✅ Initialize Firebase only once
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// ✅ Named exports
export const db = getFirestore(app);
export const auth = getAuth(app);
export default app;
