// Initialize Firebase (backend-safe)
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBGVFLUGJFUpwKSyGNMhPIrq_WmiZO7IoA",
  authDomain: "egy-sporting-club.firebaseapp.com",
  projectId: "egy-sporting-club",
  storageBucket: "egy-sporting-club.firebasestorage.app",
  messagingSenderId: "485023745157",
  appId: "1:485023745157:web:ac5d0ab2b87219deeb95ec",
  measurementId: "G-4FWTPJDWCV"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export { app, db };
