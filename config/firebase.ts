import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyCl1adE-R3xrOdzApNSOtz8fk7n4YL7hzE",
  authDomain: "book-my-salon-24bb8.firebaseapp.com",
  projectId: "book-my-salon-24bb8",
  storageBucket: "book-my-salon-24bb8.firebasestorage.app",
  messagingSenderId: "948087815647",
  appId: "1:948087815647:web:5ce9b34c050730fa33986a",
  measurementId: "G-9F0054DL53"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

