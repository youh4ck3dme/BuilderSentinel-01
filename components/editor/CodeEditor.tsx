'use client';

import React, { useRef } from 'react';
import Editor, { OnMount } from '@monaco-editor/react';
import { ProjectFile } from '@/lib/domain/types';

interface CodeEditorProps {
    activeFile: ProjectFile;
    updateFileContent: (fileId: string, content: string) => void;
}

export default function CodeEditor({ activeFile, updateFileContent }: CodeEditorProps) {
    const editorRef = useRef<Parameters<OnMount>[0] | null>(null);

    const handleEditorDidMount: OnMount = (editor, monaco) => {
        editorRef.current = editor;
        
        // Define Custom Theme
        monaco.editor.defineTheme('sentinel-dark', {
            base: 'vs-dark',
            inherit: true,
            rules: [],
            colors: {
                'editor.background': '#18181b', // matching stone-950/900
                'editor.foreground': '#d4d4d8',
                'editorLineNumber.foreground': '#3f3f46',
                'editor.lineHighlightBackground': '#27272a33',
                'editorCursor.foreground': '#6366f1',
                'editorIndentGuide.background': '#27272a',
                'editor.selectionBackground': '#6366f133',
            }
        });
        
        monaco.editor.setTheme('sentinel-dark');
    };

    const getLanguage = (fileName: string) => {
        const ext = fileName.split('.').pop()?.toLowerCase();
        switch (ext) {
            case 'html': return 'html';
            case 'css': return 'css';
            case 'js': case 'jsx': return 'javascript';
            case 'ts': case 'tsx': return 'typescript';
            case 'json': return 'json';
            default: return 'plaintext';
        }
    };

    return (
        <div className="flex-1 flex flex-col bg-[#18181b] overflow-hidden pt-2">
            <Editor
                height="100%"
                language={getLanguage(activeFile.name)}
                value={activeFile.content}
                theme="sentinel-dark"
                onChange={(value) => updateFileContent(activeFile.id, value || '')}
                onMount={handleEditorDidMount}
                options={{
                    fontSize: 14,
                    fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                    minimap: { enabled: true, scale: 0.75 },
                    scrollBeyondLastLine: false,
                    automaticLayout: true,
                    padding: { top: 16, bottom: 16 },
                    lineNumbersMinChars: 3,
                    cursorSmoothCaretAnimation: "on",
                    cursorBlinking: "smooth",
                    renderLineHighlight: "all",
                    scrollbar: {
                        vertical: 'visible',
                        horizontal: 'visible',
                        useShadows: false,
                        verticalSliderSize: 8,
                        horizontalSliderSize: 8,
                    }
                }}
            />
        </div>
    );
}
