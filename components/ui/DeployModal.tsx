'use client';

import React, { useState } from 'react';
import { X, Rocket } from 'lucide-react';
import { motion } from 'framer-motion';
import { useDeployState } from '@/lib/hooks/useDeployState';
import DeployPanel from '../deploy/DeployPanel';
import DeployHistory from '../deploy/DeployHistory';

interface DeployModalProps {
    isOpen: boolean;
    onClose: () => void;
    projectName: string;
}


export default function DeployModal({ isOpen, onClose, projectName }: DeployModalProps) {
    const [isExporting, setIsExporting] = useState(false);
    const { activeProject, provider, status, url, history, triggerDeploy } = useDeployState();

    if (!isOpen || !activeProject) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
            <motion.div 
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="bg-[#121214] border border-[#27272a] rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col"
            >
                <header className="p-5 border-b border-[#27272a] flex items-center justify-between bg-gradient-to-r from-[#121214] to-[#18181b]">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-indigo-500/10 rounded-xl border border-indigo-500/20">
                            <Rocket className="text-indigo-400" size={20} />
                        </div>
                        <h3 className="font-bold text-lg text-white">Deploy {projectName}</h3>
                    </div>
                    <button onClick={onClose} className="text-[#71717a] hover:text-white transition-colors">
                        <X size={20} />
                    </button>
                </header>

                <div className="p-6">
                    <DeployPanel 
                        project={activeProject}
                        provider={provider}
                        status={status}
                        url={url}
                        isExporting={isExporting}
                        setIsExporting={setIsExporting}
                        onDeploy={triggerDeploy}
                    />
                    
                    <DeployHistory history={history} />
                </div>

                <footer className="p-5 bg-[#121214] border-t border-[#27272a] flex justify-end gap-3">
                    <button 
                        onClick={onClose}
                        className="px-6 py-2 rounded-xl text-sm font-bold transition-all bg-[#27272a] text-white hover:bg-[#3f3f46]"
                    >
                        Close
                    </button>
                </footer>
            </motion.div>
        </div>
    );
}
