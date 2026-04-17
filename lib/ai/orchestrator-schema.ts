import { z } from "zod";

export const RuntimeTargetSchema = z.enum([
    "plain-preview",
    "react-preview",
    "nextjs-project",
]);

export const GuardSeveritySchema = z.enum([
    "pass",
    "warning",
    "critical",
]);

export const GuardCheckResultSchema = z.object({
    id: z.string(),
    title: z.string(),
    severity: GuardSeveritySchema,
    scoreImpact: z.number(),
    summary: z.string(),
    recommendation: z.string().optional(),
    files: z.array(z.string()).optional(),
    confidence: z.number().min(0).max(1).optional(),
});

export const OrchestratorOutputSchema = z.object({
    status: z.enum(["ok", "error"]),
    runtimeTarget: RuntimeTargetSchema,
    patch: z.string().nullable(),
    files: z.array(
        z.object({
            path: z.string().min(1),
            content: z.string(),
        }),
    ),
    guardFindings: z.array(GuardCheckResultSchema).default([]),
    notes: z.string().default(""),
    error: z
        .object({
            code: z.string(),
            message: z.string(),
            violatedRule: z.string().optional(),
        })
        .optional(),
});

export type OrchestratorOutput = z.infer<typeof OrchestratorOutputSchema>;
