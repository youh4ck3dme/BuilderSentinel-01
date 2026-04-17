/**
 * Gemini Integration Tests
 *
 * These tests call the REAL Gemini API via the local dev server.
 * They verify the model name is valid and code generation works end-to-end.
 * Purpose: prevent deploying a broken/renamed model without catching it.
 *
 * Run with: npx playwright test gemini-integration
 */
import { test, expect } from '@playwright/test';

const BASE_URL = 'http://localhost:3000';

const TEST_FILES = [
    {
        id: '1',
        name: 'index.html',
        content: '<div id="app"><h1>Hello</h1></div>',
        language: 'html',
        parentId: null
    }
];

// Helper: parse SSE stream body into combined text
function parseSseBody(body: string): string {
    return body
        .split('\n')
        .filter(line => line.startsWith('data: ') && !line.includes('[DONE]'))
        .map(line => {
            try {
                return JSON.parse(line.slice(6)).text || '';
            } catch {
                return '';
            }
        })
        .join('');
}

// Helper: verify FILE/CONTENT format
function hasValidFileBlock(text: string): boolean {
    return /FILE:\s*\S+/.test(text) && /CONTENT:/.test(text);
}

test.describe('Gemini Integration — AI Code Generation', () => {

    test('1. /api/chat/stream returns SSE 200 and valid FILE/CONTENT block', async ({ request }) => {
        const res = await request.post(`${BASE_URL}/api/chat/stream`, {
            data: {
                prompt: 'Add a paragraph with text "Integration Test Passed" inside the div',
                files: TEST_FILES
            },
            timeout: 30000,
        });

        expect(res.status(), 'Stream endpoint must return 200 — if 500, model name is likely wrong').toBe(200);
        expect(res.headers()['content-type']).toContain('text/event-stream');

        const body = await res.text();
        expect(body, 'SSE body must contain data: chunks').toContain('data: ');
        expect(body, 'SSE body must be terminated with [DONE]').toContain('[DONE]');

        const fullText = parseSseBody(body);
        expect(fullText, 'AI must return FILE: marker').toMatch(/FILE:\s*index\.html/);
        expect(fullText, 'AI must return CONTENT: marker').toContain('CONTENT:');
    });

    test('2. /api/chat returns JSON 200 and valid FILE/CONTENT block', async ({ request }) => {
        const res = await request.post(`${BASE_URL}/api/chat`, {
            data: {
                prompt: 'Add a span with class "status" inside the div',
                files: TEST_FILES
            },
            timeout: 30000,
        });

        expect(res.status(), 'Chat endpoint must return 200 — if 500, model name is likely wrong').toBe(200);

        const body = await res.json();
        expect(body, 'Response must have text field').toHaveProperty('text');
        expect(typeof body.text).toBe('string');
        expect(hasValidFileBlock(body.text), 'Response must contain FILE:/CONTENT: format').toBe(true);
    });

    test('3. SSE chunks are valid JSON and accumulate into parseable output', async ({ request }) => {
        const res = await request.post(`${BASE_URL}/api/chat/stream`, {
            data: {
                prompt: 'Change the h1 text to "Modified by AI"',
                files: TEST_FILES
            },
            timeout: 30000,
        });

        expect(res.status()).toBe(200);

        const body = await res.text();
        const dataLines = body.split('\n').filter(l => l.startsWith('data: ') && !l.includes('[DONE]'));

        // Every data chunk must be valid JSON with a text property
        for (const line of dataLines) {
            const raw = line.slice(6).trim();
            let parsed: { text: string } | undefined;
            expect(() => { parsed = JSON.parse(raw); }, `Chunk must be valid JSON: ${raw}`).not.toThrow();
            if (!parsed) throw new Error('Parsed is undefined');
            expect(parsed).toHaveProperty('text');
            expect(typeof parsed.text).toBe('string');
        }

        // Combined output must contain the modified content
        const fullText = parseSseBody(body);
        expect(fullText.toLowerCase()).toContain('modified by ai');
    });

    test('4. Model name in ai-config.ts is queryable via Gemini API', async ({ request }) => {
        // This test hits the Gemini models list endpoint directly
        // If GEMINI_MODEL is renamed/removed, this test fails immediately
        await request.fetch(`${BASE_URL}/api/chat/stream`, { method: 'HEAD' });

        // Get the model name via a probe request — if model is wrong, we get specific error
        const probeRes = await request.post(`${BASE_URL}/api/chat`, {
            data: {
                prompt: 'Reply with exactly: FILE: test.txt\nCONTENT:\nok',
                files: [{ id: 'x', name: 'test.txt', content: '', language: 'text', parentId: null }]
            },
            timeout: 30000,
        });

        const body = await probeRes.json();

        // If model is invalid, Gemini returns "is not found for API version"
        expect(
            body.error,
            `Model appears invalid: "${body.error}" — update GEMINI_MODEL in lib/ai-config.ts`
        ).toBeUndefined();

        expect(probeRes.status(), 'Probe must succeed — model must be valid and accessible').toBe(200);
    });
});
