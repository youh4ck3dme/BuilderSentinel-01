import type { ProjectFile, RuntimeTarget } from "@/lib/domain/types";
import { RUNTIME_RULES } from "./rules";

export type RuntimeValidationError = {
    file: string;
    reason: string;
};

export type RuntimeValidationResult = {
    valid: boolean;
    errors: RuntimeValidationError[];
};

export function validateFilesForRuntime(
    runtimeTarget: RuntimeTarget,
    files: ProjectFile[],
): RuntimeValidationResult {
    const rule = RUNTIME_RULES[runtimeTarget];
    const errors: RuntimeValidationError[] = [];

    for (const file of files) {
        const path = file.path || file.name; // Fallback to name if path not set

        if (rule.allowedFiles && !rule.allowedFiles.includes(path)) {
            errors.push({
                file: path,
                reason: `File is not allowed for runtimeTarget '${runtimeTarget}'. Allowed: ${rule.allowedFiles.join(', ')}`,
            });
        }

        for (const pattern of rule.forbiddenPathPatterns) {
            if (pattern.test(path)) {
                errors.push({
                    file: path,
                    reason: `File path violates runtimeTarget '${runtimeTarget}'.`,
                });
            }
        }

        for (const pattern of rule.forbiddenContentPatterns) {
            if (pattern.test(file.content)) {
                errors.push({
                    file: path,
                    reason: `File content violates runtimeTarget '${runtimeTarget}'. Check for forbidden imports or React/JSX.`,
                });
            }
        }
    }

    return {
        valid: errors.length === 0,
        errors,
    };
}
