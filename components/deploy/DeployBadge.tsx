'use client';

import React from 'react';
import { Rocket } from 'lucide-react';

interface DeployBadgeProps {
    status: string;
    url?: string;
    onClick?: () => void;
}

export default function DeployBadge({ status, url, onClick }: DeployBadgeProps) {
    const isLive = status === 'live' && url;
    const isBuilding = status === 'building';
    const isBrokenLive = status === 'live' && !url;
    
    if (status === 'not_connected' || status === 'none') {
        return null;
    }

    return (
        <button
            onClick={onClick}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-xs font-bold transition-all ${
                isLive ? 'text-green-400 border-green-500/30 bg-green-500/10 hover:bg-green-500/20' : 
                isBuilding ? 'text-yellow-400 border-yellow-500/30 bg-yellow-500/10 animate-pulse' :
                isBrokenLive ? 'text-red-400 border-red-500/30 bg-red-500/10' :
                'text-[#a1a1aa] border-[#27272a] bg-[#18181b] hover:text-white'
            }`}
        >
            <Rocket size={12} />
            <span className="hidden sm:inline">
                {isLive ? 'Live' : isBuilding ? 'Building' : isBrokenLive ? 'Failed' : 'Ready'}
            </span>
        </button>
    );
}
