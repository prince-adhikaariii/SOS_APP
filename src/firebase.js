import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// firebase lai app sita configured
const firebaseConfig = {
  apiKey: "AIzaSyBIQXGDf60bhELSCfylYOq_J6dETEG23sU",
  authDomain: "himalguard.firebaseapp.com",
  projectId: "himalguard",
  storageBucket: "himalguard.firebasestorage.app",
  messagingSenderId: "917410519151",
  appId: "1:917410519151:web:91dccc46cecf3aa786d59a",
  measurementId: "G-Q99PQPPE3N"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
