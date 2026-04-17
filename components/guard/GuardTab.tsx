'use client';

import React from 'react';
import { ShieldCheck, Target, AlertTriangle, ShieldAlert, FileText, Info } from 'lucide-react';
import { GuardReport } from '@/lib/domain/types';
import { motion } from 'framer-motion';

interface GuardTabProps {
    report: GuardReport | undefined;
}

export default function GuardTab({ report }: GuardTabProps) {
    if (!report) {
        return (
            <div className="p-8 text-center flex flex-col items-center gap-4">
                <ShieldCheck size={48} className="text-[#27272a] animate-pulse" />
                <p className="text-sm text-[#71717a]">Analyzing project integrity...</p>
            </div>
        );
    }

    const { score, criticalCount, warningCount, passCount, topBlockers, findings } = report;

    const getScoreColor = () => {
        if (score >= 90) return 'text-green-400';
        if (score >= 70) return 'text-yellow-400';
        return 'text-red-400';
    };

    return (
        <div className="flex-1 flex flex-col overflow-y-auto custom-scrollbar bg-[#121214]">
            {/* Score Overview */}
            <div className="p-6 border-b border-[#27272a] bg-gradient-to-b from-[#18181b] to-transparent">
                <div className="flex items-end justify-between mb-4">
                    <div>
                        <h3 className="text-[10px] font-bold text-[#71717a] uppercase tracking-widest mb-1">Security Score</h3>
                        <div className={`text-4xl font-black ${getScoreColor()}`}>{score}%</div>
                    </div>
                    <div className="text-right">
                        <div className="flex gap-2 mb-1">
                            <span className="text-[10px] font-bold text-red-500 bg-red-500/10 px-1.5 py-0.5 rounded border border-red-500/20">{criticalCount} Critical</span>
                            <span className="text-[10px] font-bold text-yellow-500 bg-yellow-500/10 px-1.5 py-0.5 rounded border border-yellow-500/20">{warningCount} Warning</span>
                        </div>
                        <div className="text-[10px] font-medium text-[#a1a1aa] uppercase tracking-tighter">
                            {passCount} Checks Passed
                        </div>
                    </div>
                </div>

                <div className="h-2 w-full bg-[#1c1c20] rounded-full overflow-hidden border border-[#27272a]">
                    <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${score}%` }}
                        className={`h-full ${score >= 70 ? 'bg-indigo-500' : 'bg-red-500'}`}
                        transition={{ duration: 1 }}
                    />
                </div>
            </div>

            {/* Top Blockers */}
            {topBlockers.length > 0 && (
                <div className="p-4 border-b border-[#27272a]">
                    <h4 className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                        <Target size={12} /> Top Blockers
                    </h4>
                    <div className="space-y-3">
                        {topBlockers.map(blocker => (
                            <div key={blocker.id} className="p-3 bg-red-500/5 border border-red-500/20 rounded-xl">
                                <div className="flex items-center justify-between mb-1">
                                    <span className="text-xs font-bold text-[#f4f4f5]">{blocker.title}</span>
                                    <ShieldAlert size={14} className="text-red-500" />
                                </div>
                                <p className="text-[11px] text-[#a1a1aa] leading-relaxed mb-2">{blocker.summary}</p>
                                <div className="flex items-center gap-2">
                                    <span className="text-[9px] font-bold text-red-500 bg-red-500/20 px-1.5 py-0.5 rounded uppercase">Critical</span>
                                    <span className="text-[9px] font-medium text-[#71717a] flex items-center gap-1">
                                        <FileText size={10} /> {blocker.files?.join(', ')}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* All Findings */}
            <div className="flex-1 p-4">
                <h4 className="text-[10px] font-bold text-[#71717a] uppercase tracking-widest mb-4">Full Audit Report</h4>
                <div className="space-y-2">
                    {findings.map(finding => (
                        <div key={finding.id} className="group p-3 hover:bg-[#18181b] rounded-xl transition-all border border-transparent hover:border-[#27272a]">
                            <div className="flex items-start justify-between gap-3">
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1">
                                        <div className={`w-1.5 h-1.5 rounded-full ${finding.severity === 'critical' ? 'bg-red-500' : finding.severity === 'warning' ? 'bg-yellow-500' : 'bg-green-500'}`} />
                                        <span className={`text-xs font-bold ${finding.severity === 'pass' ? 'text-[#a1a1aa]' : 'text-[#f4f4f5]'}`}>{finding.title}</span>
                                    </div>
                                    <p className="text-[11px] text-[#71717a] leading-relaxed line-clamp-2 group-hover:line-clamp-none transition-all">{finding.summary}</p>
                                    
                                    {finding.recommendation && (
                                        <div className="mt-3 p-2 bg-indigo-500/5 border border-indigo-500/10 rounded-lg hidden group-hover:block animate-in fade-in slide-in-from-top-1">
                                            <div className="text-[10px] font-bold text-indigo-400 uppercase mb-1 flex items-center gap-1">
                                                <Info size={10} /> Recommendation
                                            </div>
                                            <div className="text-[11px] text-[#a1a1aa]">{finding.recommendation}</div>
                                        </div>
                                    )}
                                </div>
                                {finding.severity === 'pass' ? <ShieldCheck size={14} className="text-green-500/50" /> : finding.severity === 'warning' ? <AlertTriangle size={14} className="text-yellow-500" /> : <ShieldAlert size={14} className="text-red-500" />}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
