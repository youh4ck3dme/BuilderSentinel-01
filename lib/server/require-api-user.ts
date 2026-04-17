import { adminAuth } from '@/lib/firebase-admin';
import { NextRequest } from 'next/server';

export type ApiUser = { uid: string; email?: string };

/**
 * Extracts and verifies the Firebase ID token from the Authorization header.
 * Throws a Response object on failure — caller should catch and return it.
 */
export async function requireApiUser(req: NextRequest): Promise<ApiUser> {
    const idToken = req.headers.get('Authorization')?.replace('Bearer ', '');

    if (!idToken) {
        throw Object.assign(
            new Response(JSON.stringify({ error: 'Unauthorized' }), {
                status: 401,
                headers: { 'Content-Type': 'application/json' },
            }),
            { isHttpResponse: true }
        );
    }

    try {
        const decoded = await adminAuth.verifyIdToken(idToken, true);
        return { uid: decoded.uid, email: decoded.email };
    } catch {
        throw Object.assign(
            new Response(JSON.stringify({ error: 'Invalid or expired token' }), {
                status: 401,
                headers: { 'Content-Type': 'application/json' },
            }),
            { isHttpResponse: true }
        );
    }
}
