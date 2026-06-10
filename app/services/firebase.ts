import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAj357a8e9KWD9xwjkgdu_F3Cv73SVuVk0",
  authDomain: "firstaidassistance-86f0d.firebaseapp.com",
  projectId: "firstaidassistance-86f0d",
  storageBucket: "firstaidassistance-86f0d.firebasestorage.app",
  messagingSenderId: "214231721294",
  appId: "1:214231721294:web:3b05613732ce576c0eaa1f",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);