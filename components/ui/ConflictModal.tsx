'use client';

import React from 'react';
import { X, Check, AlertTriangle } from 'lucide-react';

interface ConflictModalProps {
    isOpen: boolean;
    onClose: () => void;
    onResolve: (choice: 'user' | 'ai') => void;
    fileName: string;
    userContent: string;
    aiContent: string;
}

export default function ConflictModal({
    isOpen,
    onClose,
    onResolve,
    fileName,
    userContent,
    aiContent
}: ConflictModalProps) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <div className="bg-[#18181b] border border-[#27272a] rounded-2xl w-full max-w-5xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
                <header className="p-4 border-b border-[#27272a] flex items-center justify-between bg-[#121214]">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-yellow-500/10 rounded-lg">
                            <AlertTriangle className="text-yellow-500" size={20} />
                        </div>
                        <div>
                            <h3 className="font-semibold text-[#f4f4f5]">Merge Conflict</h3>
                            <p className="text-xs text-[#71717a]">You modified {fileName} while the AI was generating changes.</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="text-[#71717a] hover:text-white transition-colors">
                        <X size={20} />
                    </button>
                </header>

                <div className="flex-1 overflow-hidden flex gap-4 p-4">
                    {/* User Version */}
                    <div className="flex-1 flex flex-col border border-[#27272a] rounded-xl overflow-hidden">
                        <div className="bg-[#1c1c20] px-4 py-2 text-xs font-bold text-[#71717a] border-b border-[#27272a] flex items-center justify-between">
                            YOUR VERSION
                            <button 
                                onClick={() => onResolve('user')}
                                className="flex items-center gap-1.5 px-2 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded font-medium transition-colors"
                            >
                                <Check size={12} /> Keep Mine
                            </button>
                        </div>
                        <pre className="flex-1 p-4 overflow-auto text-xs font-mono text-[#d4d4d8] bg-[#09090b]">
                            {userContent}
                        </pre>
                    </div>

                    {/* AI Version */}
                    <div className="flex-1 flex flex-col border border-[#27272a] rounded-xl overflow-hidden">
                        <div className="bg-[#1c1c20] px-4 py-2 text-xs font-bold text-indigo-400 border-b border-[#27272a] flex items-center justify-between">
                            AI VERSION
                            <button 
                                onClick={() => onResolve('ai')}
                                className="flex items-center gap-1.5 px-2 py-1 bg-zinc-700 hover:bg-zinc-600 text-white rounded font-medium transition-colors"
                            >
                                <Check size={12} /> Use AI&apos;s
                            </button>
                        </div>
                        <pre className="flex-1 p-4 overflow-auto text-xs font-mono text-[#d4d4d8] bg-[#09090b]">
                            {aiContent}
                        </pre>
                    </div>
                </div>

                <footer className="p-4 bg-[#121214] border-t border-[#27272a] flex justify-end gap-3">
                    <button 
                        onClick={onClose}
                        className="px-4 py-2 text-sm text-[#a1a1aa] hover:text-white transition-colors"
                    >
                        Cancel
                    </button>
                </footer>
            </div>
        </div>
    );
}
