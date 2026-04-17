/**
 * Monthly quota enforcement.
 * Free tier: 50 AI requests/month (hardcoded for MVP).
 * Reads from `users/{uid}/usage/{YYYY-MM}` in Firestore.
 */
import { adminDb } from '@/lib/firebase-admin';

const FREE_TIER_LIMIT = 50;

export async function assertWithinQuota(uid: string): Promise<Response | null> {
    const month = new Date().toISOString().slice(0, 7);
    const usageDoc = await adminDb.doc(`users/${uid}/usage/${month}`).get();
    const used = usageDoc.data()?.ai_requests ?? 0;

    if (used >= FREE_TIER_LIMIT) {
        return new Response(
            JSON.stringify({
                error: `Monthly AI limit reached (${FREE_TIER_LIMIT} requests). Upgrade to Pro for unlimited access.`,
            }),
            { status: 429, headers: { 'Content-Type': 'application/json' } }
        );
    }

    return null; // Within quota
}
