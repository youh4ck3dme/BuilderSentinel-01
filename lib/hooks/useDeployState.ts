import { useStore } from '@/lib/store';
import { useMemo } from 'react';
import { DeployProvider, DeployStatus, DeploymentRecord, Project } from '@/lib/domain/types';

export function useDeployState() {
    const { projects, activeProjectId, updateProject } = useStore();

    const activeProject = useMemo(() => 
        projects.find(p => p.id === activeProjectId) || projects[0],
    [projects, activeProjectId]);

    const setProvider = (provider: DeployProvider) => {
        if (!activeProject) return;
        updateProject(activeProject.id, { 
            deployProvider: provider,
            deployStatus: provider === 'none' ? 'not_connected' : 'ready'
        });
    };

    const updateStatus = (status: DeployStatus, url?: string, errorMessage?: string, record?: DeploymentRecord) => {
        if (!activeProject) return;
        
        const updates: Partial<Project> = { deployStatus: status };
        if (url !== undefined) updates.deploymentUrl = url;
        
        if (record) {
            updates.deploymentHistory = [
                record,
                ...(activeProject.deploymentHistory || []).filter(r => r.id !== record.id)
            ];
        }

        updateProject(activeProject.id, updates);
    };

    const triggerDeploy = async () => {
        if (!activeProject) return;
        
        try {
            updateStatus('building');
            const res = await fetch('/api/deploy', {
                method: 'POST',
                body: JSON.stringify({ project: activeProject })
            });

            if (!res.ok) throw new Error(await res.text());
            
            const data = await res.json();
            // Start polling if it's building
            if (data.status === 'building') {
                 pollDeployStatus(data.deploymentId);
            } else {
                 // Immediate terminal sync (edge case)
                 const finalRes = await fetch(`/api/deploy/status?projectId=${activeProject.id}&deploymentId=${data.deploymentId}`);
                 if (finalRes.ok) {
                     const r: DeploymentRecord = await finalRes.json();
                     updateStatus(r.status, r.url, r.errorMessage, r);
                 }
            }
        } catch (e: unknown) {
            updateStatus('failed', undefined, e instanceof Error ? e.message : 'Unknown error');
        }
    };

    const pollDeployStatus = (deploymentId: string) => {
        let attempts = 0;
        const interval = setInterval(async () => {
            attempts++;
            if (attempts > 60) { // Timeout after 5 mins (5s * 60)
                clearInterval(interval);
                updateStatus('failed', undefined, 'Deployment polling timed out');
                return;
            }

            try {
                const res = await fetch(`/api/deploy/status?projectId=${activeProject?.id}&deploymentId=${deploymentId}`);
                if (!res.ok) return;

                const record: DeploymentRecord = await res.json();
                
                if (record.jobStatus !== 'building') {
                    clearInterval(interval);
                    updateStatus(record.status, record.url, record.errorMessage, record);
                }
            } catch (e) {
                console.error('Polling error', e);
            }
        }, 5000);
    };

    return {
        provider: activeProject?.deployProvider ?? 'none',
        status: activeProject?.deployStatus ?? 'not_connected',
        url: activeProject?.deploymentUrl,
        history: activeProject?.deploymentHistory || [],
        setProvider,
        updateStatus,
        triggerDeploy,
        activeProject
    };
}
