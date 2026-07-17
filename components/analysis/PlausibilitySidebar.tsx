
import React, { useEffect, useState } from 'react';
import { AnalysisIssue } from '../../types';
import { aiService } from '../../services/AiAnalysisService';

interface PlausibilitySidebarProps {
    data: any;
    onClose: () => void;
}

export const PlausibilitySidebar: React.FC<PlausibilitySidebarProps> = ({ data, onClose }) => {
    const [issues, setIssues] = useState<AnalysisIssue[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const analyze = async () => {
            setLoading(true);
            // Determine a context type for the AI prompt based on data structure
            let type = 'Unbekannt';
            if (data.firstName) type = 'Person';
            else if (data.vin || data.category === 'Fahrzeug') type = 'Fahrzeug';
            else if (data.delict) type = 'Vorgang';
            
            const results = await aiService.checkPlausibility(data, type);
            setIssues(results);
            setLoading(false);
        };
        analyze();
    }, [data]);

    return (
        <aside className="w-80 bg-white dark:bg-gray-900 border-l border-[#e7ebf3] dark:border-gray-800 flex flex-col shrink-0 h-full">
            <div className="p-4 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center bg-purple-50 dark:bg-purple-900/10">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-purple-600 dark:text-purple-400">
                    <span className="material-symbols-outlined text-lg">fact_check</span>
                    Plausibilitätsprüfung
                </div>
                <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                    <span className="material-symbols-outlined">close</span>
                </button>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-4 bg-gray-50/50 dark:bg-black/10">
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                        <div className="size-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                        <p className="text-xs font-medium">Validierung läuft...</p>
                        <p className="text-[10px] mt-1">Prüfe Logik und Pflichtfelder</p>
                    </div>
                ) : issues.length === 0 ? (
                    <div className="text-center py-12 text-green-600 dark:text-green-500">
                        <span className="material-symbols-outlined text-4xl mb-2">verified</span>
                        <p className="text-sm font-bold">Datenbestand valide.</p>
                        <p className="text-xs text-gray-500 mt-1">Es wurden keine logischen Fehler gefunden.</p>
                    </div>
                ) : (
                    <>
                        <div className="flex items-center justify-between px-1">
                            <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">
                                {issues.length} Hinweise
                            </span>
                            <span className="text-[10px] bg-red-100 text-red-700 px-2 py-0.5 rounded font-bold">
                                {issues.filter(i => i.severity === 'HIGH').length} Kritisch
                            </span>
                        </div>
                        {issues.map((issue) => (
                            <div key={issue.id} className={`bg-white dark:bg-gray-800 border rounded-lg p-3 shadow-sm animate-in slide-in-from-right-2 ${
                                issue.severity === 'HIGH' ? 'border-red-200 dark:border-red-900 border-l-4 border-l-red-500' : 
                                issue.severity === 'MEDIUM' ? 'border-orange-200 dark:border-orange-900 border-l-4 border-l-orange-500' :
                                'border-gray-200 dark:border-gray-700 border-l-4 border-l-blue-500'
                            }`}>
                                <div className="flex justify-between items-start mb-1.5">
                                    <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wide">
                                        {issue.field}
                                    </span>
                                    {issue.severity === 'HIGH' && <span className="material-symbols-outlined text-red-500 text-sm">error</span>}
                                </div>
                                <p className="text-xs text-gray-800 dark:text-gray-200 font-bold mb-2 leading-snug">{issue.message}</p>
                                
                                {issue.suggestion && (
                                    <div className="text-xs text-gray-500 bg-gray-50 dark:bg-gray-700/50 p-2 rounded">
                                        <span className="font-bold mr-1">Tipp:</span> {issue.suggestion}
                                    </div>
                                )}
                            </div>
                        ))}
                    </>
                )}
            </div>
            
            <div className="p-4 border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 text-[10px] text-gray-400 text-center">
                KI-basierte Prüfung gemäß PDV 100
            </div>
        </aside>
    );
};
