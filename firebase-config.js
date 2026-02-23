import { initializeApp, getApps } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-firestore.js";
import { getStorage } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-storage.js";

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAXJLbWvwHUrqJV2IFlZUy7onkpU6l-Wdw",
  authDomain: "campuscart-70a76.firebaseapp.com",
  projectId: "campuscart-70a76",
  storageBucket: "campuscart-70a76.firebasestorage.app",
  messagingSenderId: "1023538359040",
  appId: "1:1023538359040:web:1086530f8caf9b84ba21e5",
  measurementId: "G-QTVECVV3L4"
};

// Initialize Firebase only once
const app = !getApps().length ? initializeApp(firebaseConfig) : getApps()[0];
console.log("Firebase initialized with project:", firebaseConfig.projectId);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);