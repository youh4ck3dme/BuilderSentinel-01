'use client';

import React from 'react';
import { 
    Plus, 
    FolderPlus, 
    PanelLeftClose, 
    Folder, 
    File, 
    Trash2,
    FileCode,
    Sparkles,
    SendHorizonal
} from 'lucide-react';
import { Project, GuardReport } from '@/lib/domain/types';
import { motion, AnimatePresence } from 'framer-motion';
import GuardTab from '@/components/guard/GuardTab';

interface SidebarProps {
    activeTab: string;
    activeProject: Project;
    activeFileId: string;
    setActiveFileId: (id: string) => void;
    setSidebarOpen: (open: boolean) => void;
    projects: Project[];
    setActiveProjectId: (id: string) => void;
    deleteProject: (id: string) => void;
    createNewProject: () => void;
    createNewFile: (name: string, parentId?: string | null) => void;
    createNewFolder: (name: string, parentId?: string | null) => void;
    messages: { role: string; text: string; type: string }[];
    inputValue: string;
    setInputValue: (val: string) => void;
    handleChatSubmit: () => void;
    isStreaming: boolean;
    pendingChangesCount: number;
    applyPendingChanges: () => void;
    discardPendingChanges: () => void;
    guardReport?: GuardReport;
    isTemplatePickerOpen: boolean;
    setIsTemplatePickerOpen: (open: boolean) => void;
}

export default function Sidebar({
    activeTab,
    activeProject,
    activeFileId,
    setActiveFileId,
    setSidebarOpen,
    projects,
    setActiveProjectId,
    deleteProject,
    createNewFile,
    createNewFolder,
    messages,
    inputValue,
    setInputValue,
    handleChatSubmit,
    isStreaming,
    pendingChangesCount,
    applyPendingChanges,
    discardPendingChanges,
    guardReport,
    setIsTemplatePickerOpen
}: SidebarProps) {
    const [expandedFolders, setExpandedFolders] = React.useState<Record<string, boolean>>({});
    const [createState, setCreateState] = React.useState<{ type: 'file' | 'folder' | null; parentId: string | null }>({ type: null, parentId: null });
    const [newName, setNewName] = React.useState('');

    const handleCreateSubmit = () => {
        if (!newName.trim()) {
            setCreateState({ type: null, parentId: null });
            setNewName('');
            return;
        }

        if (createState.type === 'file') {
            createNewFile(newName, createState.parentId);
        } else if (createState.type === 'folder') {
            createNewFolder(newName, createState.parentId);
        }

        setCreateState({ type: null, parentId: null });
        setNewName('');
    };

    const toggleFolder = (id: string) => {
        setExpandedFolders(prev => ({ ...prev, [id]: !prev[id] }));
    };

    const renderExplorerNode = (parentId: string | null = null, depth = 0) => {
        const folders = activeProject.folders.filter(f => f.parentId === parentId);
        const files = activeProject.files.filter(f => f.parentId === parentId);

        return (
            <>
                {folders.map(folder => (
                    <div key={folder.id}>
                        <div 
                            onClick={() => toggleFolder(folder.id)}
                            className="flex items-center gap-2 px-4 py-1.5 text-sm cursor-pointer hover:bg-[#27272a]/50 text-[#d4d4d8] group"
                            style={{ paddingLeft: `${(depth + 1) * 1.25}rem` }}
                        >
                            <Folder size={14} className={expandedFolders[folder.id] ? 'text-indigo-400' : 'text-[#71717a]'} />
                            <span className="flex-1 truncate">{folder.name}</span>
                            <div className="hidden group-hover:flex gap-1">
                                <button onClick={(e) => { e.stopPropagation(); setCreateState({ type: 'file', parentId: folder.id }); setExpandedFolders(prev => ({ ...prev, [folder.id]: true })); }} data-testid="new-file-folder-btn" className="p-0.5 hover:text-white"><Plus size={12} /></button>
                                <button onClick={(e) => { e.stopPropagation(); setCreateState({ type: 'folder', parentId: folder.id }); setExpandedFolders(prev => ({ ...prev, [folder.id]: true })); }} data-testid="new-folder-folder-btn" className="p-0.5 hover:text-white"><FolderPlus size={12} /></button>
                            </div>
                        </div>
                        {expandedFolders[folder.id] && (
                            <div className="ml-1 items-stretch">
                                {createState.type && createState.parentId === folder.id && (
                                    <div className="flex items-center gap-2 px-3 py-1 pl-6">
                                        {createState.type === 'file' ? <FileCode size={14} className="text-indigo-400" /> : <Folder size={14} className="text-indigo-400" />}
                                        <input 
                                            autoFocus
                                            value={newName}
                                            onChange={e => setNewName(e.target.value)}
                                            onKeyDown={e => {
                                                if (e.key === 'Enter') handleCreateSubmit();
                                                if (e.key === 'Escape') setCreateState({ type: null, parentId: null });
                                            }}
                                            data-testid="inline-create-input"
                                            className="bg-transparent border-none outline-none text-xs w-full text-white"
                                        />
                                    </div>
                                )}
                                {renderExplorerNode(folder.id, depth + 1)}
                            </div>
                        )}
                    </div>
                ))}
                {files.map(file => (
                    <div 
                        key={file.id} 
                        onClick={() => setActiveFileId(file.id)}
                        className={`flex items-center gap-2 px-4 py-1.5 text-sm cursor-pointer border-l-2 transition-colors ${activeFileId === file.id ? 'border-indigo-500 bg-indigo-500/10 text-indigo-300' : 'border-transparent text-[#d4d4d8] hover:bg-[#27272a]/50'}`}
                        style={{ paddingLeft: `${(depth + 1) * 1.25}rem` }}
                    >
                        <File size={14} className={file.name.endsWith('.html') ? 'text-orange-400' : file.name.endsWith('.css') ? 'text-blue-400' : 'text-yellow-400'} />
                        <span className="truncate">{file.name}</span>
                    </div>
                ))}
            </>
        );
    };

    return (
        <section className="w-72 flex flex-col border-r border-[#27272a] bg-[#121214] shrink-0 animate-in slide-in-from-left-4 duration-200">
            <header className="h-12 flex items-center px-4 border-b border-[#27272a] justify-between">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-[#a1a1aa]">
                    {activeTab === 'explorer' && 'Explorer'}
                    {activeTab === 'chat' && 'Sentinel AI'}
                    {activeTab === 'history' && 'Workspace History'}
                    {activeTab === 'guard' && 'Security Audit'}
                </h2>
                <div className="flex gap-2">
                    {activeTab === 'explorer' && (
                        <>
                            <button onClick={() => setCreateState({ type: 'file', parentId: null })} title="New File" data-testid="new-file-btn" className="text-[#a1a1aa] hover:text-white"><Plus size={16} /></button>
                            <button onClick={() => setCreateState({ type: 'folder', parentId: null })} title="New Folder" className="text-[#a1a1aa] hover:text-white"><FolderPlus size={16} /></button>
                        </>
                    )}
                    {activeTab === 'history' && <button onClick={() => setIsTemplatePickerOpen(true)} className="text-[#a1a1aa] hover:text-white"><FolderPlus size={16} /></button>}
                    <button onClick={() => setSidebarOpen(false)} className="text-[#a1a1aa] hover:text-white"><PanelLeftClose size={16} /></button>
                </div>
            </header>

            {/* Pending Changes Review Bar */}
            <AnimatePresence>
                {pendingChangesCount > 0 && (
                    <motion.div 
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="bg-indigo-500/10 border-b border-indigo-500/20 overflow-hidden"
                    >
                        <div className="p-3 space-y-2">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2 text-[10px] font-bold text-indigo-400 uppercase tracking-tighter">
                                    <Sparkles size={12} className="animate-pulse" /> AI Suggested Changes
                                </div>
                                <span className="bg-indigo-500/20 text-indigo-300 px-1.5 py-0.5 rounded text-[9px] font-mono">
                                    {pendingChangesCount} Files
                                </span>
                            </div>
                            <div className="text-[11px] text-[#a1a1aa] leading-snug">
                                Review the generated modifications below and apply them to your workspace.
                            </div>
                            {guardReport && (guardReport.criticalCount > 0 || guardReport.warningCount > 0) && (
                                <div className="text-[10px] text-orange-400 font-medium flex items-center gap-1.5 bg-orange-400/5 p-1 rounded">
                                    ⚠️ Issues detected in this build. Check Security tab.
                                </div>
                            )}
                            <div className="flex gap-2 pt-1">
                                <button 
                                    onClick={applyPendingChanges}
                                    data-testid="ai-apply-btn"
                                    className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-bold py-1.5 rounded transition-colors"
                                >
                                    Apply
                                </button>
                                <button 
                                    onClick={discardPendingChanges}
                                    data-testid="ai-discard-btn"
                                    className="flex-1 bg-[#27272a] hover:bg-[#3f3f46] text-[#a1a1aa] text-[10px] font-bold py-1.5 rounded transition-colors"
                                >
                                    Discard
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {activeTab === 'explorer' && (
                <div className="flex-1 overflow-y-auto py-2 custom-scrollbar">
                    <div className="px-4 py-2 text-[10px] font-bold text-[#71717a] uppercase tracking-wider flex items-center gap-2">
                        <Folder size={12} /> {activeProject.name}
                    </div>
                    <div className="mt-1">
                        {createState.type && createState.parentId === null && (
                            <div className="flex items-center gap-2 px-6 py-1">
                                {createState.type === 'file' ? <FileCode size={14} className="text-indigo-400" /> : <Folder size={14} className="text-indigo-400" />}
                                <input 
                                    autoFocus
                                    value={newName}
                                    onChange={e => setNewName(e.target.value)}
                                    onKeyDown={e => {
                                        if (e.key === 'Enter') handleCreateSubmit();
                                        if (e.key === 'Escape') setCreateState({ type: null, parentId: null });
                                    }}
                                    data-testid="inline-create-input"
                                    className="bg-transparent border-none outline-none text-xs w-full text-white"
                                />
                            </div>
                        )}
                        {renderExplorerNode(null, 0)}
                    </div>
                </div>
            )}

            {activeTab === 'chat' && (
                <div className="flex-1 flex flex-col overflow-hidden">
                    <div className="flex-1 overflow-y-auto p-4 space-y-5 custom-scrollbar">
                        {messages.map((msg, i) => (
                            <div key={i} className={`flex flex-col gap-1 ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                                <div className="flex items-center gap-2 px-1">
                                    {msg.role === 'assistant' ? <Sparkles size={12} className="text-indigo-400" /> : <div className="w-4 h-4 rounded-full bg-indigo-600 flex items-center justify-center text-[8px] font-bold">ME</div>}
                                    <span className="text-[10px] font-medium text-[#71717a]">{msg.role === 'user' ? 'You' : 'Sentinel'}</span>
                                </div>
                                <div className={`max-w-[95%] p-3.5 rounded-2xl text-[13px] leading-relaxed shadow-sm ${msg.role === 'user' ? 'bg-[#27272a] text-[#f4f4f5] border border-[#3f3f46]' : 'bg-transparent text-[#d4d4d8]'}`}>
                                    {msg.text}
                                </div>
                            </div>
                        ))}
                        {isStreaming && (
                            <div className="flex flex-col gap-2 items-start px-1 animate-pulse">
                                <div className="flex items-center gap-2">
                                    <Sparkles size={12} className="text-indigo-400 animate-spin-slow" />
                                    <span className="text-[10px] font-medium text-[#71717a]">Sentinel is thinking...</span>
                                </div>
                                <div className="max-w-[95%] p-3 rounded-xl bg-transparent border border-[#27272a]/50 w-full font-mono text-xs">
                                    Analyzing code changes...
                                </div>
                            </div>
                        )}
                    </div>
                    <div className="p-4 border-t border-[#27272a] bg-[#121214] space-y-2">
                        <textarea 
                            value={inputValue}
                            onChange={e => setInputValue(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleChatSubmit())}
                            data-testid="chat-input"
                            placeholder="Ask AI to modify code... (Enter to send)"
                            disabled={isStreaming}
                            className="w-full bg-[#18181b] border border-[#27272a] rounded-xl p-3 text-sm text-white outline-none min-h-[80px] focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 transition-all resize-none shadow-inner disabled:opacity-50"
                        />
                        <button
                            onClick={handleChatSubmit}
                            disabled={isStreaming || !inputValue.trim()}
                            data-testid="chat-send-btn"
                            className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-[#27272a] disabled:text-[#71717a] disabled:cursor-not-allowed text-white text-xs font-bold py-2 rounded-lg transition-all active:scale-95"
                        >
                            <SendHorizonal size={14} />
                            {isStreaming ? 'Analyzing...' : 'Send to Sentinel'}
                        </button>
                    </div>
                </div>
            )}

            {activeTab === 'history' && (
                <div className="flex-1 overflow-y-auto p-3 space-y-2">
                    {projects.map(p => (
                        <div 
                            key={p.id} 
                            onClick={() => setActiveProjectId(p.id)}
                            className={`group p-3 rounded-xl border transition-all cursor-pointer flex flex-col gap-2 ${activeProject.id === p.id ? 'bg-[#18181b] border-indigo-500/30' : 'bg-[#121214] border-[#27272a] hover:bg-[#18181b]'}`}
                        >
                            <div className="flex justify-between items-center">
                                <span className="text-sm font-medium text-[#f4f4f5] flex items-center gap-2">
                                    <Folder size={14} className={activeProject.id === p.id ? 'text-indigo-400' : 'text-[#71717a]'} />
                                    {p.name}
                                </span>
                                <button onClick={(e) => { e.stopPropagation(); deleteProject(p.id); }} className="text-[#71717a] hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Trash2 size={14} />
                                </button>
                            </div>
                            <div className="text-[10px] text-[#71717a] flex items-center gap-2">
                                <FileCode size={12} /> {p.files.length} Files
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {activeTab === 'guard' && (
                <GuardTab report={guardReport} />
            )}
        </section>
    );
}
