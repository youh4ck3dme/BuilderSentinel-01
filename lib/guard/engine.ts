import { Project, GuardReport, GuardCheckResult } from "@/lib/domain/types";
import { GuardContext, GuardCheck } from "./types";
import { calculateGuardScore } from "./scoring";

// Import checks
import { secretExposureCheck } from "./checks/secretExposure";
import { deployTruthfulnessCheck } from "./checks/deployTruthfulness";
import { mobileResponsivenessCheck } from "./checks/mobileResponsiveness";
import { apiAuthProtectionCheck } from "./checks/apiAuthProtection";
import { dangerousClientExposureCheck } from "./checks/dangerousClientExposure";
import { rateLimitPresenceCheck } from "./checks/rateLimitPresence";
import { securityHeadersCheck } from "./checks/securityHeaders";
import { billingReadinessCheck } from "./checks/billingReadiness";

const CHECKS: GuardCheck[] = [
    secretExposureCheck,
    deployTruthfulnessCheck,
    mobileResponsivenessCheck,
    apiAuthProtectionCheck,
    dangerousClientExposureCheck,
    rateLimitPresenceCheck,
    securityHeadersCheck,
    billingReadinessCheck
];

export function runGuardEngine(project: Project): GuardReport {
    const context: GuardContext = {
        files: project.files,
        runtimeTarget: project.runtimeTarget,
        deployProvider: project.deployProvider,
        deployStatus: project.deployStatus,
        deploymentUrl: project.deploymentUrl
    };

    const allFindings: GuardCheckResult[] = [];

    CHECKS.forEach(check => {
        try {
            const results = check.run(context);
            allFindings.push(...results);
        } catch (error) {
            console.error(`Guard Check [${check.id}] failed:`, error);
        }
    });

    return calculateGuardScore(allFindings);
}
