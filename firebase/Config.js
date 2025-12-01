// Import core Firebase modules
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBuPCpomhwgFhyq7BjUC2pZQLpZLkEPGWc",
  authDomain: "xirfadzone-app.firebaseapp.com",
  projectId: "xirfadzone-app",
  storageBucket: "xirfadzone-app.firebasestorage.app",
  messagingSenderId: "347404177895",
  appId: "1:347404177895:web:c4bc63d86b02dde233ed42",
  measurementId: "G-EWF98F9ECF"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize services
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

// Export for use in screens
export { auth, db, storage };
