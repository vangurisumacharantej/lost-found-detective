
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyAlHDEU6Bc3c6h1OpWx6iJmyiw2xD9KNz0',
  authDomain: 'lost-and-found-detective-8408b.firebaseapp.com',
  projectId: 'lost-and-found-detective-8408b',
  storageBucket: 'lost-and-found-detective-8408b.firebasestorage.app',
  messagingSenderId: '741535537211',
  appId: '1:741535537211:web:0bee70fc8ce4ce64e1241e',
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;
