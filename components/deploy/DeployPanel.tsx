import React from 'react';
import { Rocket, Link as LinkIcon, RefreshCcw, Download } from 'lucide-react';
import { Project } from '@/lib/domain/types';
import { exportProjectAsZip } from '@/lib/export';

interface DeployPanelProps {
    project: Project;
    provider: string;
    status: string;
    url?: string;
    isExporting: boolean;
    setIsExporting: (val: boolean) => void;
    onDeploy: () => Promise<void>;
}

export default function DeployPanel({ project, provider, status, url, isExporting, setIsExporting, onDeploy }: DeployPanelProps) {
    const handleExportZip = async () => {
        setIsExporting(true);
        try {
            await exportProjectAsZip(project);
        } catch (e) {
            console.error('Export failed', e);
        } finally {
            setIsExporting(false);
        }
    };

    if (provider === 'none' || status === 'not_connected') {
        return (
            <div className="flex flex-col items-center justify-center py-8 text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-[#1c1c20] flex items-center justify-center mb-2">
                    <Rocket className="text-[#71717a]" size={24} />
                </div>
                <div>
                    <h3 className="text-white font-bold text-lg mb-1">Deploy not connected</h3>
                    <p className="text-[#a1a1aa] text-sm max-w-sm mx-auto">
                        Connect a deployment provider to launch your project live on the internet.
                    </p>
                </div>
                <div className="flex gap-3 mt-4">
                    <button 
                        onClick={onDeploy}
                        className="px-4 py-2 bg-white text-black font-bold rounded-lg cursor-pointer transition-colors hover:bg-gray-200 border border-transparent"
                    >
                        Deploy
                    </button>
                    <button 
                        onClick={handleExportZip}
                        disabled={isExporting}
                        className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg transition-colors border border-indigo-500/50"
                    >
                        <Download size={16} />
                        {isExporting ? 'Exporting...' : 'Export ZIP'}
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="py-6 space-y-6">
            <div className="bg-[#18181b] p-4 rounded-xl border border-[#27272a] flex items-center justify-between">
                <div>
                    <div className="text-xs text-[#a1a1aa] font-bold uppercase tracking-wider mb-1">Provider</div>
                    <div className="text-white font-medium capitalize">{provider}</div>
                </div>
                <div className="text-right">
                    <div className="text-xs text-[#a1a1aa] font-bold uppercase tracking-wider mb-1">Status</div>
                    <div className="text-white font-medium capitalize">{status}</div>
                </div>
            </div>

            {status === 'failed' && (
                <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl space-y-4">
                    <p className="text-red-400 text-sm">Deployment failed. Check the provider logs for more details.</p>
                    <button 
                        onClick={onDeploy}
                        className="px-4 py-2 bg-red-500/20 text-red-300 hover:text-red-200 font-bold rounded-lg transition-colors border border-red-500/30 text-xs w-full"
                    >
                        Retry Deploy
                    </button>
                </div>
            )}

            {status === 'building' && (
                <div className="flex items-center justify-center gap-3 py-8 text-[#a1a1aa]">
                    <RefreshCcw className="animate-spin" size={20} />
                    <span>Building on {provider}...</span>
                </div>
            )}

            {status === 'live' && url && (
                <div className="p-4 bg-indigo-500/10 border border-indigo-500/30 rounded-xl space-y-3">
                    <div className="text-indigo-400 font-bold flex items-center gap-2">
                        <Rocket size={16} /> Deployed Successfully
                    </div>
                    <a href={url} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-white hover:text-indigo-400 transition-colors bg-[#121214] p-3 rounded-lg border border-[#27272a]">
                        <LinkIcon size={16} className="text-[#a1a1aa]" />
                        {url}
                    </a>
                </div>
            )}
        </div>
    );
}
