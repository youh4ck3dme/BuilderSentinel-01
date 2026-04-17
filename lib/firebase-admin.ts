import { getApps, initializeApp, cert, App } from "firebase-admin/app";
import { getFirestore, Firestore } from "firebase-admin/firestore";
import { getAuth, Auth } from "firebase-admin/auth";

function normalizeStr(raw: string | undefined): string | undefined {
    if (!raw) return undefined;
    return raw.replace(/\uFEFF/g, "").replace(/\r?\n/g, "").trim();
}

function normalizeKey(raw: string | undefined): string | undefined {
    if (!raw) return undefined;
    return raw
        .replace(/\uFEFF/g, "")      // Remove BOM
        .replace(/\\r\\n/g, "\n")    // Windows-escaped newlines
        .replace(/\\n/g, "\n")       // Unix-escaped newlines
        .replace(/\"/g, "")          // Strip surrounding/embedded quotes
        .trim();
}

function initAdminApp(): App {
    if (getApps().length > 0) return getApps()[0];

    const projectId   = normalizeStr(process.env.FIREBASE_ADMIN_PROJECT_ID);
    const clientEmail = normalizeStr(process.env.FIREBASE_ADMIN_CLIENT_EMAIL);
    const privateKey  = normalizeKey(process.env.FIREBASE_ADMIN_PRIVATE_KEY);

    if (!projectId || !clientEmail || !privateKey) {
        throw new Error(
            "[Firebase Admin] Chýbajú premenné FIREBASE_ADMIN_PROJECT_ID, " +
            "FIREBASE_ADMIN_CLIENT_EMAIL alebo FIREBASE_ADMIN_PRIVATE_KEY.\n" +
            "Vygeneruj Service Account kľúč na: Firebase Console → Project Settings → Service Accounts"
        );
    }

    return initializeApp({ credential: cert({ projectId, clientEmail, privateKey }) });
}

// Lazy proxy — defers Firebase initialization until the first actual use.
// This prevents build-time failures when env vars are not yet available.
function makeLazy<T extends object>(factory: () => T): T {
    let instance: T | null = null;
    return new Proxy({} as T, {
        get(_, prop: string | symbol) {
            if (!instance) instance = factory();
            const val = Reflect.get(instance, prop);
            return typeof val === "function" ? (val as (...a: unknown[]) => unknown).bind(instance) : val;
        },
    });
}

export const adminDb: Firestore = makeLazy(() => getFirestore(initAdminApp()));
export const adminAuth: Auth    = makeLazy(() => getAuth(initAdminApp()));
