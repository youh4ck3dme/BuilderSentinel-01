import { useStore } from '@/lib/store';
import { exportProjectAsZip } from '@/lib/export';

export function useProjectFiles() {
    const { 
        projects, 
        activeProjectId, 
        activeFileId, 
        setActiveFileId, 
        updateFileContent,
        addFile,
        addFolder,
        deleteProject,
        createNewProject,
        setActiveProjectId
    } = useStore();

    const activeProject = projects.find(p => p.id === activeProjectId) || projects[0];
    const activeFile = activeProject?.files.find(f => f.id === activeFileId);

    const handleUpdateFile = (content: string) => {
        if (activeFileId) updateFileContent(activeFileId, content);
    };

    const handleExportZip = async () => {
        if (activeProject) {
            await exportProjectAsZip(activeProject);
        }
    };

    return {
        activeProject,
        activeFile,
        activeFileId,
        setActiveFileId,
        handleUpdateFile,
        projects,
        setActiveProjectId,
        deleteProject,
        createNewProject,
        addFile,
        addFolder,
        handleExportZip
    };
}
