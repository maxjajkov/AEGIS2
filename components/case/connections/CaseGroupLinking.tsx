
import React, { useState, useMemo } from 'react';
import { Case } from '../../../types';

interface CaseGroupLinkingProps {
    currentCase: Case;
    onChange?: (updatedCase: Case) => void;
    onStateChange?: (isActive: boolean) => void;
}

interface CaseGroup {
    id: string;
    title: string;
    description: string;
    memberIds: string[];
    createdAt: string;
}

const MOCK_GROUPS: CaseGroup[] = [
    { id: 'g1', title: 'Einbruchsserie Westpark', description: 'Sammelvorgang für Einbrüche im Bereich Westpark / 2024.', memberIds: ['105'], createdAt: '10.04.2024' },
    { id: 'g2', title: 'Betrug "Enkeltrick" Sammelverfahren', description: 'Zentrale Bündelung von Schockanrufen.', memberIds: [], createdAt: '01.03.2024' },
    { id: 'g3', title: 'Ladendiebstahl Organisiert', description: 'Überregionale Gruppe von Ladendieben.', memberIds: [], createdAt: '12.02.2024' },
    { id: 'g4', title: 'EG Täterkreis "Süd"', description: 'Observationsobjekte und Umfeldermittlung.', memberIds: [], createdAt: '15.01.2024' }
];

export const CaseGroupLinking: React.FC<CaseGroupLinkingProps> = ({ currentCase, onChange, onStateChange }) => {
    const [showSearch, setShowSearch] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    const activeGroupIds = currentCase.linkedGroupIds || (currentCase.linkedGroupId ? [currentCase.linkedGroupId] : []);
    const activeGroups = MOCK_GROUPS.filter(g => activeGroupIds.includes(g.id));

    // Notify parent about state
    React.useEffect(() => {
        if (onStateChange) onStateChange(activeGroupIds.length > 0);
    }, [activeGroupIds.length]);

    const handleAddGroup = (id: string) => {
        if (!onChange) return;
        const updated = [...activeGroupIds, id];
        onChange({ ...currentCase, linkedGroupIds: updated, linkedGroupId: undefined });
        setSearchQuery('');
        setShowSearch(false);
    };

    const handleRemoveGroup = (id: string) => {
        if (!onChange) return;
        const updated = activeGroupIds.filter(gid => gid !== id);
        onChange({ ...currentCase, linkedGroupIds: updated, linkedGroupId: undefined });
    };

    const filteredGroups = MOCK_GROUPS.filter(g => 
        (g.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
        g.description.toLowerCase().includes(searchQuery.toLowerCase())) &&
        !activeGroupIds.includes(g.id)
    );

    return (
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm overflow-hidden h-full flex flex-col min-h-[400px]">
            <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50 flex justify-between items-center shrink-0">
                <div className="flex items-center gap-3">
                    <div className="size-8 rounded-lg bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600">
                        <span className="material-symbols-outlined text-lg">folder_shared</span>
                    </div>
                    <div>
                        <h3 className="text-xs font-black text-gray-700 dark:text-gray-200 uppercase tracking-widest">
                            Vorgangsgruppen
                        </h3>
                        <p className="text-[10px] text-gray-400 font-bold uppercase mt-0.5">Thematische Bündelung</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    {activeGroupIds.length > 0 && !showSearch && (
                        <span className="text-[10px] font-black text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100">
                            {activeGroupIds.length} AKTIV
                        </span>
                    )}
                    <button 
                        onClick={() => setShowSearch(!showSearch)}
                        className={`p-1.5 rounded-lg transition-colors ${showSearch ? 'text-red-500 bg-red-50' : 'text-indigo-600 hover:bg-indigo-50'}`}
                    >
                        <span className="material-symbols-outlined">{showSearch ? 'close' : 'add'}</span>
                    </button>
                </div>
            </div>

            <div className="p-6 flex-1 overflow-y-auto custom-scrollbar">
                {showSearch ? (
                    <div className="space-y-4 animate-in slide-in-from-top-2 duration-300">
                        <div className="relative mb-6">
                            <span className="material-symbols-outlined absolute left-3 top-2.5 text-gray-400">search</span>
                            <input 
                                autoFocus
                                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 outline-none"
                                placeholder="Gruppe suchen..."
                                value={searchQuery}
                                onChange={e => setSearchQuery(e.target.value)}
                            />
                        </div>
                        
                        <div className="space-y-2">
                            {filteredGroups.map(g => (
                                <button 
                                    key={g.id} 
                                    onClick={() => handleAddGroup(g.id)}
                                    className="w-full text-left p-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl hover:border-indigo-400 dark:hover:border-indigo-600 hover:shadow-md transition-all flex items-center justify-between group"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="size-10 rounded-lg bg-indigo-50 dark:bg-indigo-900/20 text-indigo-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                                            <span className="material-symbols-outlined text-2xl">folder</span>
                                        </div>
                                        <div>
                                            <h5 className="text-sm font-bold text-gray-900 dark:text-white">{g.title}</h5>
                                            <p className="text-[10px] text-gray-400 font-bold uppercase">{g.memberIds.length} Vorgänge</p>
                                        </div>
                                    </div>
                                    <span className="material-symbols-outlined text-gray-300 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all">add_circle</span>
                                </button>
                            ))}
                            {filteredGroups.length === 0 && (
                                <div className="text-center py-10 text-gray-400 italic text-sm">Keine weiteren Gruppen gefunden.</div>
                            )}
                        </div>
                    </div>
                ) : activeGroupIds.length > 0 ? (
                    <div className="space-y-4 animate-in fade-in duration-300">
                        <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest pl-1">Zugeordnete Gruppen</h4>
                        {activeGroups.map(g => (
                            <div key={g.id} className="bg-white dark:bg-gray-800 border-2 border-indigo-50 dark:border-indigo-900/30 p-4 rounded-2xl shadow-sm flex items-center justify-between group">
                                <div className="flex items-center gap-4 min-w-0">
                                    <div className="size-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-indigo-500/20">
                                        <span className="material-symbols-outlined text-xl">folder_special</span>
                                    </div>
                                    <div className="min-w-0">
                                        <h5 className="text-sm font-black text-gray-900 dark:text-white truncate uppercase tracking-tight">{g.title}</h5>
                                        <p className="text-[10px] text-gray-500 truncate">{g.description}</p>
                                    </div>
                                </div>
                                <button 
                                    onClick={() => handleRemoveGroup(g.id)}
                                    className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                                    title="Zuordnung aufheben"
                                >
                                    <span className="material-symbols-outlined text-lg">delete</span>
                                </button>
                            </div>
                        ))}
                        
                        <button 
                            onClick={() => setShowSearch(true)}
                            className="w-full py-4 border-2 border-dashed border-gray-100 dark:border-gray-800 rounded-2xl flex flex-col items-center justify-center text-gray-400 hover:border-indigo-300 hover:bg-indigo-50/30 transition-all group mt-4"
                        >
                            <span className="material-symbols-outlined text-3xl mb-1 group-hover:scale-110 transition-transform">add_circle</span>
                            <span className="text-[10px] font-black uppercase tracking-widest">In weitere Gruppe aufnehmen</span>
                        </button>
                    </div>
                ) : (
                    <div className="h-full flex flex-col items-center justify-center py-10 text-center">
                        <div className="size-16 rounded-full bg-gray-50 dark:bg-gray-800 flex items-center justify-center mb-4 text-gray-300 border border-gray-100 dark:border-gray-800">
                            <span className="material-symbols-outlined text-4xl opacity-30">folder_zip</span>
                        </div>
                        <h4 className="text-sm font-bold text-gray-400 mb-6 uppercase tracking-widest">Keine Gruppen-Zuordnung</h4>
                        <button 
                            onClick={() => setShowSearch(true)}
                            className="px-8 py-3 bg-white dark:bg-gray-800 border-2 border-gray-100 dark:border-gray-800 text-gray-700 dark:text-gray-300 font-black text-xs rounded-xl hover:border-indigo-400 transition-all uppercase tracking-widest shadow-sm flex items-center gap-2"
                        >
                            <span className="material-symbols-outlined text-lg">search</span> Bestehende Gruppen suchen
                        </button>
                    </div>
                )}
            </div>
            
            <div className="p-4 bg-gray-50/50 dark:bg-gray-900/50 border-t border-gray-100 dark:border-gray-800 shrink-0">
                 <p className="text-[10px] text-gray-400 italic leading-relaxed px-2">
                    Ein Vorgang kann mehreren Gruppen zugeordnet sein, um ihn in verschiedenen Ermittlungskontexten (z.B. regional/überregional) zu bündeln.
                </p>
            </div>
        </div>
    );
};
