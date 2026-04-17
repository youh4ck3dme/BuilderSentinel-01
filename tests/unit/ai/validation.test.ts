import { describe, it, expect } from 'vitest';
import { validateOrchestratorOutput } from '../../../lib/ai/validate-orchestrator-output';
import { RuntimeTarget } from '../../../lib/domain/types';

describe('AI Orchestrator Validation', () => {
    const validOutput = {
        status: 'ok',
        runtimeTarget: 'plain-preview' as RuntimeTarget,
        patch: '',
        files: [
            { path: 'index.html', content: '<html></html>' },
            { path: 'main.js', content: 'console.log(1)' }
        ],
        guardFindings: []
    };

    it('should pass valid plain-preview output', () => {
        const result = validateOrchestratorOutput(validOutput, 'plain-preview');
        expect(result.valid).toBe(true);
    });

    it('should reject output with mismatched runtimeTarget', () => {
        const result = validateOrchestratorOutput(validOutput, 'nextjs' as RuntimeTarget);
        expect(result.valid).toBe(false);
        expect(result.errors[0].reason).toContain('runtimeTarget');
    });

    it('should reject output missing index.html for plain-preview', () => {
        const invalidOutput = {
            ...validOutput,
            files: [{ path: 'styles.css', content: 'body {}' }]
        };
        const result = validateOrchestratorOutput(invalidOutput, 'plain-preview');
        expect(result.valid).toBe(false);
        expect(result.errors.some(e => e.reason.includes('Missing index.html'))).toBe(true);
    });

    it('should reject output with forbidden file paths', () => {
        const invalidOutput = {
            ...validOutput,
            files: [
                ...validOutput.files,
                { path: 'package.json', content: '{}' }
            ]
        };
        const result = validateOrchestratorOutput(invalidOutput, 'plain-preview');
        expect(result.valid).toBe(false);
        expect(result.errors.some(e => e.reason.includes('allowed'))).toBe(true);
    });
});
