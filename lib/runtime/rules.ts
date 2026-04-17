import type { RuntimeTarget } from "@/lib/domain/types";

export type RuntimeRule = {
    allowedFiles?: string[];
    forbiddenPathPatterns: RegExp[];
    forbiddenContentPatterns: RegExp[];
};

export const RUNTIME_RULES: Record<RuntimeTarget, RuntimeRule> = {
    "plain-preview": {
        allowedFiles: ["index.html", "styles.css", "main.js"],
        forbiddenPathPatterns: [
            /^pages\//,
            /^app\//,
            /^components\//,
            /^src\//,
            /package\.json$/,
            /next\.config\./,
            /tsconfig\.json$/,
        ],
        forbiddenContentPatterns: [
            /\bimport\s.+from\s+['"]/,
            /\bexport\s+(default|const|function|class|\{)/,
            /<script\s+type=["']module["']/i,
            /\bReact\b/,
            /\bNext\b/,
            /jsx/i,
        ],
    },

    "react-preview": {
        forbiddenPathPatterns: [
            /^pages\//,
            /^app\//,
            /next\.config\./,
        ],
        forbiddenContentPatterns: [],
    },

    "nextjs-project": {
        forbiddenPathPatterns: [],
        forbiddenContentPatterns: [],
    },
};
