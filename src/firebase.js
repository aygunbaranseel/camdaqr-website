import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBvUzZNb-FKUeQHDYnBcUEJd1T-Oa8Eprc",
  authDomain: "camda-qr.firebaseapp.com",
  projectId: "camda-qr",
  storageBucket: "camda-qr.firebasestorage.app",
  messagingSenderId: "351896923765",
  appId: "1:351896923765:web:7fbe525e96a288df66d23c",
  measurementId: "G-4M32C02WKZ"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);