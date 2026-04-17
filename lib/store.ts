import { create } from 'zustand';
import { persistence } from './persistence';
import { Project, ProjectFile, ProjectFolder } from './domain/types';
import { TEMPLATES } from './templates/templates';

function createProjectFromTemplate(templateId: string): Project {
    const template = TEMPLATES[templateId];
    const timestamp = Date.now();
    
    const files: ProjectFile[] = template.files.map((f, i) => ({
        ...f,
        id: `f-${timestamp}-${i}`,
        updatedAt: timestamp
    }));

    return {
        id: `proj-${timestamp}`,
        name: template.name,
        runtimeTarget: template.runtimeTarget,
        files,
        folders: [],
        templateId,
        deployProvider: 'none',
        deployStatus: 'not_connected',
        usage: {
            aiActionsUsed: 0,
            aiActionsLimit: 100
        },
        createdAt: timestamp,
        updatedAt: timestamp
    };
}

export const INITIAL_PROJECTS: Project[] = [
    createProjectFromTemplate("minibuilder")
];

export interface ProjectStore {
    projects: Project[];
    activeProjectId: string;
    activeFileId: string;
    setActiveProjectId: (id: string) => void;
    setActiveFileId: (id: string) => void;
    updateFileContent: (fileId: string, content: string) => void;
    addFile: (name: string, parentId?: string | null) => void;
    addFolder: (name: string, parentId?: string | null) => void;
    setProjects: (projects: Project[]) => void;
    deleteProject: (id: string) => Promise<void>;
    createNewProject: (templateId?: string) => void;
    updateProject: (id: string, updates: Partial<Project>) => void;
}

export const useStore = create<ProjectStore>((set, get) => ({
    projects: INITIAL_PROJECTS,
    activeProjectId: INITIAL_PROJECTS[0].id,
    activeFileId: INITIAL_PROJECTS[0].files[0].id,

    setActiveProjectId: (id) => {
        const state = get();
        const project = state.projects.find(p => p.id === id);
        if (project) {
            const indexFile = project.files.find(f => f.name === 'index.html');
            set({ 
                activeProjectId: id,
                activeFileId: indexFile?.id || project.files[0]?.id || ''
            });
        }
    },
    
    setActiveFileId: (id) => set({ activeFileId: id }),
    
    setProjects: (projects) => {
        set({ projects });
        const state = get();
        const currentActive = projects.find(p => p.id === state.activeProjectId);
        if (currentActive && process.env.NEXT_PUBLIC_E2E_TESTING !== 'true') {
            persistence.saveProject(currentActive).catch(console.error);
        }
    },

    updateFileContent: (fileId, content) => {
        const state = get();
        const updatedProjects = state.projects.map(p => 
            p.id === state.activeProjectId 
                ? { ...p, files: p.files.map(f => f.id === fileId ? { ...f, content, updatedAt: Date.now() } : f), updatedAt: Date.now() }
                : p
        );
        set({ projects: updatedProjects });

        const currentProj = updatedProjects.find(p => p.id === state.activeProjectId);
        if (currentProj && process.env.NEXT_PUBLIC_E2E_TESTING !== 'true') {
            if ((window as Window & typeof globalThis & { _autoSaveTimeout?: NodeJS.Timeout })._autoSaveTimeout) clearTimeout((window as Window & typeof globalThis & { _autoSaveTimeout?: NodeJS.Timeout })._autoSaveTimeout);
            (window as Window & typeof globalThis & { _autoSaveTimeout?: NodeJS.Timeout })._autoSaveTimeout = setTimeout(() => {
                persistence.saveProject(currentProj).catch(console.error);
            }, 1000);
        }
    },

    addFile: (name, parentId = null) => {
        const state = get();
        const timestamp = Date.now();
        const newFile: ProjectFile = {
            id: `f-${timestamp}`,
            name: name.split('/').pop() || name,
            path: name,
            content: '',
            language: name.split('.').pop() || 'text',
            parentId,
            updatedAt: timestamp
        };
        const updatedProjects = state.projects.map(p => 
            p.id === state.activeProjectId 
                ? { ...p, files: [...p.files, newFile], updatedAt: timestamp }
                : p
        );
        set({ projects: updatedProjects, activeFileId: newFile.id });
    },

    addFolder: (name, parentId = null) => {
        const state = get();
        const timestamp = Date.now();
        const newFolder: ProjectFolder = {
            id: `fold-${timestamp}`,
            name,
            parentId
        };
        set({ projects: state.projects.map(p => 
            p.id === state.activeProjectId 
                ? { ...p, folders: [...p.folders, newFolder], updatedAt: timestamp }
                : p
        )});
    },

    deleteProject: async (id) => {
        const state = get();
        const filtered = state.projects.filter(p => p.id !== id);
        if (filtered.length === 0) return;
        
        await persistence.deleteProject(id);
        const newActive = state.activeProjectId === id ? filtered[0] : state.projects.find(p => p.id === state.activeProjectId);
        set({ 
            projects: filtered, 
            activeProjectId: newActive?.id || filtered[0].id,
            activeFileId: newActive?.files[0]?.id || filtered[0].files[0]?.id || ''
        });
    },
    createNewProject: (templateId = "minibuilder") => {
        const newProject = createProjectFromTemplate(templateId);
        const indexFile = newProject.files.find(f => f.name === 'index.html');
        set(state => ({ 
            projects: [...state.projects, newProject],
            activeProjectId: newProject.id,
            activeFileId: indexFile?.id || newProject.files[0]?.id || ''
        }));
    },
    
    updateProject: (id, updates) => {
        const state = get();
        const updatedProjects = state.projects.map(p => 
            p.id === id ? { ...p, ...updates, updatedAt: Date.now() } : p
        );
        set({ projects: updatedProjects });

        const currentActive = updatedProjects.find(p => p.id === state.activeProjectId);
        if (currentActive && process.env.NEXT_PUBLIC_E2E_TESTING !== 'true') {
            persistence.saveProject(currentActive).catch(console.error);
        }
    }
}));

import { useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './firebase';

export function useInitFirestore() {
    useEffect(() => {
        if (process.env.NEXT_PUBLIC_E2E_TESTING === 'true') return;

        let firestoreUnsub: (() => void) | null = null;
        const authUnsub = onAuthStateChanged(auth, (user) => {
            if (firestoreUnsub) { firestoreUnsub(); firestoreUnsub = null; }
            if (user) {
                firestoreUnsub = persistence.subscribeToProjects((loadedProjects: Project[]) => {
                    if (loadedProjects.length > 0) {
                        const currentActiveId = useStore.getState().activeProjectId;
                        const hasActive = loadedProjects.find(p => p.id === currentActiveId);
                        useStore.setState({
                            projects: loadedProjects,
                            activeProjectId: hasActive ? currentActiveId : loadedProjects[0].id,
                            activeFileId: hasActive 
                                ? useStore.getState().activeFileId 
                                : loadedProjects[0].files[0]?.id || ''
                        });
                    }
                });
            }
        });

        return () => { authUnsub(); firestoreUnsub?.(); };
    }, []);
}
