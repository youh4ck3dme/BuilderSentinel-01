import type { RuntimeTarget } from "@/lib/domain/types";
import { OrchestratorOutputSchema } from "./orchestrator-schema";
import { validateFilesForRuntime } from "@/lib/runtime/validate-runtime";

export function validateOrchestratorOutput(
    raw: unknown,
    expectedRuntimeTarget: RuntimeTarget,
) {
    const parsed = OrchestratorOutputSchema.parse(raw);

    if (parsed.runtimeTarget !== expectedRuntimeTarget) {
        return {
            valid: false,
            output: parsed,
            errors: [
                {
                    file: "*",
                    reason: `AI returned runtimeTarget '${parsed.runtimeTarget}', expected '${expectedRuntimeTarget}'.`,
                },
            ],
        };
    }

    const runtimeValidation = validateFilesForRuntime(
        expectedRuntimeTarget,
        parsed.files.map(f => ({ 
            ...f, 
            id: 'temp', 
            name: f.path.split('/').pop() || f.path 
        })), // Adapt to validation input
    );

    const errors = [...runtimeValidation.errors];
    
    // Custom logic for required files
    if (expectedRuntimeTarget === 'plain-preview') {
        const hasIndexHtml = parsed.files.some(f => f.path === 'index.html');
        if (!hasIndexHtml) {
            errors.push({
                file: 'index.html',
                reason: 'Missing index.html. This is required for the plain-preview runtime.',
            });
        }
    }

    return {
        valid: errors.length === 0,
        output: parsed,
        errors,
    };
}
