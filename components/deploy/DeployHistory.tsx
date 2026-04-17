import React from 'react';
import { Clock } from 'lucide-react';
import { DeploymentRecord } from '@/lib/domain/types';

interface DeployHistoryProps {
    history: DeploymentRecord[];
}

export default function DeployHistory({ history }: DeployHistoryProps) {
    if (!history || history.length === 0) return null;

    // Show last 5 deployments
    const recentHistory = [...history].sort((a, b) => b.createdAt - a.createdAt).slice(0, 5);

    return (
        <div className="mt-4 border-t border-[#27272a] pt-4">
            <h4 className="text-[10px] font-bold text-[#71717a] uppercase tracking-widest mb-3 flex items-center gap-2">
                <Clock size={12} /> Deployment History
            </h4>
            <div className="space-y-2">
                {recentHistory.map(record => (
                    <div key={record.id} className="flex flex-col gap-1 p-2 rounded-lg bg-[#18181b] border border-[#27272a]">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-white capitalize">{record.provider}</span>
                            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                                record.status === 'live' ? 'bg-green-500/10 text-green-400' :
                                record.status === 'failed' ? 'bg-red-500/10 text-red-400' :
                                'bg-[#27272a] text-[#a1a1aa]'
                            }`}>
                                {record.status}
                            </span>
                        </div>
                        <div className="text-[10px] text-[#71717a]">
                            {new Date(record.createdAt).toLocaleString()}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
