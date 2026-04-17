import { GuardCheck, GuardContext } from "../types";
import { GuardCheckResult } from "@/lib/domain/types";

const AUTH_PATTERNS = [
    /requireApiUser/i,
    /auth\.currentUser/i,
    /verifyIdToken/i,
    /Authorization/i,
    /Bearer/i,
    /middleware/i
];

export const apiAuthProtectionCheck: GuardCheck = {
    id: 'apiAuthProtection',
    run(context: GuardContext): GuardCheckResult[] {
        const findings: GuardCheckResult[] = [];
        
        const apiFiles = context.files.filter(f => 
            f.path.includes('/api/') || 
            f.path.startsWith('api/')
        );

        if (apiFiles.length === 0) return []; // No APIs to check

        const unprotectedRoutes: string[] = [];

        apiFiles.forEach(file => {
            const content = file.content;
            const hasAuth = AUTH_PATTERNS.some(p => p.test(content));
            
            if (!hasAuth) {
                unprotectedRoutes.push(file.name);
            }
        });

        if (unprotectedRoutes.length > 0) {
            findings.push({
                id: 'unprotected-api',
                title: 'Potential Unprotected API Routes',
                severity: 'critical',
                scoreImpact: 25,
                summary: `Detected API routes in ${unprotectedRoutes.join(', ')} that lack visible authentication or authorization checks.`,
                recommendation: 'Always verify user sessions or tokens on the server for sensitive endpoints.',
                files: unprotectedRoutes
            });
        }

        if (findings.length === 0) {
            findings.push({
                id: 'api-pass',
                title: 'API Security Active',
                severity: 'pass',
                scoreImpact: 0,
                summary: 'Your API routes appear to implement standard authorization wrappers.'
            });
        }

        return findings;
    }
};
