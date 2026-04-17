import { GuardCheck, GuardContext } from "../types";
import { GuardCheckResult } from "@/lib/domain/types";

export const mobileResponsivenessCheck: GuardCheck = {
    id: 'mobileResponsiveness',
    run(context: GuardContext): GuardCheckResult[] {
        const findings: GuardCheckResult[] = [];
        
        const htmlFiles = context.files.filter(f => f.name.endsWith('.html'));
        const cssFiles = context.files.filter(f => f.name.endsWith('.css'));

        let hasViewport = false;
        htmlFiles.forEach(f => {
            if (f.content.includes('<meta name="viewport"')) {
                hasViewport = true;
            }
        });

        let hasMediaQueries = false;
        cssFiles.forEach(f => {
            if (f.content.includes('@media')) {
                hasMediaQueries = true;
            }
        });

        if (!hasViewport && htmlFiles.length > 0) {
            findings.push({
                id: 'missing-viewport',
                title: 'Missing Viewport Meta Tag',
                severity: 'critical',
                scoreImpact: 20,
                summary: 'No viewport meta tag was found in your HTML files. Mobile browsers will default to desktop width, breaking responsive design.',
                recommendation: 'Add <meta name="viewport" content="width=device-width, initial-scale=1.0"> to your <head>.',
                files: htmlFiles.map(f => f.name)
            });
        }

        if (!hasMediaQueries && cssFiles.length > 0) {
            findings.push({
                id: 'missing-media-queries',
                title: 'No Responsive Breakpoints',
                severity: 'warning',
                scoreImpact: 10,
                summary: 'Your styles do not contain any @media queries. The application might not adapt correctly to different screen sizes.',
                recommendation: 'Use @media breakpoints to create a responsive layout for mobile, tablet, and desktop.',
                files: cssFiles.map(f => f.name)
            });
        }

        if (findings.length === 0) {
            findings.push({
                id: 'mobile-pass',
                title: 'Responsive Foundation Detected',
                severity: 'pass',
                scoreImpact: 0,
                summary: 'Viewport tags and responsive breakpoints are present in your project.'
            });
        }

        return findings;
    }
};
