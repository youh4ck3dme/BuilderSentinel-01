import { GuardCheck, GuardContext } from "../types";
import { GuardCheckResult } from "@/lib/domain/types";

const SECRET_PATTERNS = [
    { id: 'openai', regex: /sk-[a-zA-Z0-9]{32,}/g, title: 'OpenAI API Key Exposure' },
    { id: 'gemini', regex: /AIza[a-zA-Z0-9_-]{35}/g, title: 'Gemini API Key Exposure' },
    { id: 'bearer', regex: /Bearer\s+[a-zA-Z0-9._-]{20,}/g, title: 'Bearer Token Exposure' },
    { id: 'private_key', regex: /-----BEGIN PRIVATE KEY-----/g, title: 'Private Key Exposure' },
    { id: 'env_openai', regex: /OPENAI_API_KEY/g, title: 'Hardcoded OpenAI Env Var' },
    { id: 'env_gemini', regex: /GEMINI_API_KEY/g, title: 'Hardcoded Gemini Env Var' },
    { id: 'env_stripe', regex: /STRIPE_SECRET_KEY/g, title: 'Hardcoded Stripe Secret' },
    { id: 'firebase_pk', regex: /firebase_private_key/i, title: 'Firebase Private Key exposure' }
];

export const secretExposureCheck: GuardCheck = {
    id: 'secretExposure',
    run(context: GuardContext): GuardCheckResult[] {
        const findings: GuardCheckResult[] = [];
        const seenPatterns = new Set<string>();

        context.files.forEach(file => {
            SECRET_PATTERNS.forEach(pattern => {
                if (pattern.regex.test(file.content)) {
                    if (!seenPatterns.has(pattern.id)) {
                        findings.push({
                            id: `secret-${pattern.id}`,
                            title: pattern.title,
                            severity: 'critical',
                            scoreImpact: 30,
                            summary: `Potential secret exposure detected in ${file.name}. Hardcoding secrets is dangerous and can lead to financial loss or data breach.`,
                            recommendation: 'Move the secret to an environment variable (.env) and never commit it to source control.',
                            files: [file.name]
                        });
                        seenPatterns.add(pattern.id);
                    }
                }
            });
        });

        if (findings.length === 0) {
            findings.push({
                id: 'secret-pass',
                title: 'No Secrets Exposed',
                severity: 'pass',
                scoreImpact: 0,
                summary: 'No common API keys or private tokens were detected in your source files.'
            });
        }

        return findings;
    }
};
