'use client';

import React from 'react';
import { 
    ShieldCheck, 
    FileCode, 
    MessageSquare, 
    History, 
    Settings 
} from 'lucide-react';

interface ActivityBarProps {
    activeTab: string;
    setActiveTab: (tab: string) => void;
    sidebarOpen: boolean;
    setSidebarOpen: (open: boolean) => void;
    isStreaming?: boolean;
}

export default function ActivityBar({ 
    activeTab, 
    setActiveTab, 
    sidebarOpen, 
    setSidebarOpen,
    isStreaming 
}: ActivityBarProps) {
    return (
        <aside className="w-14 flex flex-col items-center py-4 border-r border-[#27272a] bg-[#09090b] z-50 shrink-0">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center mb-6 shadow-lg shadow-indigo-600/20 cursor-pointer">
                <ShieldCheck size={18} className="text-white" />
            </div>
            
            <nav className="flex flex-col gap-4 flex-1 w-full px-2">
                <button 
                    onClick={() => { setActiveTab('explorer'); setSidebarOpen(true); }}
                    data-testid="tab-explorer"
                    className={`p-2.5 rounded-xl transition-all w-full flex justify-center ${activeTab === 'explorer' && sidebarOpen ? 'text-indigo-400 bg-[#27272a]/50' : 'text-[#a1a1aa] hover:text-white hover:bg-[#27272a]/30'}`}
                    title="Explorer"
                >
                    <FileCode size={20} strokeWidth={1.5} />
                </button>
                
                <button 
                    onClick={() => { setActiveTab('chat'); setSidebarOpen(true); }}
                    data-testid="tab-chat"
                    className={`p-2.5 rounded-xl transition-all w-full flex justify-center relative ${activeTab === 'chat' && sidebarOpen ? 'text-indigo-400 bg-[#27272a]/50' : 'text-[#a1a1aa] hover:text-white hover:bg-[#27272a]/30'}`}
                    title="AI Chat"
                >
                    <MessageSquare size={20} strokeWidth={1.5} />
                    {isStreaming && <span className="absolute top-2 right-2 w-2 h-2 bg-indigo-500 rounded-full animate-ping"></span>}
                </button>
                
                <button 
                    onClick={() => { setActiveTab('history'); setSidebarOpen(true); }}
                    data-testid="tab-history"
                    className={`p-2.5 rounded-xl transition-all w-full flex justify-center ${activeTab === 'history' && sidebarOpen ? 'text-indigo-400 bg-[#27272a]/50' : 'text-[#a1a1aa] hover:text-white hover:bg-[#27272a]/30'}`}
                    title="Projects"
                >
                    <History size={20} strokeWidth={1.5} />
                </button>

                <button 
                    onClick={() => { setActiveTab('guard'); setSidebarOpen(true); }}
                    data-testid="tab-guard"
                    className={`p-2.5 rounded-xl transition-all w-full flex justify-center ${activeTab === 'guard' && sidebarOpen ? 'text-indigo-400 bg-[#27272a]/50' : 'text-[#a1a1aa] hover:text-white hover:bg-[#27272a]/30'}`}
                    title="Sentinel Guard"
                >
                    <ShieldCheck size={20} strokeWidth={1.5} />
                </button>
            </nav>
            
            <button className="p-2.5 text-[#a1a1aa] hover:text-white mb-2" title="Settings">
                <Settings size={20} strokeWidth={1.5} />
            </button>
        </aside>
    );
}
