/**
 * Usage tracking via Firestore Admin SDK.
 * Writes to `users/{uid}/usage/{YYYY-MM}`.
 */
import { adminDb } from '@/lib/firebase-admin';
import { FieldValue } from 'firebase-admin/firestore';

export async function chargeUsage(opts: {
    uid: string;
    kind: 'ai_request';
    projectId: string;
}) {
    const month = new Date().toISOString().slice(0, 7); // e.g. "2026-04"
    const ref = adminDb.doc(`users/${opts.uid}/usage/${month}`);
    await ref.set(
        {
            ai_requests: FieldValue.increment(1),
            last_request: FieldValue.serverTimestamp(),
        },
        { merge: true }
    );
}
