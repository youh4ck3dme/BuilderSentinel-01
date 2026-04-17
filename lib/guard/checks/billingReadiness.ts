import { GuardCheck, GuardContext } from "../types";
import { GuardCheckResult } from "@/lib/domain/types";

export const billingReadinessCheck: GuardCheck = {
    id: 'billingReadiness',
    run(context: GuardContext): GuardCheckResult[] {
        const findings: GuardCheckResult[] = [];
        
        const marketingRegex = /pricing|upgrade|pro plan|premium|subscription/i;
        const hardClaimRegex = /checkout|subscribe now|enter card|payment|processed|billing portal/i;
        const enforcementRegex = /entitlement|quota|limit|stripe|lemonsqueezy|paddle|verifySubscription/i;

        let hasMarketing = false;
        let hasHardClaim = false;
        let hasEnforcement = false;

        for (const file of context.files) {
            if (!hasMarketing && marketingRegex.test(file.content)) hasMarketing = true;
            if (!hasHardClaim && hardClaimRegex.test(file.content)) hasHardClaim = true;
            if (!hasEnforcement && enforcementRegex.test(file.content)) hasEnforcement = true;
            if (hasMarketing && hasHardClaim && hasEnforcement) break;
        }

        if (hasHardClaim && !hasEnforcement) {
            findings.push({
                id: 'billing-fake-tiers',
                title: 'Fake Premium Tiers',
                severity: 'critical',
                scoreImpact: -25,
                summary: 'Pricing UI claiming actual checkout/enforcement detected without backend entitlement enforcement.',
                recommendation: 'Implement genuine billing limits, quotas, or a payment gateway before deploying paid tiers to avoid deceiving users and leaking resources.'
            });
        } else if (hasMarketing && !hasHardClaim && !hasEnforcement) {
            findings.push({
                id: 'billing-marketing-tiers',
                title: 'Marketing Pricing Missing Enforcement',
                severity: 'warning',
                scoreImpact: -15,
                summary: 'Marketing copy for premium limits detected, but no visible backend enforcement logic.',
                recommendation: 'It appears you are testing pricing UI. Ensure you integrate real enforcement/gateways before launch.'
            });
        } else if ((hasHardClaim || hasMarketing) && hasEnforcement) {
            findings.push({
                id: 'billing-pass',
                title: 'Billing Readiness',
                severity: 'pass',
                scoreImpact: 0,
                summary: 'Pricing concepts and proper entitlement/limit enforcement are both present.'
            });
        } else {
            // No pricing UI detected
            findings.push({
                id: 'billing-na-pass',
                title: 'Billing Readiness',
                severity: 'pass',
                scoreImpact: 0,
                summary: 'No premium/pricing tiers detected in the codebase.'
            });
        }

        return findings;
    }
};
