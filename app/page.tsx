'use client';

import React, { useState, useEffect } from 'react';
import { PanelLeftOpen, Rocket, Mic, MicOff, Bell, BellOff, LogOut } from 'lucide-react';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

import ActivityBar from '@/components/layout/ActivityBar';
import Sidebar from '@/components/layout/Sidebar';
import CodeEditor from '@/components/editor/CodeEditor';
import DiffEditor from '@/components/editor/DiffEditor';
import LivePreview from '@/components/preview/LivePreview';
import BottomTerminal from '@/components/terminal/BottomTerminal';
import ConflictModal from '@/components/ui/ConflictModal';
import DeployModal from '@/components/ui/DeployModal';
import GuardBadge from '@/components/guard/GuardBadge';
import DeployBadge from '@/components/deploy/DeployBadge';
import TemplatePickerModal from '@/components/ui/TemplatePickerModal';

import { useInitFirestore } from '@/lib/store';
import { useRealtimeAgent } from '@/lib/hooks/useRealtimeAgent';
import { usePushNotifications } from '@/lib/hooks/usePushNotifications';
import { useWorkspace } from '@/lib/hooks/useWorkspace';
import { useProjectFiles } from '@/lib/hooks/useProjectFiles';
import { useAiBuild } from '@/lib/hooks/useAiBuild';
import { useGuard } from '@/lib/hooks/useGuard';
import { useDeployState } from '@/lib/hooks/useDeployState';
import { ProjectFile } from '@/lib/domain/types';

export default function Home() {
    const router = useRouter();
    const [user, setUser] = useState<User | null>(null);
    const [authLoading, setAuthLoading] = useState(process.env.NEXT_PUBLIC_E2E_TESTING !== 'true');
    const [inputValue, setInputValue] = useState('');

    // Auth Initialization
    useEffect(() => {
        if (process.env.NEXT_PUBLIC_E2E_TESTING === 'true') {
            return;
        }
        const unsub = onAuthStateChanged(auth, (u) => {
            setUser(u);
            setAuthLoading(false);
            if (!u) router.replace('/login');
        });
        return () => unsub();
    }, [router]);

    // Data Subscription
    useInitFirestore();

    // Modular Hooks
    const workspace = useWorkspace();
    const { 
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
        addFolder
    } = useProjectFiles();

    const ai = useAiBuild();
    const guard = useGuard();
    const deployState = useDeployState();
    
    // Voice & Notifications
    const realtimeAgent = useRealtimeAgent();
    const { permission: notifPermission, requestPermission } = usePushNotifications();

    // Console Log Interception
    useEffect(() => {
        const handleMessage = (event: MessageEvent) => {
            if (event.data && event.data.type === 'PREVIEW_LOG') {
                const level = event.data.level === 'error' ? '❌ ' : '';
                ai.addLog(`${level}[Preview] ${event.data.data}`);
            }
        };
        window.addEventListener('message', handleMessage);
        return () => window.removeEventListener('message', handleMessage);
    }, [ai]);

    if (authLoading) {
        return (
            <div className="flex h-screen w-full bg-[#09090b] items-center justify-center">
                <div className="w-7 h-7 border-2 border-[#27272a] border-t-indigo-500 rounded-full animate-spin" />
            </div>
        );
    }
    if (!user && process.env.NEXT_PUBLIC_E2E_TESTING !== 'true') return null;

    return (
        <div className="flex h-screen w-full bg-[#09090b] text-[#f4f4f5] font-sans overflow-hidden selection:bg-indigo-500/30">
            <ActivityBar 
                activeTab={workspace.activeTab} 
                setActiveTab={workspace.setActiveTab} 
                sidebarOpen={workspace.sidebarOpen} 
                setSidebarOpen={workspace.setSidebarOpen}
                isStreaming={ai.isStreaming}
            />

            {workspace.sidebarOpen && (
                <Sidebar 
                    activeTab={workspace.activeTab}
                    activeProject={activeProject}
                    activeFileId={activeFileId}
                    setActiveFileId={setActiveFileId}
                    setSidebarOpen={workspace.setSidebarOpen}
                    projects={projects}
                    setActiveProjectId={setActiveProjectId}
                    deleteProject={deleteProject}
                    createNewProject={createNewProject}
                    createNewFile={(name, parentId = null) => name && addFile(name, parentId)}
                    createNewFolder={(name, parentId = null) => name && addFolder(name, parentId)}
                    messages={ai.messages}
                    inputValue={inputValue}
                    setInputValue={setInputValue}
                    handleChatSubmit={() => {
                        ai.handleChatSubmit(inputValue, user);
                        setInputValue('');
                    }}
                    isStreaming={ai.isStreaming}
                    pendingChangesCount={ai.pendingChanges?.files.length || 0}
                    applyPendingChanges={() => {
                        const success = ai.applyPendingChanges();
                        if (success) {
                            // Onboarding logic: auto-open preview on first apply in a project
                            if (activeProject?.usage?.aiActionsUsed === 0) {
                                workspace.setActiveTabPanel('preview');
                            }
                        }
                    }}
                    discardPendingChanges={ai.discardPendingChanges}
                    guardReport={guard.report}
                    isTemplatePickerOpen={workspace.isTemplatePickerOpen}
                    setIsTemplatePickerOpen={workspace.setIsTemplatePickerOpen}
                />
            )}

            <main className="flex-1 flex flex-col relative min-w-0 bg-[#09090b]">
                <header className="h-12 flex items-center justify-between border-b border-[#27272a] bg-[#09090b] px-2 shrink-0">
                    <div className="flex items-center gap-1 h-full overflow-x-auto no-scrollbar">
                        {!workspace.sidebarOpen && (
                            <button onClick={() => workspace.setSidebarOpen(true)} className="p-2 text-[#a1a1aa] hover:text-white mr-2">
                                <PanelLeftOpen size={16} />
                            </button>
                        )}
                        {activeProject.files.map(file => (
                            <div 
                                key={file.id} 
                                onClick={() => setActiveFileId(file.id)}
                                className={`h-full flex items-center gap-2 px-4 text-sm cursor-pointer border-r border-[#27272a] transition-colors ${activeFileId === file.id ? 'bg-[#18181b] text-indigo-400 border-t-2 border-t-indigo-500' : 'bg-transparent text-[#a1a1aa] hover:bg-[#18181b] border-t-2 border-t-transparent'}`}
                            >
                                {file.name}
                            </div>
                        ))}
                    </div>

                    <div className="flex items-center gap-3 pr-4">
                        <GuardBadge 
                            score={guard.score} 
                            criticalCount={guard.report?.criticalCount ?? 0}
                            warningCount={guard.report?.warningCount ?? 0}
                            onClick={() => workspace.setActiveTab('guard')}
                        />
                        <div className="flex bg-[#18181b] rounded-md p-0.5 border border-[#27272a]">
                            <button onClick={() => workspace.setActiveTabPanel('editor')} className={`px-3 py-1 text-xs font-medium rounded-sm transition-all ${workspace.activeTabPanel === 'editor' ? 'bg-[#27272a] text-white shadow' : 'text-[#a1a1aa] hover:text-white'}`}>Editor</button>
                            <button onClick={() => workspace.setActiveTabPanel('preview')} className={`px-3 py-1 text-xs font-medium rounded-sm transition-all ${workspace.activeTabPanel === 'preview' ? 'bg-[#27272a] text-white shadow' : 'text-[#a1a1aa] hover:text-white'}`}>Preview</button>
                        </div>
                        <button 
                            onClick={realtimeAgent.isActive ? realtimeAgent.stopSession : realtimeAgent.startSession}
                            data-testid="voice-btn"
                            className={`${realtimeAgent.isActive ? 'bg-red-500/10 text-red-400 hover:bg-red-500/20 border-red-500/50' : 'bg-[#18181b] hover:bg-[#27272a] text-[#a1a1aa] hover:text-white border-[#27272a]'} text-xs font-bold px-3 py-1.5 rounded-md flex items-center gap-2 transition-all border active:scale-95`}
                        >
                            {realtimeAgent.isActive ? <MicOff size={14} className="animate-pulse" /> : <Mic size={14} />}
                            {realtimeAgent.isActive ? 'Stop Voice' : 'Live Voice'}
                        </button>
                        <button 
                            onClick={notifPermission === 'granted' ? undefined : requestPermission}
                            className={`${notifPermission === 'granted' ? 'text-indigo-400 bg-indigo-500/10 border-indigo-500/30' : 'text-[#a1a1aa] hover:text-white bg-[#18181b] border-[#27272a]'} text-xs px-2.5 py-1.5 rounded-md flex items-center gap-1.5 transition-all border active:scale-95`}
                        >
                            {notifPermission === 'granted' ? <Bell size={14} /> : <BellOff size={14} />}
                        </button>
                        <button
                            onClick={() => workspace.setIsDeployModalOpen(true)}
                            data-testid="deploy-btn"
                            className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-4 py-1.5 rounded-md flex items-center gap-2 transition-all shadow-lg shadow-indigo-500/10 active:scale-95"
                        >
                            <Rocket size={14} /> Deploy
                        </button>
                        <DeployBadge 
                            status={deployState.status} 
                            url={deployState.url} 
                            onClick={() => workspace.setIsDeployModalOpen(true)}
                        />
                        {user && (
                            <div className="flex items-center gap-2 pl-2 border-l border-[#27272a]">
                                {user.photoURL && (
                                    <Image src={user.photoURL} alt="avatar" width={24} height={24} className="rounded-full" />
                                )}
                                <span className="text-xs text-[#a1a1aa] hidden sm:block max-w-[100px] truncate">
                                    {user.displayName || user.email}
                                </span>
                                <button
                                    onClick={() => signOut(auth)}
                                    title="Sign out"
                                    className="p-1.5 text-[#71717a] hover:text-white hover:bg-[#27272a] rounded-md transition-all"
                                >
                                    <LogOut size={13} />
                                </button>
                            </div>
                        )}
                    </div>
                </header>

                <div className="flex-1 flex overflow-hidden">
                    {workspace.activeTabPanel === 'editor' && (
                        ai.pendingChanges?.files.find(f => f.id === activeFileId) ? (
                            <DiffEditor 
                                originalContent={activeFile?.content || ''}
                                modifiedContent={ai.pendingChanges.files.find(f => f.id === activeFileId)?.content || ''}
                                language={activeFile?.language || 'text'}
                                fileName={activeFile?.name || ''}
                            />
                        ) : (
                            <CodeEditor activeFile={activeFile as ProjectFile} updateFileContent={handleUpdateFile} />
                        )
                    )}
                    {workspace.activeTabPanel === 'preview' && (
                        <LivePreview files={activeProject.files as ProjectFile[]} />
                    )}
                </div>

                <BottomTerminal logs={ai.logs} />
            </main>

            <ConflictModal 
                isOpen={workspace.isConflictModalOpen}
                onClose={() => workspace.setIsConflictModalOpen(false)}
                onResolve={() => workspace.setIsConflictModalOpen(false)} 
                fileName="" userContent="" aiContent=""
            />

            <TemplatePickerModal 
                isOpen={workspace.isTemplatePickerOpen}
                onClose={() => workspace.setIsTemplatePickerOpen(false)}
                onSelect={(templateId) => {
                    createNewProject(templateId);
                    workspace.setActiveTab('explorer');
                    workspace.setActiveTabPanel('preview');
                }}
            />

            <DeployModal 
                isOpen={workspace.isDeployModalOpen}
                onClose={() => workspace.setIsDeployModalOpen(false)}
                projectName={activeProject.name}
            />
        </div>
    );
}
