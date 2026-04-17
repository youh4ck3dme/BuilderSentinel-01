import { GuardCheck, GuardContext } from "../types";
import { GuardCheckResult } from "@/lib/domain/types";

const FAKE_DEPLOY_PATTERNS = [
    /vercel\.app/i,
    /netlify\.app/i,
    /pages\.dev/i,
    /github\.io/i,
    /deployed\s+to\s+vercel/i,
    /live\s+at:/i
];

export const deployTruthfulnessCheck: GuardCheck = {
    id: 'deployTruthfulness',
    run(context: GuardContext): GuardCheckResult[] {
        const findings: GuardCheckResult[] = [];

        if (context.deployStatus === 'live' && context.deployProvider === 'none') {
            findings.push({
                id: 'fake-deploy-state',
                title: 'Invalid Live State',
                severity: 'critical',
                scoreImpact: 30,
                summary: 'The project claims to be "live", but no deployment provider is connected. This is a false state.',
                recommendation: 'Ensure deployment state strictly matches the backend provider status.'
            });
        }

        if (context.deployProvider === 'none' || context.deployStatus !== 'live') {
            const suspiciousFiles: string[] = [];
            
            context.files.forEach(file => {
                FAKE_DEPLOY_PATTERNS.forEach(pattern => {
                    if (pattern.test(file.content)) {
                        suspiciousFiles.push(file.name);
                    }
                });
            });

            if (suspiciousFiles.length > 0) {
                findings.push({
                    id: 'fake-deploy-text',
                    title: 'Misleading Deployment Claims',
                    severity: 'critical',
                    scoreImpact: 30,
                    summary: 'The code contains text indicating it is deployed (e.g. Vercel URLs), but the project is not currently live on a provider.',
                    recommendation: 'Remove fake URLs from source code. Real URLs are securely appended when the deployment finishes.',
                    files: Array.from(new Set(suspiciousFiles))
                });
            }
        }

        if (findings.length === 0) {
            findings.push({
                id: 'deploy-truth-pass',
                title: 'Deployment State Verified',
                severity: 'pass',
                scoreImpact: 0,
                summary: 'No misleading deployment status or fake live URLs were detected.'
            });
        }

        return findings;
    }
};
