import { NextRequest, NextResponse } from "next/server";
import { requireApiUser } from '@/lib/server/require-api-user';

export const runtime = 'nodejs';

const OPENAI_API_URL = "https://api.openai.com/v1/chat/completions";
const OPENAI_MODEL = "gpt-4o";

export async function POST(req: NextRequest) {
    // Authentication
    try {
        await requireApiUser(req);
    } catch (e: unknown) {
        if (e instanceof Response) return e;
        throw e;
    }

    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
        return NextResponse.json(
            { error: "Chýba OPENAI_API_KEY v .env.local" },
            { status: 500 }
        );
    }

    const { prompt, systemPrompt, model } = await req.json();

    if (!prompt) {
        return NextResponse.json({ error: "Chýba pole 'prompt'" }, { status: 400 });
    }

    try {
        const response = await fetch(OPENAI_API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
                model: model ?? OPENAI_MODEL,
                messages: [
                    ...(systemPrompt
                        ? [{ role: "system", content: systemPrompt }]
                        : []),
                    { role: "user", content: prompt },
                ],
            }),
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error?.message ?? `HTTP Error: ${response.status}`);
        }

        const data = await response.json();
        const text = data.choices?.[0]?.message?.content ?? "";

        return NextResponse.json({ text });
    } catch (err: unknown) {
        console.error("OpenAI API Error:", err);
        return NextResponse.json({ error: err instanceof Error ? err.message : String(err) }, { status: 500 });
    }
}
