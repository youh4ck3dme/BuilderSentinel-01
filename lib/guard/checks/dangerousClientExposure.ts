import { GuardCheck, GuardContext } from "../types";
import { GuardCheckResult } from "@/lib/domain/types";

const DANGEROUS_PATTERNS = [
    { id: 'fb-admin', regex: /firebase-admin/i, title: 'Firebase Admin SDK on Client' },
    { id: 'stripe-secret', regex: /sk_live|sk_test/i, title: 'Stripe Secret Key in Client' },
    { id: 'process-env', regex: /process\.env\.(?!NEXT_PUBLIC_)/g, title: 'Sensitive Env Var Exposure' },
    { id: 'fs-module', regex: /require\(["']fs["']\)|import\s+.*\s+from\s+["']fs["']/g, title: 'Server-side Module in Client' }
];

export const dangerousClientExposureCheck: GuardCheck = {
    id: 'dangerousClientExposure',
    run(context: GuardContext): GuardCheckResult[] {
        const findings: GuardCheckResult[] = [];
        
        // Identify likely client-side files
        const clientFiles = context.files.filter(f => 
            !f.path.includes('/api/') && 
            !f.path.includes('/server/') &&
            !f.name.endsWith('.env')
        );

        clientFiles.forEach(file => {
            DANGEROUS_PATTERNS.forEach(pattern => {
                if (pattern.regex.test(file.content)) {
                    findings.push({
                        id: `danger-${pattern.id}`,
                        title: pattern.title,
                        severity: 'critical',
                        scoreImpact: 35,
                        summary: `Detected server-side logic or sensitive keys in client-side file ${file.name}. This can lead to total system compromise.`,
                        recommendation: 'Move all sensitive logic and keys to the server (API routes) and only expose non-sensitive public keys to the client.',
                        files: [file.name]
                    });
                }
            });
        });

        if (findings.length === 0) {
            findings.push({
                id: 'exposure-pass',
                title: 'Client-Side Safety Verified',
                severity: 'pass',
                scoreImpact: 0,
                summary: 'No dangerous server-side SDKs or sensitive environment variables were detected in client files.'
            });
        }

        return findings;
    }
};
