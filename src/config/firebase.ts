import { initializeApp } from 'firebase/app';
import { getDatabase } from 'firebase/database';

const firebaseConfig = {
  apiKey: "AIzaSyBrYjL9vOrc2_m3f47GKc9WwRVgdai3K9s",
  authDomain: "quizbattle-c0dce.firebaseapp.com",
  projectId: "quizbattle-c0dce",
  storageBucket: "quizbattle-c0dce.firebasestorage.app",
  messagingSenderId: "1077013963687",
  appId: "1:1077013963687:web:656452917115d02a194c82",
  databaseURL: "https://quizbattle-c0dce-default-rtdb.asia-southeast1.firebasedatabase.app",
};

const app = initializeApp(firebaseConfig);
export const db = getDatabase(app);