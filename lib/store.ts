'use client';

import { useState, useEffect } from 'react';

export interface ProjectFile {
    id: string;
    name: string;
    content: string;
    language: string;
}

export interface Project {
    id: string;
    name: string;
    files: ProjectFile[];
}

export const INITIAL_PROJECTS: Project[] = [
    {
        id: 'proj-1',
        name: 'Sentinel Dashboard',
        files: [
            { id: '1', name: 'index.html', content: '<div class="app-container">\n  <header>\n    <h1>Sentinel Pro</h1>\n    <p>AI-Powered Workspace</p>\n  </header>\n  <main>\n    <div class="card">\n      <h3>Status</h3>\n      <div class="status-indicator online">Online</div>\n    </div>\n  </main>\n</div>', language: 'html' },
            { id: '2', name: 'styles.css', content: ':root { --bg: #09090b; --surface: #18181b; --primary: #6366f1; --text: #f4f4f5; }\nbody { background: var(--bg); color: var(--text); font-family: system-ui, sans-serif; margin: 0; padding: 2rem; }\n.app-container { max-width: 800px; margin: 0 auto; }\nheader { margin-bottom: 2rem; text-align: center; }\n.card { background: var(--surface); padding: 1.5rem; border-radius: 12px; border: 1px solid #27272a; }\n.status-indicator { display: inline-flex; align-items: center; gap: 0.5rem; font-weight: 500; }\n.online::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: #22c55e; }', language: 'css' },
            { id: '3', name: 'main.js', content: 'console.log("Sentinel Pro Initialized.");\n\n// TODO: Add interactivity here', language: 'javascript' }
        ]
    }
];

export function useProjectStore() {
    const [projects, setProjects] = useState<Project[]>(INITIAL_PROJECTS);
    const [activeProjectId, setActiveProjectId] = useState('proj-1');
    const [activeFileId, setActiveFileId] = useState('1');

    const activeProject = projects.find(p => p.id === activeProjectId) || projects[0];
    const activeFile = activeProject.files.find(f => f.id === activeFileId) || activeProject.files[0];

    const updateFileContent = (fileId: string, content: string) => {
        setProjects(prev => prev.map(p => 
            p.id === activeProjectId 
                ? { ...p, files: p.files.map(f => f.id === fileId ? { ...f, content } : f) }
                : p
        ));
    };

    const addFile = (name: string) => {
        const newFile: ProjectFile = {
            id: `f-${Date.now()}`,
            name,
            content: '',
            language: name.split('.').pop() || 'text'
        };
        setProjects(prev => prev.map(p => 
            p.id === activeProjectId 
                ? { ...p, files: [...p.files, newFile] }
                : p
        ));
        setActiveFileId(newFile.id);
    };

    return {
        projects,
        activeProjectId,
        setActiveProjectId,
        activeFileId,
        setActiveFileId,
        activeProject,
        activeFile,
        updateFileContent,
        addFile,
        setProjects
    };
}
