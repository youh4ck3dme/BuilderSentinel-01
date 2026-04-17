import { useState, useRef } from 'react';
import { useStore } from '@/lib/store';
import { processAiResponseJson } from '@/lib/parser';
import { ProjectFile } from '@/lib/domain/types';
import { User } from 'firebase/auth';

export function useAiBuild() {
    const { activeProjectId, projects } = useStore();
    const activeProject = projects.find(p => p.id === activeProjectId) || projects[0];
    
    const [isStreaming, setIsStreaming] = useState(false);
    const [messages, setMessages] = useState<{ role: string; text: string; type: string }[]>([]);
    const [pendingChanges, setPendingChanges] = useState<{ projectId: string; files: ProjectFile[] } | null>(null);
    const [logs, setLogs] = useState<string[]>([]);
    
    const snapshotRef = useRef<ProjectFile[]>([]);

    const addLog = (msg: string) => setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);

    const handleChatSubmit = async (inputValue: string, user: User | null) => {
        if (!inputValue.trim() || isStreaming) return;
        
        setMessages(prev => [...prev, { role: 'user', text: inputValue, type: 'message' }]);
        setIsStreaming(true);
        addLog(`Sentinel is thinking about: "${inputValue.substring(0, 30)}..."`);

        snapshotRef.current = activeProject.files.map(f => ({...f}));

        try {
            const idToken = user ? await user.getIdToken() : null;

            const response = await fetch('/api/chat/stream', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...(idToken ? { 'Authorization': `Bearer ${idToken}` } : {})
                },
                body: JSON.stringify({
                    prompt: inputValue,
                    files: activeProject.files,
                    projectId: activeProjectId,
                    runtimeTarget: activeProject.runtimeTarget
                })
            });

            if (!response.ok) {
                const errBody = await response.json().catch(() => ({}));
                throw new Error(errBody.error || `HTTP ${response.status}`);
            }
            
            const reader = response.body?.getReader();
            const decoder = new TextDecoder("utf-8");
            let fullText = "";

            if (reader) {
                while (true) {
                    const { done, value } = await reader.read();
                    if (done) break;
                    
                    const chunk = decoder.decode(value);
                    const lines = chunk.split('\n');
                    
                    for (const line of lines) {
                        if (line.startsWith('data: ')) {
                            const dataStr = line.substring(6).trim();
                            if (dataStr === '[DONE]') break;
                            try {
                                const parsed = JSON.parse(dataStr);
                                if (parsed.text) fullText += parsed.text;
                            } catch {}
                        }
                    }
                }
            }

            if (fullText) {
                const result = processAiResponseJson(fullText, activeProject.files, snapshotRef.current, activeProject.runtimeTarget);
                
                if (result.validationErrors && result.validationErrors.length > 0) {
                    setMessages(prev => [...prev, { 
                        role: 'assistant', 
                        text: `### ⚠️ Generated changes are not compatible with this template/runtime.\n\n<details>\n<summary>Technical Details</summary>\n\n${result.validationErrors?.join('\n')}\n</details>\n\n**Suggested Fix:** Please refine your prompt to be more specific or try a different approach that respects the ${activeProject.runtimeTarget} constraints.`, 
                        type: 'error' 
                    }]);
                    addLog('❌ Validation failed for AI suggestions.');
                    return;
                }

                setPendingChanges({
                    projectId: activeProjectId,
                    files: result.updatedFiles
                });

                if (result.touchedFiles.length > 0) {
                    result.touchedFiles.forEach(addLog);
                }

                let assistantText = 'I have prepared improvements for your project. Review the changes in the sidebar.';
                
                if (result.guardFindings && result.guardFindings.length > 0) {
                    const criticals = result.guardFindings.filter(f => f.severity === 'critical');
                    const warnings = result.guardFindings.filter(f => f.severity === 'warning');
                    
                    if (criticals.length > 0 || warnings.length > 0) {
                        assistantText += `\n\n### 🛡️ Guard Audit Findings\nSentinel Guard detected **${criticals.length} critical** and **${warnings.length} warning** issues in these changes. Please review the Security tab for details.`;
                    }
                }

                setMessages(prev => [...prev, { 
                    role: 'assistant', 
                    text: assistantText, 
                    type: 'message' 
                }]);
            }
        } catch (err: unknown) {
            const errorMsg = err instanceof Error ? err.message : String(err);
            addLog(`Error: ${errorMsg}`);
            setMessages(prev => [...prev, { 
                role: 'assistant', 
                text: `Error: ${errorMsg}`, 
                type: 'error' 
            }]);
        } finally {
            setIsStreaming(false);
        }
    };

    const applyPendingChanges = () => {
        if (!pendingChanges) return;
        const { setProjects, projects, updateProject } = useStore.getState();
        const updated = projects.map(p => p.id === pendingChanges.projectId ? { ...p, files: pendingChanges.files } : p);
        
        // Background refresh is naturally handled by Next.js re-renders when projects state changes
        setProjects(updated);
        
        // Update aiActionsUsed to track onboarding
        const project = projects.find(p => p.id === pendingChanges.projectId);
        if (project && project.usage) {
            updateProject(project.id, { 
                usage: { ...project.usage, aiActionsUsed: project.usage.aiActionsUsed + 1 } 
            });
        }

        setPendingChanges(null);
        addLog('✅ Changes applied to workspace. Preview updated in background.');
        return true; // Signal success
    };

    const discardPendingChanges = () => {
        setPendingChanges(null);
        addLog('❌ AI suggestions discarded.');
    };

    return {
        isStreaming,
        messages,
        setMessages,
        logs,
        addLog,
        handleChatSubmit,
        pendingChanges,
        applyPendingChanges,
        discardPendingChanges
    };
}
