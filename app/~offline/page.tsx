'use client';

import React from 'react';
import { WifiOff } from 'lucide-react';

export default function OfflinePage() {
    return (
        <div className="h-screen w-screen bg-[#09090b] flex flex-col items-center justify-center text-[#d4d4d8] font-mono">
            <WifiOff size={64} className="text-[#3f3f46] mb-6" />
            <h1 className="text-2xl font-bold mb-2 text-white">Prerušené Spojenie</h1>
            <p className="text-[#a1a1aa] mb-8 max-w-md text-center text-sm leading-relaxed">
                Sentinel nedokáže komunikovať so serverom. 
                <br /><br />
                Nemusíš sa ale báť, <strong>tvoje projekty a úpravy v kóde sú naďalej ukladané v pamäti prehliadača</strong> a synchronizujú sa s cloudom hneď ako sa ti obnoví internet!
            </p>
            <button 
                onClick={() => window.location.reload()}
                className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-white font-bold transition shadow-lg shadow-indigo-600/20 active:scale-95"
            >
                Skúsiť Znova
            </button>
        </div>
    );
}
