import { initializeApp } from 'firebase/app';
import { getDatabase, type Database } from 'firebase/database';

const firebaseConfig = {
  apiKey: 'AIzaSyAdp1_EzqTzHj4ih1N6UEH6g4OtWm-vPtg',
  authDomain: 'kamekuraexcelescaperoom.firebaseapp.com',
  databaseURL: 'https://kamekuraexcelescaperoom-default-rtdb.europe-west1.firebasedatabase.app',
  projectId: 'kamekuraexcelescaperoom',
  storageBucket: 'kamekuraexcelescaperoom.firebasestorage.app',
  messagingSenderId: '345671243711',
  appId: '1:345671243711:web:dea01ce422c2edeb48f30a',
  measurementId: 'G-7CMGFW96Z8',
};

let database: Database | null = null;
try {
  const app = initializeApp(firebaseConfig);
  database = getDatabase(app);
} catch (e) {
  console.warn('Firebase başlatılamadı, localStorage yedeği kullanılacak.', e);
}

export const db = database;
