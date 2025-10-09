// src/firebase.js
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage"; // 👈 مهم عشان الصور

// 👇 بيانات مشروعك مع التصحيح
const firebaseConfig = {
  apiKey: "AIzaSyCBA9ufQmOvfUkk2WaB-77ahtQExeitznM",
  authDomain: "first-project-919ce.firebaseapp.com",
  projectId: "first-project-919ce",
  storageBucket: "first-project-919ce.appspot.com", // ✅ تصحيح هنا
  messagingSenderId: "332976141667",
  appId: "1:332976141667:web:ba3c6b6f7948c213020f56",
  measurementId: "G-TXMTHYQZRL"
};

// تهيئة التطبيق
const app = initializeApp(firebaseConfig);

// قواعد البيانات
export const db = getFirestore(app);

// التخزين للصور
export const storage = getStorage(app);
