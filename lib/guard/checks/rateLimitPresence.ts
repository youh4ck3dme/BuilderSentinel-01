import { GuardCheck, GuardContext } from "../types";
import { GuardCheckResult } from "@/lib/domain/types";

export const rateLimitPresenceCheck: GuardCheck = {
    id: 'rateLimitPresence',
    run(context: GuardContext): GuardCheckResult[] {
        const findings: GuardCheckResult[] = [];
        
        // 1. Detect if the app has any API routes
        const apiFiles = context.files.filter(f => 
            f.path.includes('app/api/') || 
            f.path.includes('pages/api/') ||
            (f.path.endsWith('route.ts') && f.path.includes('api'))
        );

        if (apiFiles.length === 0) {
            // No APIs, nothing to rate limit
            return [{
                id: 'rate-limit-pass',
                title: 'Rate Limiting',
                severity: 'pass',
                scoreImpact: 0,
                summary: 'No backend API routes detected that require rate limiting.'
            }];
        }

        // 2. Scan entire codebase for signs of rate limiting mechanisms
        const limiterRegex = /checkRateLimit|limiter|rateLimit|throttle|quota/i;
        let limiterFound = false;

        for (const file of context.files) {
            if (limiterRegex.test(file.content)) {
                limiterFound = true;
                break;
            }
        }

        if (limiterFound) {
            findings.push({
                id: 'rate-limit-pass',
                title: 'Rate Limiting Present',
                severity: 'pass',
                scoreImpact: 0,
                summary: 'Rate limiting mechanisms detected to protect API routes.'
            });
        } else {
            findings.push({
                id: 'rate-limit-missing',
                title: 'Missing Rate Limiting',
                severity: 'warning',
                scoreImpact: -15,
                summary: 'API routes detected, but no rate limiting mechanisms (like checkRateLimit or throttle) were found.',
                recommendation: 'Implement rate limiting (e.g. upstash/ratelimit) on your API routes to prevent abuse, DDoS, and excessive billing.',
                files: apiFiles.slice(0, 3).map(f => f.name) // Show up to 3 API endpoints
            });
        }

        return findings;
    }
};
