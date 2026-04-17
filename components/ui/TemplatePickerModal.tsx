import React from 'react';
import { motion } from 'framer-motion';
import { X, Layers } from 'lucide-react';
import { TEMPLATES, TemplateDefinition } from '@/lib/templates/templates';

interface TemplatePickerModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSelect: (templateId: string) => void;
}

export default function TemplatePickerModal({ isOpen, onClose, onSelect }: TemplatePickerModalProps) {
    if (!isOpen) return null;

    const templatesList = Object.values(TEMPLATES);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
            <motion.div 
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="bg-[#121214] border border-[#27272a] rounded-2xl w-full max-w-4xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
            >
                <header className="p-5 border-b border-[#27272a] flex items-center justify-between bg-gradient-to-r from-[#121214] to-[#18181b]">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-indigo-500/10 rounded-xl border border-indigo-500/20">
                            <Layers className="text-indigo-400" size={20} />
                        </div>
                        <div>
                            <h3 className="font-bold text-lg text-white">Create New Project</h3>
                            <p className="text-[#a1a1aa] text-xs">Select a starter template to initialize your workspace</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="text-[#71717a] hover:text-white transition-colors">
                        <X size={20} />
                    </button>
                </header>

                <div className="p-6 overflow-y-auto custom-scrollbar flex-1">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {templatesList.map((tpl: TemplateDefinition) => (
                            <button 
                                key={tpl.id}
                                onClick={() => {
                                    onSelect(tpl.id);
                                    onClose();
                                }}
                                className="group text-left bg-[#18181b] p-5 rounded-xl border border-[#27272a] hover:border-indigo-500/50 hover:bg-[#1f1f23] transition-all flex flex-col gap-3 relative overflow-hidden"
                            >
                                <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-bl-full -z-0 group-hover:bg-indigo-500/10 transition-colors" />
                                
                                <div className="flex justify-between items-start z-10 w-full">
                                    <h4 className="text-white font-bold group-hover:text-indigo-300 transition-colors">{tpl.name}</h4>
                                    <span className="text-[9px] uppercase tracking-wider font-bold bg-[#27272a] text-[#a1a1aa] px-2 py-1 rounded">
                                        {tpl.runtimeTarget}
                                    </span>
                                </div>
                                <p className="text-xs text-[#a1a1aa] leading-relaxed z-10 flex-1">
                                    {tpl.description}
                                </p>
                                <div className="flex justify-between items-end z-10 mt-auto pt-2">
                                    <div className="flex flex-wrap gap-1.5">
                                        {tpl.tags.map(tag => (
                                            <span key={tag} className="text-[10px] text-indigo-300 bg-indigo-500/10 px-1.5 py-0.5 rounded border border-indigo-500/20">
                                                {tag}
                                            </span>
                                        ))}
                                    </div>
                                    <motion.div 
                                        whileHover={{ x: 3 }}
                                        className="text-xs font-bold text-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1"
                                    >
                                        Use Template →
                                    </motion.div>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
