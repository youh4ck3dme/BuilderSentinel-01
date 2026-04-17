import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { env } from '@/lib/env';
import { GEMINI_MODEL, GEMINI_API_BASE } from '@/lib/ai-config';
import { requireApiUser, type ApiUser } from '@/lib/server/require-api-user';
import { checkRateLimit } from '@/lib/server/rate-limit';
import { chargeUsage } from '@/lib/server/usage';
import { assertWithinQuota } from '@/lib/server/entitlements';

export const runtime = 'nodejs';

const BodySchema = z.object({
    prompt: z.string().min(1).max(8_000),
    files: z.array(z.object({
        name: z.string().max(160),
        content: z.string().max(150_000),
    })).max(40),
    projectId: z.string().optional(),
});

export async function POST(req: NextRequest) {
    // 1. Authentication
    let user: ApiUser;
    try {
        user = await requireApiUser(req);
    } catch (e: unknown) {
        if (e instanceof Response) return e;
        throw e;
    }

    // 2. Rate limiting (10 requests per 60 seconds per user)
    const limited = checkRateLimit({ key: `chat:${user.uid}`, limit: 10, windowSeconds: 60 });
    if (limited) return limited;

    // 3. Quota check
    const quotaBlock = await assertWithinQuota(user.uid);
    if (quotaBlock) return quotaBlock;

    // 4. Input validation
    const rawBody = await req.json();
    const parsed = BodySchema.safeParse(rawBody);
    if (!parsed.success) {
        return NextResponse.json(
            { error: 'Invalid request body', details: parsed.error.flatten() },
            { status: 400 }
        );
    }
    const { prompt, files, projectId } = parsed.data;

    const apiKeys = env.geminiApiKeys || [];

    if (apiKeys.length === 0) {
        return NextResponse.json({ error: "Missing Gemini API Keys" }, { status: 500 });
    }

    const currentContext = files.map((f) => `FILE: ${f.name}\nCONTENT:\n${f.content}`).join('\n\n---\n\n');

    const systemPrompt = `Si elitný AI programátor integrovaný priamo v IDE (ako Cursor).
Máš plný prístup k súborom projektu.

AKTUÁLNY STAV SÚBOROV:
${currentContext}

ÚLOHA:
Vykonaj zmeny podľa požiadavky používateľa. 
Vráť IBA tie súbory, ktoré si upravil, vytvoril alebo zmenil.
VŽDY vráť celý obsah upraveného súboru presne v tomto formáte:

FILE: nazov_suboru.ext
CONTENT:
[celý kód súboru]

Nepíš žiadne iné texty, len tieto bloky. Nepoužívaj \`\`\` okolo CONTENT bloku.`;

    let lastError: Error | null = null;

    for (const apiKey of apiKeys) {
        try {
            const response = await fetch(`${GEMINI_API_BASE}/${GEMINI_MODEL}:generateContent?key=${apiKey}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: prompt }] }],
                    systemInstruction: { parts: [{ text: systemPrompt }] }
                })
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.error?.message || `HTTP Error: ${response.status}`);
            }

            const data = await response.json();
            const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;

            // Charge usage after successful response
            chargeUsage({ uid: user.uid, kind: 'ai_request', projectId: projectId || 'unknown' }).catch(() => {});

            return NextResponse.json({ text: rawText });
        } catch (err: unknown) {
            const errorObj = err instanceof Error ? err : new Error(String(err));
            console.error(`Gemini API Error with key ${apiKey.substring(0, 5)}...:`, errorObj.message);
            lastError = errorObj;
            // loop continues to the next key
        }
    }

    return NextResponse.json({ error: lastError?.message || "All Gemini API keys failed" }, { status: 500 });
}
