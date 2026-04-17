import { NextRequest } from 'next/server';
import { env } from '@/lib/env';
import { GEMINI_MODEL, GEMINI_API_BASE } from '@/lib/ai-config';
import { requireApiUser, type ApiUser } from '@/lib/server/require-api-user';
import { checkRateLimit } from '@/lib/server/rate-limit';
import { assertWithinQuota } from '@/lib/server/entitlements';
import { scanForSecrets } from '@/lib/server/secret-scanner';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
    // 1. Authentication
    let user: ApiUser;
    try {
        user = await requireApiUser(req);
    } catch (e: unknown) {
        if (e instanceof Response) return e;
        throw e;
    }

    // 2. Rate limiting
    const limited = checkRateLimit({ key: `stream:${user.uid}`, limit: 10, windowSeconds: 60 });
    if (limited) return limited;

    // 3. Quota check
    const quotaBlock = await assertWithinQuota(user.uid);
    if (quotaBlock) return quotaBlock;

    // 4. Input validation
    const rawBody = await req.json();
    const { prompt, files, runtimeTarget = "plain-preview" } = rawBody;

    // 5. Secret scanning (Pre-check)
    const allContent = files?.map((f: { content: string }) => f.content).join('\n') || "";
    const detected = scanForSecrets(allContent);
    if (detected.length > 0) {
        return new Response(
            JSON.stringify({ error: 'Possible secrets detected in files.', detected }),
            { status: 422, headers: { 'Content-Type': 'application/json' } }
        );
    }

    // 6. Gemini Context & Prompt
    const apiKeys = env.geminiApiKeys || [];
    if (apiKeys.length === 0) {
        return new Response(JSON.stringify({ error: "Missing Gemini API Keys" }), { status: 500 });
    }

    const currentContext = files?.map((f: { name: string; content: string }) => `FILE: ${f.name}\nCONTENT:\n${f.content}`).join('\n\n---\n\n') || "";

    const systemPrompt = `You are the Sentinel AI Build Orchestrator.
You generate or modify project files according to the active RuntimeTarget: ${runtimeTarget}.

Immutable rules:
1. Runtime Target Enforcement:
   - For plain-preview: Generate ONLY index.html, styles.css, main.js. Do NOT use import/export, React, or JSX.
   - Use normal <link> and <script> tags.
2. No Fake Integrations: No fake URLs or success messages.
3. Secrets Safety: Never output real API keys or tokens.
4. Output Format: Return ONLY a valid JSON object matching the OrchestratorOutput schema.

CURRENT FILES:
${currentContext}

Return ONLY the JSON. No markdown backticks. No commentary.`;

    // Try Gemini
    let lastError: string = "All Gemini API keys failed";
    for (const apiKey of apiKeys) {
        try {
            const geminiRes = await fetch(
                `${GEMINI_API_BASE}/${GEMINI_MODEL}:streamGenerateContent?key=${apiKey}`,
                {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        contents: [{ parts: [{ text: prompt }] }],
                        systemInstruction: { parts: [{ text: systemPrompt }] },
                        generationConfig: { responseMimeType: "application/json" } // Use Gemini JSON mode
                    })
                }
            );

            if (!geminiRes.ok) continue;

            // Stream the JSON chunks
            const stream = new ReadableStream({
                async start(controller) {
                    const reader = geminiRes.body!.getReader();
                    const decoder = new TextDecoder();
                    while (true) {
                        const { done, value } = await reader.read();
                        if (done) break;
                        const chunk = decoder.decode(value);
                        // Simply pass through the JSON text as SSE
                        controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ text: chunk })}\n\n`));
                    }
                    controller.enqueue(new TextEncoder().encode('data: [DONE]\n\n'));
                    controller.close();
                }
            });

            return new Response(stream, {
                headers: { 'Content-Type': 'text/event-stream' }
            });
        } catch (err: unknown) {
            lastError = err instanceof Error ? err.message : String(err);
        }
    }

    return new Response(JSON.stringify({ error: lastError }), { status: 500 });
}
