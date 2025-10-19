import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyDCgT31e69lPglnpyerfpzXKUp5MldhM0Y",
  authDomain: "iems-plus.firebaseapp.com",
  projectId: "iems-plus",
  storageBucket: "iems-plus.firebasestorage.app", // <-- THIS IS THE CORRECTED LINE
  messagingSenderId: "815248699173",
  appId: "1:815248699173:web:ac3f7730af3b98e2b4acc",
  measurementId: "G-RDENYJM25V"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export the services you need
export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);
export default app;