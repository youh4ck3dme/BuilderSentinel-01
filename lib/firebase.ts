import { initializeApp, getApps, getApp } from "firebase/app";
import { initializeFirestore, persistentLocalCache } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getMessaging, isSupported } from "firebase/messaging";
import { publicEnv } from "./env";

const firebaseConfig = publicEnv.firebase;

// Initialize Firebase
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const db = initializeFirestore(app, {
    localCache: persistentLocalCache()
});
const auth = getAuth(app);

// FCM Messaging (only available in browser with notification support)
const messaging = typeof window !== 'undefined'
    ? isSupported().then(ok => ok ? getMessaging(app) : null)
    : Promise.resolve(null);

export { app, db, auth, messaging };

