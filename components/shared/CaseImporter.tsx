
import React, { useState } from 'react';
import { DEMO_CASE_DATA } from '../../data/demo_case';
import { Case } from '../../types';

interface CaseImporterProps {
    onImport: (newCase: Case) => void;
}

export const CaseImporter: React.FC<CaseImporterProps> = ({ onImport }) => {
    const [isLoading, setIsLoading] = useState(false);

    const handleImport = () => {
        setIsLoading(true);
        // Simulate a short loading delay for "reading" the file
        setTimeout(() => {
            const importedCase: Case = {
                ...DEMO_CASE_DATA,
                // Ensure ID is unique if imported multiple times
                id: `demo-${Date.now()}`,
                number: `${DEMO_CASE_DATA.number}-${Math.floor(Math.random() * 100)}`
            };
            
            onImport(importedCase);
            setIsLoading(false);
        }, 800);
    };

    return (
        <button 
            onClick={handleImport}
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-3 px-4 py-4 bg-gradient-to-r from-slate-800 to-slate-900 text-white rounded-xl shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all group border border-slate-700/50"
        >
            <div className={`size-10 bg-white/10 rounded-lg flex items-center justify-center group-hover:bg-white/20 transition-colors ${isLoading ? 'animate-pulse' : ''}`}>
                <span className={`material-symbols-outlined text-xl ${isLoading ? 'animate-spin' : ''}`}>
                    {isLoading ? 'sync' : 'cloud_download'}
                </span>
            </div>
            <div className="text-left">
                <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Demo-Modus</span>
                <span className="block text-sm font-bold">Umfangreiche Akte laden</span>
            </div>
        </button>
    );
};
