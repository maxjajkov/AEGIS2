
import React from 'react';

interface CorrectionToolbarProps {
    onApprove: () => void;
    onReject: () => void;
    caseNumber: string;
}

export const CorrectionToolbar: React.FC<CorrectionToolbarProps> = ({ onApprove, onReject, caseNumber }) => {
    return (
        <div className="w-full bg-red-600 dark:bg-red-700 text-white shadow-lg z-20 shrink-0 border-b border-red-800">
            <div className="max-w-[1600px] mx-auto px-8 py-3 flex items-center justify-between">
                
                {/* Left side: Status Info */}
                <div className="flex items-center gap-4">
                    <div className="size-10 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm border border-white/20">
                        <span className="material-symbols-outlined text-white text-2xl animate-pulse">fact_check</span>
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <h2 className="text-sm font-black uppercase tracking-[0.2em] leading-none">Prüfmodus Aktiv</h2>
                            <span className="bg-white/20 px-1.5 py-0.5 rounded text-[9px] font-black uppercase border border-white/10">DGL-Freigabe</span>
                        </div>
                        <p className="text-xs text-red-100 mt-1 font-medium italic opacity-90">
                            Prüfung von Vorgang: <span className="font-mono font-bold tracking-normal underline underline-offset-2 decoration-red-300">{caseNumber}</span>
                        </p>
                    </div>
                </div>

                {/* Right side: Actions */}
                <div className="flex items-center gap-3">
                    <span className="text-[10px] font-bold text-red-100 uppercase tracking-widest mr-4 hidden md:block opacity-70">
                        Prüfung abschließen:
                    </span>
                    
                    <button 
                        onClick={onReject}
                        className="flex items-center gap-2 px-5 py-2.5 bg-white text-red-600 hover:bg-red-50 rounded-xl font-black text-xs shadow-lg transition-all active:scale-95 uppercase tracking-wide"
                    >
                        <span className="material-symbols-outlined text-lg">thumb_down</span>
                        Ablehnen
                    </button>

                    <button 
                        onClick={onApprove}
                        className="flex items-center gap-2 px-6 py-2.5 bg-gray-900 text-white hover:bg-black rounded-xl font-black text-xs shadow-lg transition-all active:scale-95 uppercase tracking-wide border border-white/10"
                    >
                        <span className="material-symbols-outlined text-lg">verified</span>
                        Genehmigen
                    </button>
                </div>
            </div>
            
            {/* Visual bottom accent for more depth */}
            <div className="h-[2px] w-full bg-black/10"></div>
        </div>
    );
};
