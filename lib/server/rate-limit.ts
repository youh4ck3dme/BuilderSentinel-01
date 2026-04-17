/**
 * In-memory sliding-window rate limiter.
 *
 * Sufficient for single-instance MVP protection. For multi-instance
 * Vercel deployments, replace with Vercel KV or Upstash Redis.
 */
const store = new Map<string, { count: number; resetAt: number }>();

// Garbage collect expired entries every 60 seconds
setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of store) {
        if (now > entry.resetAt) store.delete(key);
    }
}, 60_000);

export function checkRateLimit(opts: {
    key: string;
    limit: number;
    windowSeconds: number;
}): Response | null {
    const now = Date.now();
    const entry = store.get(opts.key);

    if (!entry || now > entry.resetAt) {
        store.set(opts.key, { count: 1, resetAt: now + opts.windowSeconds * 1000 });
        return null; // OK
    }

    if (entry.count >= opts.limit) {
        return new Response(
            JSON.stringify({ error: 'Rate limit exceeded. Try again later.' }),
            {
                status: 429,
                headers: {
                    'Content-Type': 'application/json',
                    'Retry-After': String(Math.ceil((entry.resetAt - now) / 1000)),
                },
            }
        );
    }

    entry.count++;
    return null; // OK
}
