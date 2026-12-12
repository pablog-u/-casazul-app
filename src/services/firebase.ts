
import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBBNyjWqnPzD1Q2w9pPFQTt_C8O1BPqj04",
  authDomain: "inventario-casazul.firebaseapp.com",
  projectId: "inventario-casazul",
  storageBucket: "inventario-casazul.firebasestorage.app",
  messagingSenderId: "427515550086",
  appId: "1:427515550086:web:2badb372ec710f2514f407",
  measurementId: "G-M7T27EQVMJ"
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);
