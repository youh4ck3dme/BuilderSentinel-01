import { describe, it, expect } from 'vitest';
import { deployTruthfulnessCheck } from '../checks/deployTruthfulness';
import { GuardContext } from '../types';

describe('Honest Deploy Engine: Truthfulness Check', () => {
    it('should trigger CRITICAL fake-deploy-state if UI claims live but provider is none', () => {
        const context: GuardContext = {
            files: [],
            runtimeTarget: 'plain-preview',
            deployProvider: 'none',
            deployStatus: 'live',
            deploymentUrl: 'https://test.vercel.app'
        };
        const results = deployTruthfulnessCheck.run(context);
        const criticalStateMatch = results.find(r => r.id === 'fake-deploy-state');
        expect(criticalStateMatch).toBeDefined();
        expect(criticalStateMatch?.severity).toBe('critical');
    });

    it('should trigger CRITICAL fake-deploy-text if code claims Vercel deployment but status is none', () => {
        const context: GuardContext = {
            files: [{ id: '1', name: 'README.md', path: 'README.md', content: 'Live at https://my-app.vercel.app' }],
            runtimeTarget: 'plain-preview',
            deployProvider: 'none',
            deployStatus: 'not_connected'
        };
        const results = deployTruthfulnessCheck.run(context);
        const textMatch = results.find(r => r.id === 'fake-deploy-text');
        expect(textMatch).toBeDefined();
        expect(textMatch?.severity).toBe('critical');
    });

    it('should PASS if status is not connected and no fake code exists', () => {
        const context: GuardContext = {
            files: [{ id: '1', name: 'app.js', path: 'app.js', content: 'console.log("hello");' }],
            runtimeTarget: 'plain-preview',
            deployProvider: 'none',
            deployStatus: 'not_connected'
        };
        const results = deployTruthfulnessCheck.run(context);
        expect(results.length).toBe(1);
        expect(results[0].severity).toBe('pass');
    });

    it('should PASS if genuinely deployed to a provider', () => {
        const context: GuardContext = {
            files: [{ id: '1', name: 'app.js', path: 'app.js', content: 'Live at https://my-app.vercel.app' }],
            runtimeTarget: 'plain-preview',
            deployProvider: 'vercel',
            deployStatus: 'live',
            deploymentUrl: 'https://my-app.vercel.app'
        };
        const results = deployTruthfulnessCheck.run(context);
        expect(results.length).toBe(1);
        expect(results[0].severity).toBe('pass');
    });
});
