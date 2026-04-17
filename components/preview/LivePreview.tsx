'use client';

import React, { useMemo } from 'react';
import { RefreshCw } from 'lucide-react';
import { ProjectFile } from '@/lib/domain/types';

interface LivePreviewProps {
    files: ProjectFile[];
}

export default function LivePreview({ files }: LivePreviewProps) {
    const generatedPreviewDoc = useMemo(() => {
        const html = files.find(f => f.name.endsWith('.html'))?.content || '';
        const css = files.find(f => f.name.endsWith('.css'))?.content || '';
        const js = files.filter(f => f.name.endsWith('.js')).map(f => f.content).join('\n');
        
        return `
            <!DOCTYPE html>
            <html>
                <head>
                    <style>${css}</style>
                    <script>
                        // Intercept Console Logs and Errors to send to Parent IDE Terminal
                        const _log = console.log;
                        const _error = console.error;
                        
                        console.log = function(...args) {
                            window.parent.postMessage({ type: 'PREVIEW_LOG', level: 'info', data: args.join(' ') }, '*');
                            _log.apply(console, args);
                        };
                        
                        console.error = function(...args) {
                            window.parent.postMessage({ type: 'PREVIEW_LOG', level: 'error', data: args.join(' ') }, '*');
                            _error.apply(console, args);
                        };

                        window.onerror = function(msg, url, line) {
                            window.parent.postMessage({ type: 'PREVIEW_LOG', level: 'error', data: msg + ' (Line ' + line + ')' }, '*');
                            return false;
                        };
                    </script>
                </head>
                <body>
                    ${html}
                    <script>${js}<\/script>
                </body>
            </html>
        `;
    }, [files]);

    return (
        <div className="flex-1 bg-white relative flex flex-col overflow-hidden">
            <div className="h-8 bg-[#f4f4f5] border-b border-[#e4e4e7] flex items-center px-4 gap-2 shrink-0">
                <div className="flex gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-red-400"></div>
                    <div className="w-2.5 h-2.5 rounded-full bg-amber-400"></div>
                    <div className="w-2.5 h-2.5 rounded-full bg-green-400"></div>
                </div>
                <div className="flex-1 text-center text-xs font-medium text-[#a1a1aa] font-mono bg-white mx-4 rounded border border-[#e4e4e7] py-0.5">
                    localhost:3000
                </div>
                <RefreshCw size={12} className="text-[#a1a1aa] cursor-pointer hover:text-black" />
            </div>
            
            <iframe 
                title="Preview" 
                srcDoc={generatedPreviewDoc} 
                className="w-full h-full border-none bg-white" 
                sandbox="allow-scripts" 
            />
        </div>
    );
}
