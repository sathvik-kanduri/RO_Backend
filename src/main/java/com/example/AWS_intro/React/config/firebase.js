import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";
import { getAnalytics } from "firebase/analytics";

// REPLACE THIS WITH YOUR ACTUAL KEYS FROM FIREBASE CONSOLE
const firebaseConfig = {
  apiKey: "AIzaSyAL1AsA946bWn8wllxZMmWbg7ZhM_VHNB0",
  authDomain: "ro-dashboard-test.firebaseapp.com",
  databaseURL: "https://ro-dashboard-test-default-rtdb.firebaseio.com",
  projectId: "ro-dashboard-test",
  storageBucket: "ro-dashboard-test.firebasestorage.app",
  messagingSenderId: "717984589308",
  appId: "1:717984589308:web:2516fd1830e3ddc0927e79",
  measurementId: "G-BQMWETC3FK"
};

const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
// Export the Realtime Database instance
export const db = getDatabase(app);