import { describe, it, expect } from 'vitest';
import { secretExposureCheck } from '../checks/secretExposure';
import { deployTruthfulnessCheck } from '../checks/deployTruthfulness';
import { mobileResponsivenessCheck } from '../checks/mobileResponsiveness';
import { rateLimitPresenceCheck } from '../checks/rateLimitPresence';
import { securityHeadersCheck } from '../checks/securityHeaders';
import { billingReadinessCheck } from '../checks/billingReadiness';
import { GuardContext } from '../types';

describe('Sentinel Guard Individual Checks', () => {
    
    describe('secretExposureCheck', () => {
        it('should detect OpenAI API keys', () => {
            const context: GuardContext = {
                files: [{ id: '1', name: 'config.js', path: 'config.js', content: 'const key = "sk-12345678901234567890123456789012"' }],
                runtimeTarget: 'plain-preview',
                deployProvider: 'none',
                deployStatus: 'not_connected'
            };
            const results = secretExposureCheck.run(context);
            expect(results.some(r => r.severity === 'critical' && r.id === 'secret-openai')).toBe(true);
        });

        it('should pass when no secrets are present', () => {
            const context: GuardContext = {
                files: [{ id: '1', name: 'app.js', path: 'app.js', content: 'console.log("hello")' }],
                runtimeTarget: 'plain-preview',
                deployProvider: 'none',
                deployStatus: 'not_connected'
            };
            const results = secretExposureCheck.run(context);
            expect(results[0].severity).toBe('pass');
        });
    });

    describe('deployTruthfulnessCheck', () => {
        it('should detect fake Vercel deployment message when provider is none', () => {
            const context: GuardContext = {
                files: [{ id: '1', name: 'index.html', path: 'index.html', content: '<h1>Live at my-app.vercel.app</h1>' }],
                runtimeTarget: 'plain-preview',
                deployProvider: 'none',
                deployStatus: 'not_connected'
            };
            const results = deployTruthfulnessCheck.run(context);
            expect(results.some(r => r.id === 'fake-deploy-text')).toBe(true);
        });
    });

    describe('mobileResponsivenessCheck', () => {
        it('should warn when viewport meta tag is missing', () => {
            const context: GuardContext = {
                files: [{ id: '1', name: 'index.html', path: 'index.html', content: '<html><body></body></html>' }],
                runtimeTarget: 'plain-preview',
                deployProvider: 'none',
                deployStatus: 'not_connected'
            };
            const results = mobileResponsivenessCheck.run(context);
            expect(results.some(r => r.id === 'missing-viewport')).toBe(true);
        });

        it('should pass when viewport and media queries are present', () => {
            const context: GuardContext = {
                files: [
                    { id: '1', name: 'index.html', path: 'index.html', content: '<meta name="viewport" content="width=device-width">' },
                    { id: '2', name: 'style.css', path: 'style.css', content: '@media (max-width: 600px) { body { color: red; } }' }
                ],
                runtimeTarget: 'plain-preview',
                deployProvider: 'none',
                deployStatus: 'not_connected'
            };
            const results = mobileResponsivenessCheck.run(context);
            expect(results[0].severity).toBe('pass');
        });
    });

    describe('rateLimitPresenceCheck', () => {
        it('should output a warning if an API route exists with no limiter', () => {
            const context: GuardContext = {
                files: [{ id: '1', name: 'route.ts', path: 'app/api/auth/route.ts', content: 'export function GET() { return {} }' }],
                runtimeTarget: 'nextjs-project',
                deployProvider: 'none',
                deployStatus: 'not_connected'
            };
            const results = rateLimitPresenceCheck.run(context);
            expect(results.some(r => r.id === 'rate-limit-missing')).toBe(true);
            expect(results.find(r => r.id === 'rate-limit-missing')?.severity).toBe('warning');
        });

        it('should pass if an API route exists and limiter logic is present', () => {
            const context: GuardContext = {
                files: [{ id: '1', name: 'route.ts', path: 'app/api/auth/route.ts', content: 'checkRateLimit(); export function GET() {}' }],
                runtimeTarget: 'nextjs-project',
                deployProvider: 'none',
                deployStatus: 'not_connected'
            };
            const results = rateLimitPresenceCheck.run(context);
            expect(results[0].severity).toBe('pass');
        });
    });

    describe('securityHeadersCheck', () => {
        it('should output warning if nextjs config server app lacks headers', () => {
            const context: GuardContext = {
                files: [{ id: '1', name: 'next.config.mjs', path: 'next.config.mjs', content: 'export default {}' }],
                runtimeTarget: 'nextjs-project',
                deployProvider: 'none',
                deployStatus: 'not_connected'
            };
            const results = securityHeadersCheck.run(context);
            expect(results.some(r => r.id === 'security-headers-missing')).toBe(true);
        });

        it('should pass if config features CSP or frame protection', () => {
            const context: GuardContext = {
                files: [{ id: '1', name: 'next.config.mjs', path: 'next.config.mjs', content: 'X-Frame-Options: SAMEORIGIN' }],
                runtimeTarget: 'nextjs-project',
                deployProvider: 'none',
                deployStatus: 'not_connected'
            };
            const results = securityHeadersCheck.run(context);
            expect(results[0].severity).toBe('pass');
        });
    });

    describe('billingReadinessCheck', () => {
        it('should flag critical when hard claims (like checkout) exist without enforcement', () => {
            const context: GuardContext = {
                files: [{ id: '1', name: 'Pricing.tsx', path: 'Pricing.tsx', content: '<h1>Pro Plan $10/mo</h1> <button>Checkout</button>' }],
                runtimeTarget: 'nextjs-project',
                deployProvider: 'none',
                deployStatus: 'not_connected'
            };
            const results = billingReadinessCheck.run(context);
            expect(results.some(r => r.id === 'billing-fake-tiers' && r.severity === 'critical')).toBe(true);
        });

        it('should flag warning when only marketing pricing components exist without hard claims or enforcement', () => {
            const context: GuardContext = {
                files: [{ id: '1', name: 'Pricing.tsx', path: 'Pricing.tsx', content: '<h1>Pricing: Basic or Pro Plan</h1>' }],
                runtimeTarget: 'nextjs-project',
                deployProvider: 'none',
                deployStatus: 'not_connected'
            };
            const results = billingReadinessCheck.run(context);
            expect(results.some(r => r.id === 'billing-marketing-tiers' && r.severity === 'warning')).toBe(true);
        });

        it('should pass when pricing exists alongside backend enforcement logic', () => {
             const context: GuardContext = {
                files: [
                    { id: '1', name: 'Pricing.tsx', path: 'Pricing.tsx', content: '<h1>Pro Plan $10/mo</h1>' },
                    { id: '2', name: 'api.ts', path: 'api.ts', content: 'await checkEntitlement(user.id)' }
                ],
                runtimeTarget: 'nextjs-project',
                deployProvider: 'none',
                deployStatus: 'not_connected'
            };
            const results = billingReadinessCheck.run(context);
            expect(results[0].severity).toBe('pass');
        });
    });
});
