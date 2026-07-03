import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";
import { getAuth } from "firebase/auth";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyA2qFTk9eAgzlCaGb0aDNwVP7h74nOULe4",
  authDomain: "lumen-6137b.firebaseapp.com",
  databaseURL: "https://lumen-6137b-default-rtdb.asia-southeast1.firebasedatabase.app/",
  projectId: "lumen-6137b",
  storageBucket: "lumen-6137b.firebasestorage.app",
  messagingSenderId: "315341413748",
  appId: "1:315341413748:web:84209dffcee61d2efd2021"
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);
export const database = getDatabase(app);
export const auth = getAuth(app);


