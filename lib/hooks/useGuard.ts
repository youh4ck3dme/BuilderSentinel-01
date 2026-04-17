import { useEffect, useMemo } from 'react';
import { useStore } from '@/lib/store';
import { runGuardEngine } from '@/lib/guard/engine';

export function useGuard() {
    const { projects, activeProjectId, updateProject } = useStore();
    
    const activeProject = useMemo(() => 
        projects.find(p => p.id === activeProjectId) || projects[0],
    [projects, activeProjectId]);

    // Derived report
    const report = activeProject?.guardReport;

    const refreshGuard = () => {
        if (!activeProject) return;
        
        const newReport = runGuardEngine(activeProject);
        
        // Only update if score or critical count changed to avoid infinite loops
        if (newReport.score !== report?.score || 
            newReport.criticalCount !== report?.criticalCount ||
            newReport.findings.length !== report?.findings.length) {
            
            updateProject(activeProject.id, {
                guardReport: newReport,
                updatedAt: Date.now()
            });
        }
    };

    // Auto-refresh when files change or deploy state changes
    useEffect(() => {
        const timeout = setTimeout(refreshGuard, 1000); // Debounce
        return () => clearTimeout(timeout);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeProject?.files, activeProject?.id, activeProject?.deployProvider, activeProject?.deployStatus]);

    return {
        report,
        refreshGuard,
        score: report?.score ?? 100,
        findings: report?.findings ?? [],
        topBlockers: report?.topBlockers ?? []
    };
}
