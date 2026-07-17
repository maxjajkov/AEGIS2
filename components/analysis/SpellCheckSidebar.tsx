
import React, { useEffect, useState } from 'react';
import { AnalysisIssue } from '../../types';
import { aiService } from '../../services/AiAnalysisService';

interface SpellCheckSidebarProps {
    data: any;
    onClose: () => void;
    onApply?: (issue: AnalysisIssue) => void;
}

export const SpellCheckSidebar: React.FC<SpellCheckSidebarProps> = ({ data, onClose, onApply }) => {
    const [issues, setIssues] = useState<AnalysisIssue[]>([]);
    const [loading, setLoading] = useState(true);
    const [ignoredIds, setIgnoredIds] = useState<Set<string>>(new Set());
    const [appliedIds, setAppliedIds] = useState<Set<string>>(new Set());

    useEffect(() => {
        const analyze = async () => {
            setLoading(true);
            const results = await aiService.checkSpelling(data);
            setIssues(results);
            setLoading(false);
            // Reset local states on new analysis
            setIgnoredIds(new Set());
            setAppliedIds(new Set());
        };
        analyze();
    }, [data]);

    const handleIgnore = (id: string) => {
        setIgnoredIds(prev => new Set(prev).add(id));
    };

    const handleApply = (issue: AnalysisIssue) => {
        if (onApply) {
            onApply(issue);
            setAppliedIds(prev => new Set(prev).add(issue.id));
        }
    };

    const visibleIssues = issues.filter(i => !ignoredIds.has(i.id) && !appliedIds.has(i.id));

    return (
        <aside className="w-80 bg-white dark:bg-gray-900 border-l border-[#e7ebf3] dark:border-gray-800 flex flex-col shrink-0 h-full">
            <div className="p-4 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center bg-blue-50 dark:bg-blue-900/10">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400">
                    <span className="material-symbols-outlined text-lg">spellcheck</span>
                    Rechtschreibprüfung
                </div>
                <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                    <span className="material-symbols-outlined">close</span>
                </button>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-4 bg-gray-50/50 dark:bg-black/10">
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                        <div className="size-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                        <p className="text-xs font-medium">Textanalyse läuft...</p>
                    </div>
                ) : visibleIssues.length === 0 ? (
                    <div className="text-center py-12 text-green-600 dark:text-green-500">
                        <span className="material-symbols-outlined text-4xl mb-2">check_circle</span>
                        <p className="text-sm font-bold">Keine Fehler gefunden.</p>
                        <p className="text-xs text-gray-500 mt-1">
                            {issues.length > 0 ? "Alle Vorschläge bearbeitet." : "Die Texte scheinen korrekt zu sein."}
                        </p>
                    </div>
                ) : (
                    <>
                        <div className="text-xs font-bold text-gray-500 uppercase tracking-widest px-1">
                            {visibleIssues.length} Verbesserungsvorschläge
                        </div>
                        {visibleIssues.map((issue) => (
                            <div key={issue.id} className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-3 shadow-sm animate-in slide-in-from-right-2">
                                <div className="flex justify-between items-start mb-1">
                                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wide bg-gray-100 dark:bg-gray-700 px-1.5 py-0.5 rounded">
                                        Feld: {issue.field}
                                    </span>
                                </div>
                                <p className="text-xs text-red-600 dark:text-red-400 font-medium mb-2">{issue.message}</p>
                                
                                {issue.suggestion && (
                                    <div className="bg-green-50 dark:bg-green-900/20 p-2 rounded border border-green-100 dark:border-green-800">
                                        <div className="text-[10px] text-green-800 dark:text-green-300 font-bold mb-1">Vorschlag:</div>
                                        <div className="text-xs text-gray-800 dark:text-gray-200 italic">"{issue.suggestion}"</div>
                                        <button 
                                            onClick={() => handleApply(issue)}
                                            className="mt-2 w-full py-1.5 bg-green-600 hover:bg-green-700 text-white text-[10px] font-bold rounded transition-colors shadow-sm flex items-center justify-center gap-1"
                                        >
                                            <span className="material-symbols-outlined text-xs">check</span>
                                            ÜBERNEHMEN
                                        </button>
                                    </div>
                                )}
                                <button 
                                    onClick={() => handleIgnore(issue.id)}
                                    className="mt-2 w-full text-[10px] text-gray-400 hover:text-gray-600 font-medium hover:bg-gray-50 dark:hover:bg-gray-700 py-1 rounded"
                                >
                                    Ignorieren
                                </button>
                            </div>
                        ))}
                    </>
                )}
            </div>
        </aside>
    );
};
