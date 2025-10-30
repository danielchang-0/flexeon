import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { initializeFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDRqjMZMNEghA4kjapni6hapfkK0z83KLc",
  authDomain: "physical-therapy-app-b35b1.firebaseapp.com",
  projectId: "physical-therapy-app-b35b1",
  storageBucket: "physical-therapy-app-b35b1.firebasestorage.app",
  messagingSenderId: "433199274141",
  appId: "1:433199274141:web:9d2361cd2c465f1af71c74",
  measurementId: "G-7W8XEYBX65"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = initializeFirestore(app, {
  experimentalAutoDetectLongPolling: true,
  useFetchStreams: false,
});
