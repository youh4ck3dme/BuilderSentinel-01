import { NextRequest, NextResponse } from "next/server";
import { requireApiUser } from '@/lib/server/require-api-user';

export const runtime = 'nodejs';

export async function GET(req: NextRequest) {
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
            { error: "Missing OPENAI_API_KEY in .env.local" },
            { status: 500 }
        );
    }

    try {
        const sessionConfig = {
            session: {
                type: "realtime",
                model: "gpt-4o-realtime-preview-2024-12-17",
                audio: {
                    output: {
                        voice: "alloy",
                    },
                },
                instructions: "You are Sentinel AI, an elite programmer integrated into an IDE. Help the user with their codebase.",
            },
        };

        const response = await fetch(
            "https://api.openai.com/v1/realtime/sessions",
            {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${apiKey}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(sessionConfig),
            }
        );

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error?.message || `HTTP Error: ${response.status}`);
        }

        const data = await response.json();
        // The endpoint returns the session which includes an ephemeral token (e.g. data.client_secret.value)
        return NextResponse.json(data);
    } catch (error: unknown) {
        console.error("Token generation error:", error);
        return NextResponse.json({ error: "Failed to generate token", details: error instanceof Error ? error.message : String(error) }, { status: 500 });
    }
}
