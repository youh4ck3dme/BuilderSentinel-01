import { OrchestratorOutput } from './ai/orchestrator-schema';
import { GuardCheckResult, RuntimeTarget } from './domain/types';
import { ProjectFile } from './domain/types';
import { validateOrchestratorOutput } from './ai/validate-orchestrator-output';

export interface ParseResult {
    updatedFiles: ProjectFile[];
    touchedFiles: string[];
    conflicts: {
        fileName: string;
        userContent: string;
        aiContent: string;
        fileId: string;
    }[];
    guardFindings: GuardCheckResult[];
    validationErrors?: string[];
}

/**
 * Parsuje JSON výstup z AI Orchestratora a pripravuje zmeny pre workspace.
 */
export function processAiResponseJson(
    jsonText: string,
    currentFiles: ProjectFile[],
    snapshotFiles: ProjectFile[],
    runtimeTarget: RuntimeTarget
): ParseResult {
    const touchedFiles: string[] = [];
    const conflicts: ParseResult['conflicts'] = [];
    
    let parsed: OrchestratorOutput;
    try {
        const raw = JSON.parse(jsonText);
        const validation = validateOrchestratorOutput(raw, runtimeTarget);
        
        if (!validation.valid) {
            return {
                updatedFiles: currentFiles,
                touchedFiles: [],
                conflicts: [],
                guardFindings: [],
                validationErrors: validation.errors.map(e => `[${e.file}] ${e.reason}`)
            };
        }
        
        parsed = validation.output;
    } catch (e) {
        throw new Error(`Failed to parse AI response: ${e instanceof Error ? e.message : 'Invalid JSON'}`);
    }

    const updatedFiles = [...currentFiles];

    parsed.files.forEach(aiFile => {
        const existingIdx = updatedFiles.findIndex(f => f.path === aiFile.path || f.name === aiFile.path);
        
        if (existingIdx !== -1) {
            const currentFile = updatedFiles[existingIdx];
            const originalFile = snapshotFiles.find(f => f.id === currentFile.id);

            // Conflict detection
            if (originalFile && currentFile.content !== originalFile.content && currentFile.content !== aiFile.content) {
                conflicts.push({
                    fileName: aiFile.path,
                    userContent: currentFile.content,
                    aiContent: aiFile.content,
                    fileId: currentFile.id,
                });
                touchedFiles.push(`⚠️ Conflict in ${aiFile.path}`);
            } else {
                updatedFiles[existingIdx] = { 
                    ...currentFile, 
                    content: aiFile.content,
                    updatedAt: Date.now() 
                };
                touchedFiles.push(`Modified: ${aiFile.path}`);
            }
        } else {
            // New file
            const newFile: ProjectFile = {
                id: `f-${Date.now()}-${Math.random().toString(36).substring(7)}`,
                name: aiFile.path.split('/').pop() || aiFile.path,
                path: aiFile.path,
                content: aiFile.content,
                language: aiFile.path.split('.').pop() || 'text',
                parentId: null,
                updatedAt: Date.now()
            };
            updatedFiles.push(newFile);
            touchedFiles.push(`Created: ${aiFile.path}`);
        }
    });

    return {
        updatedFiles,
        touchedFiles,
        conflicts,
        guardFindings: parsed.guardFindings || []
    };
}
