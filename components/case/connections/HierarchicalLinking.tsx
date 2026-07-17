
import React, { useState, useMemo } from 'react';
import { Case } from '../../../types';
import { INITIAL_CASES } from '../../../data';
import { CaseSelecter } from '../../shared/CaseSelecter';

interface HierarchicalLinkingProps {
    currentCase: Case;
    onChange?: (updatedCase: Case) => void;
    onStateChange: (isActive: boolean) => void;
}

export const HierarchicalLinking: React.FC<HierarchicalLinkingProps> = ({ currentCase, onChange, onStateChange }) => {
    const [isSelecterOpen, setIsSelecterOpen] = useState(false);

    const mode = currentCase.linkMode || 'NONE';
    const subordinates = currentCase.subordinateLinks || [];
    const leadCase = currentCase.leadLink || null;
    const inheritedEntityIds = currentCase.inheritedEntityIds || [];
    const linkedGroupIds = currentCase.linkedGroupIds || [];
    const subordinateContext = currentCase.subordinateContext || '';

    // --- AGGREGATE POTENTIAL SOURCE CASES FOR CONSTANTS ---
    const sourceCases = useMemo(() => {
        const sources: Case[] = [];
        
        // 1. Add direct lead case
        if (leadCase) {
            const lc = INITIAL_CASES.find(c => c.id === leadCase.id);
            if (lc) sources.push(lc);
        }

        // 2. Add cases from linked groups
        if (linkedGroupIds.length > 0) {
            INITIAL_CASES.forEach(c => {
                if (c.id === currentCase.id) return;
                const cGroups = c.linkedGroupIds || [];
                if (cGroups.some(gid => linkedGroupIds.includes(gid))) {
                    if (!sources.find(s => s.id === c.id)) {
                        sources.push(c);
                    }
                }
            });
        }

        return sources;
    }, [leadCase, linkedGroupIds, currentCase.id]);

    const handleSetAsLead = () => {
        if (onChange) onChange({ ...currentCase, linkMode: 'IS_LEAD', leadLink: undefined, subordinateLinks: [], subordinateContext: undefined });
    };

    const handleStartSearchSub = () => {
        if (onChange) onChange({ ...currentCase, linkMode: 'IS_SUBORDINATE', leadLink: undefined, subordinateLinks: [] });
        setIsSelecterOpen(true);
    };

    const handleSelecterConfirm = (targetCase: Case | null) => {
        if (!targetCase) return;
        
        if (mode === 'IS_LEAD') {
            const newSub = { id: targetCase.id, number: targetCase.number, delict: targetCase.delict };
            if (onChange) onChange({ ...currentCase, subordinateLinks: [...subordinates, newSub] });
        } else {
            const newLead = { id: targetCase.id, number: targetCase.number, delict: targetCase.delict };
            if (onChange) onChange({ ...currentCase, leadLink: newLead, inheritedEntityIds: [] });
        }
        setIsSelecterOpen(false);
    };

    const handleContextChange = (val: string) => {
        if (onChange) onChange({ ...currentCase, subordinateContext: val });
    };

    const toggleInheritance = (id: string) => {
        if (!onChange) return;
        const updated = inheritedEntityIds.includes(id)
            ? inheritedEntityIds.filter(i => i !== id)
            : [...inheritedEntityIds, id];
        onChange({ ...currentCase, inheritedEntityIds: updated });
    };

    const removeLink = (id: string) => {
        if (onChange) onChange({ ...currentCase, subordinateLinks: subordinates.filter(s => s.id !== id) });
    };

    const reset = () => {
        if (onChange) onChange({ ...currentCase, linkMode: 'NONE', subordinateLinks: [], leadLink: undefined, inheritedEntityIds: [], subordinateContext: undefined });
    };

    return (
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50 flex justify-between items-center">
                <div className="flex items-center gap-3">
                    <div className="size-8 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600">
                        <span className="material-symbols-outlined text-lg">account_tree</span>
                    </div>
                    <div>
                        <h3 className="text-xs font-black text-gray-700 dark:text-gray-200 uppercase tracking-widest">
                            Hierarchische Verknüpfung
                        </h3>
                        <p className="text-[10px] text-gray-400 font-bold uppercase mt-0.5">Haupt- & Nebenvorgänge</p>
                    </div>
                </div>
                {mode !== 'NONE' && (
                    <button onClick={reset} className="text-[10px] font-black text-red-500 hover:underline uppercase tracking-widest">
                        Verknüpfung lösen
                    </button>
                )}
            </div>

            <div className="p-8">
                {mode === 'NONE' ? (
                    <div className="flex flex-col items-center justify-center py-10 text-center">
                        <span className="material-symbols-outlined text-5xl text-gray-200 mb-4">schema</span>
                        <h4 className="text-sm font-bold text-gray-500 mb-6 uppercase tracking-wider">Wie soll dieser Vorgang verknüpft werden?</h4>
                        <div className="flex gap-4">
                            <button 
                                onClick={handleSetAsLead}
                                className="px-6 py-3 bg-white dark:bg-gray-800 border-2 border-blue-100 dark:border-blue-900 rounded-xl hover:border-blue-500 transition-all flex flex-col items-center gap-2 group shadow-sm"
                            >
                                <span className="material-symbols-outlined text-blue-500 group-hover:scale-110 transition-transform">star</span>
                                <span className="text-xs font-black uppercase tracking-tight">Dieser ist Hauptvorgang</span>
                            </button>
                            <button 
                                onClick={handleStartSearchSub}
                                className="px-6 py-3 bg-white dark:bg-gray-800 border-2 border-slate-100 dark:border-slate-800 rounded-xl hover:border-blue-500 transition-all flex flex-col items-center gap-2 group shadow-sm"
                            >
                                <span className="material-symbols-outlined text-slate-400 group-hover:text-blue-500 group-hover:scale-110 transition-transform">low_priority</span>
                                <span className="text-xs font-black uppercase tracking-tight">Einer Hauptakte zuweisen</span>
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-8">
                        <div className="flex flex-col items-center">
                            {/* THE LEAD (TOP) */}
                            <div className={`w-full max-w-md p-4 rounded-2xl border-2 shadow-sm flex items-center gap-4 transition-all ${mode === 'IS_LEAD' ? 'bg-indigo-600 border-indigo-700 text-white ring-4 ring-indigo-500/10' : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700'}`}>
                                <div className={`size-12 rounded-xl flex items-center justify-center border ${mode === 'IS_LEAD' ? 'bg-white/20 border-white/30 text-white' : 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 border-indigo-200'}`}>
                                    <span className="material-symbols-outlined text-2xl">stars</span>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="text-[10px] font-black uppercase opacity-70 tracking-widest mb-0.5">Hauptvorgang (Lead)</div>
                                    {mode === 'IS_LEAD' ? (
                                        <>
                                            <div className="font-mono font-bold text-sm">{currentCase.number}</div>
                                            <div className="text-xs truncate font-medium opacity-90">{currentCase.delict}</div>
                                        </>
                                    ) : leadCase ? (
                                        <>
                                            <div className="font-mono font-bold text-sm text-gray-900 dark:text-white">{leadCase.number}</div>
                                            <div className="text-xs truncate font-medium text-gray-500 dark:text-gray-400">{leadCase.delict}</div>
                                        </>
                                    ) : (
                                        <div className="text-xs italic text-gray-400">Kein Hauptvorgang gewählt</div>
                                    )}
                                </div>
                                {mode === 'IS_SUBORDINATE' && !leadCase && (
                                    <button onClick={() => setIsSelecterOpen(true)} className="px-3 py-1.5 bg-blue-600 text-white rounded-lg text-[10px] font-bold uppercase shadow-sm">Wählen</button>
                                )}
                            </div>

                            <div className="h-8 w-0.5 bg-gray-200 dark:bg-gray-800 my-1 relative">
                                <div className="absolute top-0 bottom-0 -left-1.5 -right-1.5 flex items-center justify-center">
                                    <span className="material-symbols-outlined text-xs text-gray-300">expand_more</span>
                                </div>
                            </div>

                            <div className="w-full space-y-4">
                                {mode === 'IS_SUBORDINATE' && (
                                    <div className="w-full max-w-md mx-auto space-y-3">
                                        <div className="p-4 rounded-2xl border-2 border-blue-200 bg-blue-50 dark:bg-blue-900/10 dark:border-blue-800 shadow-sm flex items-center gap-4">
                                            <div className="size-10 rounded-xl bg-blue-600 text-white flex items-center justify-center">
                                                <span className="material-symbols-outlined text-xl">folder_open</span>
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-0.5">Dieser Vorgang (Neben)</div>
                                                <div className="font-mono font-bold text-sm text-blue-900 dark:text-blue-100">{currentCase.number}</div>
                                            </div>
                                            <span className="text-[10px] font-black bg-blue-200 text-blue-800 px-1.5 py-0.5 rounded">AKTUELL</span>
                                        </div>

                                        {/* NEW: Subordinate Context Input */}
                                        <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm animate-in fade-in slide-in-from-top-1">
                                            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Kontext / Rolle des Nebenvorgangs</label>
                                            <div className="relative">
                                                <span className="material-symbols-outlined absolute left-3 top-2.5 text-gray-400 text-lg">label</span>
                                                <input 
                                                    type="text" 
                                                    className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-900 border-none rounded-lg text-sm font-bold focus:ring-2 focus:ring-blue-500/20 placeholder:font-normal"
                                                    placeholder="z.B. Nebenanzeige BTM, Verstoß WaffG..."
                                                    value={subordinateContext}
                                                    onChange={e => handleContextChange(e.target.value)}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {mode === 'IS_LEAD' && (
                                    <div className="space-y-3 max-w-2xl mx-auto w-full">
                                        {subordinates.map(sub => (
                                            <div key={sub.id} className="flex items-center gap-4 p-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl hover:border-blue-300 transition-all group">
                                                <div className="size-10 rounded-lg bg-gray-50 dark:bg-gray-700 flex items-center justify-center text-gray-400">
                                                    <span className="material-symbols-outlined">link</span>
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-xs font-mono font-bold text-primary">{sub.number}</p>
                                                    <p className="text-xs font-medium text-gray-600 dark:text-gray-400 truncate">{sub.delict}</p>
                                                </div>
                                                <button onClick={() => removeLink(sub.id)} className="p-2 text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all">
                                                    <span className="material-symbols-outlined text-lg">delete</span>
                                                </button>
                                            </div>
                                        ))}
                                        
                                        <button 
                                            onClick={() => setIsSelecterOpen(true)}
                                            className="w-full py-4 border-2 border-dashed border-gray-100 dark:border-gray-800 rounded-xl flex flex-col items-center justify-center text-gray-400 hover:border-blue-300 hover:bg-blue-50/30 transition-all group"
                                        >
                                            <span className="material-symbols-outlined text-3xl mb-1 group-hover:scale-110 transition-transform">add_circle</span>
                                            <span className="text-[10px] font-black uppercase tracking-widest">Nebenvorgang hinzufügen</span>
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* --- CONSTANTS INHERITANCE SECTION --- */}
                        {(mode === 'IS_SUBORDINATE' || linkedGroupIds.length > 0) && sourceCases.length > 0 && (
                            <div className="mt-6 border-t border-gray-100 dark:border-gray-800 pt-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
                                <div className="flex justify-between items-end mb-6">
                                    <div>
                                        <h3 className="text-sm font-black text-gray-900 dark:text-white uppercase tracking-wider">Datenübernahme (Konstanten)</h3>
                                        <p className="text-xs text-gray-500 mt-1">Wählen Sie Objekte aus verknüpften Vorgängen oder Gruppen, die als schreibgeschützte Konstanten übernommen werden sollen.</p>
                                    </div>
                                    <div className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded border border-blue-100 uppercase tracking-widest">
                                        {inheritedEntityIds.length} Konstanten aktiv
                                    </div>
                                </div>

                                <div className="space-y-8">
                                    {sourceCases.map(sourceCase => (
                                        <div key={sourceCase.id} className="space-y-4">
                                            <div className="flex items-center gap-2 border-b border-gray-50 dark:border-gray-800 pb-2">
                                                <span className="material-symbols-outlined text-sm text-gray-400">source</span>
                                                <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Quelle: {sourceCase.number} ({sourceCase.delict})</span>
                                            </div>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                {/* Sub-Section: People */}
                                                {(sourceCase.people || []).length > 0 && (
                                                    <div className="space-y-3">
                                                        <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest pl-1">Personen</h4>
                                                        <div className="space-y-1">
                                                            {sourceCase.people!.map(p => (
                                                                <label 
                                                                    key={p.id} 
                                                                    className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                                                                        inheritedEntityIds.includes(p.id) 
                                                                        ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-300 dark:border-blue-700 ring-1 ring-blue-200 shadow-sm' 
                                                                        : 'bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-800 hover:border-gray-300'
                                                                    }`}
                                                                >
                                                                    <input 
                                                                        type="checkbox" 
                                                                        className="rounded text-primary focus:ring-primary size-4"
                                                                        checked={inheritedEntityIds.includes(p.id)}
                                                                        onChange={() => toggleInheritance(p.id)}
                                                                    />
                                                                    <div className="flex-1 min-w-0">
                                                                        <div className="text-sm font-bold text-gray-900 dark:text-white truncate">{p.lastName}, {p.firstName}</div>
                                                                        <div className="text-[10px] text-gray-400 uppercase">{p.role}</div>
                                                                    </div>
                                                                    <span className="material-symbols-outlined text-gray-300 text-sm">lock</span>
                                                                </label>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Sub-Section: Items */}
                                                {(sourceCase.items || []).length > 0 && (
                                                    <div className="space-y-3">
                                                        <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest pl-1">Sachen</h4>
                                                        <div className="space-y-1">
                                                            {sourceCase.items!.map(i => (
                                                                <label 
                                                                    key={i.id} 
                                                                    className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                                                                        inheritedEntityIds.includes(i.id) 
                                                                        ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-300 dark:border-blue-700 ring-1 ring-blue-200 shadow-sm' 
                                                                        : 'bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-800 hover:border-gray-300'
                                                                    }`}
                                                                >
                                                                    <input 
                                                                        type="checkbox" 
                                                                        className="rounded text-primary focus:ring-primary size-4"
                                                                        checked={inheritedEntityIds.includes(i.id)}
                                                                        onChange={() => toggleInheritance(i.id)}
                                                                    />
                                                                    <div className="flex-1 min-w-0">
                                                                        <div className="text-sm font-bold text-gray-900 dark:text-white truncate">{i.name}</div>
                                                                        <div className="text-[10px] text-gray-400 uppercase">{i.category}</div>
                                                                    </div>
                                                                    <span className="material-symbols-outlined text-gray-300 text-sm">lock</span>
                                                                </label>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>

            <CaseSelecter 
                isOpen={isSelecterOpen}
                onClose={() => setIsSelecterOpen(false)}
                existingCases={INITIAL_CASES.filter(c => c.id !== currentCase.id)}
                onConfirm={handleSelecterConfirm}
                title={mode === 'IS_LEAD' ? 'Nebenvorgang hinzufügen' : 'Hauptvorgang wählen'}
                description={mode === 'IS_LEAD' ? 'Suchen Sie einen Vorgang, der diesem als Nebenvorgang zugeordnet werden soll.' : 'Suchen Sie den übergeordneten Hauptvorgang.'}
                confirmLabel="Verknüpfen"
            />
        </div>
    );
};
