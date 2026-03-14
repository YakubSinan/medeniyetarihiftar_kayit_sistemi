// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCKeBNdHF0xZ5yqtmoShUIbE3KhhupBqL4",
  authDomain: "qrcode-304ef.firebaseapp.com",
  projectId: "qrcode-304ef",
  storageBucket: "qrcode-304ef.firebasestorage.app",
  messagingSenderId: "328846376822",
  appId: "1:328846376822:web:dbd43194d38b74c285c457",
  measurementId: "G-HFYNS6YR32"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);