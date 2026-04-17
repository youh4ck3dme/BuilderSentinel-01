'use client';

import React from 'react';
import { Shield, ShieldAlert, ShieldCheck } from 'lucide-react';
import { motion } from 'framer-motion';

interface GuardBadgeProps {
    score: number;
    criticalCount: number;
    warningCount: number;
    onClick?: () => void;
}

export default function GuardBadge({ score, criticalCount, warningCount, onClick }: GuardBadgeProps) {
    const getStatusColor = () => {
        if (criticalCount > 0) return 'text-red-400 border-red-500/30 bg-red-500/10';
        if (warningCount > 0) return 'text-yellow-400 border-yellow-500/30 bg-yellow-500/10';
        return 'text-green-400 border-green-500/30 bg-green-500/10';
    };

    const getIcon = () => {
        if (criticalCount > 0) return <ShieldAlert size={14} />;
        if (warningCount > 0) return <Shield size={14} />;
        return <ShieldCheck size={14} />;
    };

    return (
        <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onClick}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-md border text-xs font-bold transition-all ${getStatusColor()}`}
        >
            {getIcon()}
            <div className="flex flex-col items-start leading-[1]">
                <span className="text-[10px] opacity-70 uppercase tracking-tighter">Guard Score</span>
                <span className="text-sm font-black tabular-nums">{score}%</span>
            </div>
            {criticalCount > 0 && (
                <div className="ml-1 px-1.5 py-0.5 rounded bg-red-500 text-white text-[9px] font-bold animate-pulse">
                    CRITICAL
                </div>
            )}
        </motion.button>
    );
}
