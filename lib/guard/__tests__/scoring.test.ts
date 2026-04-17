import { describe, it, expect } from 'vitest';
import { calculateGuardScore } from '../scoring';
import { GuardCheckResult } from '@/lib/domain/types';

describe('Sentinel Guard Scoring Engine', () => {
    it('should start with a base score of 100', () => {
        const findings: GuardCheckResult[] = [];
        const report = calculateGuardScore(findings);
        expect(report.score).toBe(100);
    });

    it('should apply accurate penalties for critical findings', () => {
        const findings: GuardCheckResult[] = [
            { id: '1', title: 'Critical Risk', severity: 'critical', scoreImpact: 30, summary: '...' }
        ];
        const report = calculateGuardScore(findings);
        expect(report.score).toBe(70);
        expect(report.criticalCount).toBe(1);
    });

    it('should apply accurate penalties for warning findings', () => {
        const findings: GuardCheckResult[] = [
            { id: '1', title: 'Warning Risk', severity: 'warning', scoreImpact: 10, summary: '...' }
        ];
        const report = calculateGuardScore(findings);
        expect(report.score).toBe(90);
        expect(report.warningCount).toBe(1);
    });

    it('should not exceed 100 or drop below 0', () => {
        const overkillFindings: GuardCheckResult[] = [
            { id: '1', title: 'Doom', severity: 'critical', scoreImpact: 200, summary: '...' }
        ];
        const report = calculateGuardScore(overkillFindings);
        expect(report.score).toBe(0);
    });

    it('should correctly identify top 3 blockers by penalty', () => {
        const findings: GuardCheckResult[] = [
            { id: '1', title: 'Minor', severity: 'warning', scoreImpact: 5, summary: '...' },
            { id: '2', title: 'Severe', severity: 'critical', scoreImpact: 40, summary: '...' },
            { id: '3', title: 'Medium', severity: 'critical', scoreImpact: 20, summary: '...' },
            { id: '4', title: 'Highest', severity: 'critical', scoreImpact: 50, summary: '...' },
        ];
        const report = calculateGuardScore(findings);
        expect(report.topBlockers).toHaveLength(3);
        expect(report.topBlockers[0].id).toBe('4');
        expect(report.topBlockers[1].id).toBe('2');
        expect(report.topBlockers[2].id).toBe('3');
    });
});
