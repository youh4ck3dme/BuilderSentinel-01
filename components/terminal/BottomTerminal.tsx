'use client';

import React from 'react';
import { CheckCircle2 } from 'lucide-react';

interface BottomTerminalProps {
    logs: string[];
}

export default function BottomTerminal({ logs }: BottomTerminalProps) {
    return (
        <div className="h-40 border-t border-[#27272a] bg-[#09090b] flex flex-col shrink-0">
            <div className="flex h-9 border-b border-[#27272a] items-center px-4 gap-6 shrink-0">
                <button className="text-xs font-medium text-[#f4f4f5] border-b-2 border-indigo-500 h-full flex items-center uppercase tracking-wider">
                    Terminal
                </button>
                <button className="text-xs font-medium text-[#71717a] hover:text-[#f4f4f5] transition h-full flex items-center uppercase tracking-wider">
                    Output
                </button>
                
                <div className="ml-auto flex items-center gap-4 text-xs font-mono text-[#71717a]">
                    <span className="flex items-center gap-1">
                        <CheckCircle2 size={12} className="text-green-500" /> Prettier
                    </span>
                    <span>UTF-8</span>
                </div>
            </div>
            
            <div className="flex-1 p-3 overflow-y-auto font-mono text-[11px] text-[#a1a1aa] space-y-1 custom-scrollbar">
                {logs.map((log, i) => (
                    <div key={i} className={`flex gap-3 hover:bg-[#27272a]/30 px-2 py-0.5 rounded ${log.includes('❌') ? 'text-red-400' : log.includes('Modified') || log.includes('Upravený') ? 'text-indigo-300' : ''}`}>
                        <span className="text-[#3f3f46]">~</span>
                        <span>{log}</span>
                    </div>
                ))}
            </div>
            
            <style jsx>{`
                .custom-scrollbar::-webkit-scrollbar { width: 10px; height: 10px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: #3f3f46; border: 3px solid transparent; background-clip: padding-box; border-radius: 9999px; }
            `}</style>
        </div>
    );
}
