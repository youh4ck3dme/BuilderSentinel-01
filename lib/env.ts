import { z } from 'zod';

const serverEnvSchema = z.object({
  GEMINI_API_KEYS: z.string().optional().transform((s: string | undefined) => s ? s.split(',').map((k: string) => k.trim()) : []),
  OPENAI_API_KEY: z.string().optional(),
  FIREBASE_ADMIN_PROJECT_ID: z.string().optional(),
  FIREBASE_ADMIN_CLIENT_EMAIL: z.string().optional(),
  FIREBASE_ADMIN_PRIVATE_KEY: z.string().optional(),
  DATABASE_URL: z.preprocess((v) => v === "" ? undefined : v, z.string().url().optional()),
});

// Next.js 15+ sometimes fails build if NEXT_PUBLIC_ vars are missing during pre-rendering.
// We make them optional ONLY during build time to allow static generation to pass.
// Only relax validation during the actual build phase, not at runtime.
// NODE_ENV=production is also true at runtime on Vercel — do NOT use it here.
const isBuildTime = process.env.NEXT_PHASE === 'phase-production-build';

const clientEnvSchema = z.object({
  NEXT_PUBLIC_FIREBASE_API_KEY: isBuildTime ? z.string().optional() : z.string().min(1),
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: isBuildTime ? z.string().optional() : z.string().min(1),
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: isBuildTime ? z.string().optional() : z.string().min(1),
  NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET: isBuildTime ? z.string().optional() : z.string().min(1),
  NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: isBuildTime ? z.string().optional() : z.string().min(1),
  NEXT_PUBLIC_FIREBASE_APP_ID: isBuildTime ? z.string().optional() : z.string().min(1),
  NEXT_PUBLIC_FIREBASE_VAPID_KEY: z.string().optional(),
  NEXT_PUBLIC_E2E_TESTING: z.string().optional(),
});

// Server env always loads — NEXT_PUBLIC_E2E_TESTING only affects client-side auth
const _serverEnv = serverEnvSchema.parse(process.env);
const isTestMode = process.env.NEXT_PUBLIC_E2E_TESTING === 'true';
const _clientEnv = isTestMode ? {
  NEXT_PUBLIC_FIREBASE_API_KEY: 'test',
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: 'test',
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: 'test',
  NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET: 'test',
  NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: 'test',
  NEXT_PUBLIC_FIREBASE_APP_ID: 'test',
} as Record<string, string> : clientEnvSchema.parse({
  NEXT_PUBLIC_FIREBASE_API_KEY: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  NEXT_PUBLIC_FIREBASE_APP_ID: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
});

/**
 * Normalizes the Firebase Admin private key.
 * Handles all known corruption vectors from Vercel's env injection:
 * - BOM (Byte Order Mark) prepended on some platforms
 * - Extra surrounding quotes from .env file parsing
 * - Escaped \n sequences that must become real newlines
 * - Windows-style \r\n sequences
 */
function normalizePrivateKey(raw: string | undefined): string | undefined {
    if (!raw) return undefined;
    return raw
        .replace(/\uFEFF/g, "")      // Remove BOM
        .replace(/\\r\\n/g, "\n")    // Windows-escaped newlines
        .replace(/\\n/g, "\n")       // Unix-escaped newlines
        .replace(/\"/g, "")          // Strip any surrounding/embedded quotes
        .trim();
}

export const env = {
    geminiApiKeys: _serverEnv.GEMINI_API_KEYS,
    openaiApiKey: _serverEnv.OPENAI_API_KEY,
    firebaseAdmin: {
        projectId: _serverEnv.FIREBASE_ADMIN_PROJECT_ID,
        clientEmail: _serverEnv.FIREBASE_ADMIN_CLIENT_EMAIL,
        privateKey: normalizePrivateKey(_serverEnv.FIREBASE_ADMIN_PRIVATE_KEY),
    },
    databaseUrl: _serverEnv.DATABASE_URL,
} as const;

export const publicEnv = {
    firebase: {
        apiKey: _clientEnv.NEXT_PUBLIC_FIREBASE_API_KEY,
        authDomain: _clientEnv.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
        projectId: _clientEnv.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
        storageBucket: _clientEnv.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
        messagingSenderId: _clientEnv.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
        appId: _clientEnv.NEXT_PUBLIC_FIREBASE_APP_ID,
    },
} as const;
