'use client';

import React, { useRef, useEffect } from 'react';
import { DiffEditor as MonacoDiffEditor } from '@monaco-editor/react';
interface DiffEditorProps {
    originalContent: string;
    modifiedContent: string;
    language: string;
    fileName: string;
}

export default function DiffEditor({ originalContent, modifiedContent, language, fileName }: DiffEditorProps) {
    const editorRef = useRef<any>(null); // eslint-disable-line @typescript-eslint/no-explicit-any

    useEffect(() => {
        return () => {
            // Dispose models before unmount to avoid Monaco "TextModel disposed" error
            if (editorRef.current) {
                const original = editorRef.current.getOriginalEditor().getModel();
                const modified = editorRef.current.getModifiedEditor().getModel();
                editorRef.current.dispose();
                original?.dispose();
                modified?.dispose();
                editorRef.current = null;
            }
        };
    }, []);

    return (
        <div className="flex-1 flex flex-col bg-[#18181b] overflow-hidden pt-2">
            <div className="px-4 py-2 bg-[#1c1c20] border-b border-[#27272a] text-[10px] font-bold text-indigo-400 uppercase tracking-widest flex items-center justify-between">
                Reviewing Changes: {fileName}
                <span className="text-[#71717a] font-normal">Original vs. AI Suggestion</span>
            </div>
            <MonacoDiffEditor
                height="100%"
                original={originalContent}
                modified={modifiedContent}
                language={language}
                theme="vs-dark"
                options={{
                    renderSideBySide: true,
                    originalEditable: false,
                    scrollBeyondLastLine: false,
                    automaticLayout: true,
                    minimap: { enabled: false },
                    fontSize: 13,
                    padding: { top: 16, bottom: 16 },
                }}
                onMount={(ed) => { editorRef.current = ed; }}
            />
        </div>
    );
}
