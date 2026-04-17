import { GuardCheck, GuardContext } from "../types";
import { GuardCheckResult } from "@/lib/domain/types";

export const securityHeadersCheck: GuardCheck = {
    id: 'securityHeaders',
    run(context: GuardContext): GuardCheckResult[] {
        const findings: GuardCheckResult[] = [];
        
        // 1. Detect if this is a web app frontend/backend project
        const hasNextConfig = context.files.some(f => f.path.includes('next.config.'));
        const hasMiddleware = context.files.some(f => f.path.includes('middleware.'));
        const hasPackageJson = context.files.some(f => f.path === 'package.json');
        
        let isWebApp = hasNextConfig || hasMiddleware;
        
        if (!isWebApp && hasPackageJson) {
            const pkgInfo = context.files.find(f => f.path === 'package.json');
            if (pkgInfo && (pkgInfo.content.includes('"next"') || pkgInfo.content.includes('"express"'))) {
                isWebApp = true;
            }
        }

        if (!isWebApp) {
            return [{
                id: 'security-headers-pass',
                title: 'Security Headers',
                severity: 'pass',
                scoreImpact: 0,
                summary: 'Not a standard server-rendered frontend/API project, skipping header checks.'
            }];
        }

        // 2. Scan specific config files and middleware for security headers
        let headersFound = false;
        const securityHeaderRegex = /Content-Security-Policy|X-Content-Type-Options|X-Frame-Options|frame-ancestors|Referrer-Policy/i;

        const configFiles = context.files.filter(f => 
            f.path.includes('next.config.') || 
            f.path.includes('middleware.') || 
            f.path.endsWith('route.ts')
        );

        for (const file of configFiles) {
            if (securityHeaderRegex.test(file.content)) {
                headersFound = true;
                break;
            }
        }

        if (headersFound) {
            findings.push({
                id: 'security-headers-pass',
                title: 'Security Headers Present',
                severity: 'pass',
                scoreImpact: 0,
                summary: 'Basic security headers (like CSP or X-Frame-Options) detected.'
            });
        } else {
            findings.push({
                id: 'security-headers-missing',
                title: 'Missing Security Headers',
                severity: 'warning',
                scoreImpact: -10,
                summary: 'Detected a web application server but no basic security headers were found.',
                recommendation: 'Add security headers (CSP, X-Content-Type-Options, X-Frame-Options) in next.config.mjs or middleware.ts to prevent XSS and Clickjacking attacks.'
            });
        }

        return findings;
    }
};
