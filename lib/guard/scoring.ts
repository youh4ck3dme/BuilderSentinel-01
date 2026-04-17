import { GuardCheckResult, GuardReport } from "@/lib/domain/types";

export function calculateGuardScore(findings: GuardCheckResult[]): GuardReport {
    const BASE_SCORE = 100;
    let totalPenalty = 0;
    let criticalCount = 0;
    let warningCount = 0;
    let passCount = 0;

    findings.forEach(f => {
        if (f.severity === 'critical') {
            totalPenalty += f.scoreImpact;
            criticalCount++;
        } else if (f.severity === 'warning') {
            totalPenalty += f.scoreImpact;
            warningCount++;
        } else if (f.severity === 'pass') {
            passCount++;
        }
    });

    const score = Math.max(0, Math.min(100, BASE_SCORE - totalPenalty));
    
    // Top blockers are the most severe non-pass findings
    const topBlockers = [...findings]
        .filter(f => f.severity !== 'pass')
        .sort((a, b) => b.scoreImpact - a.scoreImpact)
        .slice(0, 3);

    return {
        score,
        criticalCount,
        warningCount,
        passCount,
        findings,
        topBlockers,
        updatedAt: Date.now()
    };
}
