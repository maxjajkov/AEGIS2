
import React, { useState, useMemo, useEffect } from 'react';
import { Case, Person, Item, Location, Event, OpenCase } from '../../types';

interface CaseSelecterProps {
    isOpen: boolean;
    onClose: () => void;
    existingCases?: Case[]; // If present, step 1 is selecting a target case
    sourceData?: OpenCase['data']; // If present, step 2 is selecting specific objects
    onConfirm: (targetCase: Case | null, selectedData?: OpenCase['data']) => void;
    title: string;
    description?: string;
    confirmLabel?: string;
}

type FlowStep = 'TARGET' | 'OBJECTS';

export const CaseSelecter: React.FC<CaseSelecterProps> = ({
    isOpen,
    onClose,
    existingCases,
    sourceData,
    onConfirm,
    title,
    description,
    confirmLabel = 'Übernehmen'
}) => {
    const [flowStep, setFlowStep] = useState<FlowStep>('TARGET');
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedTargetCase, setSelectedTargetCase] = useState<Case | null>(null);
    const [selectedObjIds, setSelectedObjIds] = useState<Set<string>>(new Set());

    // Initialize flow and data on open
    useEffect(() => {
        if (isOpen) {
            setSearchTerm('');
            setSelectedTargetCase(null);
            
            // Auto-select all objects if sourceData is provided
            if (sourceData) {
                const ids = new Set<string>();
                sourceData.people?.forEach(p => ids.add(`person-${p.id}`));
                sourceData.items?.forEach(i => ids.add(`item-${i.id}`));
                sourceData.locations?.forEach(l => ids.add(`location-${l.id}`));
                sourceData.events?.forEach(e => ids.add(`event-${e.id}`));
                setSelectedObjIds(ids);
            } else {
                setSelectedObjIds(new Set());
            }

            // Decide start step
            if (existingCases && existingCases.length > 0) {
                setFlowStep('TARGET');
            } else {
                setFlowStep('OBJECTS');
            }
        }
    }, [isOpen, existingCases, sourceData]);

    const filteredCases = useMemo(() => {
        if (!existingCases) return [];
        return existingCases.filter(c => 
            c.number.toLowerCase().includes(searchTerm.toLowerCase()) ||
            c.delict.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [existingCases, searchTerm]);

    const handleSelectTarget = (c: Case) => {
        if (sourceData) {
            setSelectedTargetCase(c);
            setFlowStep('OBJECTS');
        } else {
            // Target only mode
            onConfirm(c);
            onClose();
        }
    };

    const toggleObj = (id: string) => {
        setSelectedObjIds(prev => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
    };

    // Fix: Added missing handleToggleAll function to handle 'All' and 'None' selection buttons
    const handleToggleAll = (selectAll: boolean) => {
        if (!sourceData) return;
        if (selectAll) {
            const ids = new Set<string>();
            sourceData.people?.forEach(p => ids.add(`person-${p.id}`));
            sourceData.items?.forEach(i => ids.add(`item-${i.id}`));
            sourceData.locations?.forEach(l => ids.add(`location-${l.id}`));
            sourceData.events?.forEach(e => ids.add(`event-${e.id}`));
            setSelectedObjIds(ids);
        } else {
            setSelectedObjIds(new Set());
        }
    };

    const handleFinalize = () => {
        if (!sourceData) {
            onConfirm(selectedTargetCase);
        } else {
            const filteredData: OpenCase['data'] = {
                people: sourceData.people?.filter(p => selectedObjIds.has(`person-${p.id}`)),
                items: sourceData.items?.filter(i => selectedObjIds.has(`item-${i.id}`)),
                locations: sourceData.locations?.filter(l => selectedObjIds.has(`location-${l.id}`)),
                events: sourceData.events?.filter(e => selectedObjIds.has(`event-${e.id}`))
            };
            onConfirm(selectedTargetCase, filteredData);
        }
        onClose();
    };

    if (!isOpen) return null;

    const renderObjectSelection = () => {
        if (!sourceData) return null;
        const sections = [
            { title: 'Personen', icon: 'person', list: sourceData.people, type: 'person' },
            { title: 'Sachen', icon: 'work', list: sourceData.items, type: 'item' },
            { title: 'Orte', icon: 'location_on', list: sourceData.locations, type: 'location' },
            { title: 'Ereignisse', icon: 'event', list: sourceData.events, type: 'event' },
        ];

        return (
            <div className="space-y-6">
                {sections.map(sec => {
                    if (!sec.list || sec.list.length === 0) return null;
                    return (
                        <div key={sec.type}>
                            <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                                <span className="material-symbols-outlined text-sm">{sec.icon}</span> {sec.title}
                            </h4>
                            <div className="space-y-1">
                                {sec.list.map((item: any) => {
                                    const id = `${sec.type}-${item.id}`;
                                    const isSelected = selectedObjIds.has(id);
                                    let label = item.name || item.title || item.street || 'Unbenannt';
                                    if (item.lastName) label = `${item.lastName}, ${item.firstName}`;
                                    
                                    return (
                                        <label 
                                            key={id} 
                                            className={`flex items-center p-3 rounded-xl border cursor-pointer transition-all ${
                                                isSelected 
                                                ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-300 dark:border-blue-700' 
                                                : 'bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-800 hover:border-gray-300'
                                            }`}
                                        >
                                            <input 
                                                type="checkbox" 
                                                className="rounded text-primary focus:ring-primary size-4 mr-3"
                                                checked={isSelected}
                                                onChange={() => toggleObj(id)}
                                            />
                                            <div className="flex-1">
                                                <span className="text-sm font-bold text-gray-900 dark:text-white">{label}</span>
                                                {item.role && <span className="text-[10px] text-gray-400 ml-2 uppercase">{item.role}</span>}
                                            </div>
                                        </label>
                                    );
                                })}
                            </div>
                        </div>
                    );
                })}
            </div>
        );
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-2xl border border-gray-200 dark:border-gray-700 flex flex-col max-h-[85vh] overflow-hidden animate-in zoom-in-95 duration-200">
                
                {/* Modal Header */}
                <div className="px-6 py-5 border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50 flex justify-between items-center">
                    <div>
                        <h3 className="text-xl font-black text-gray-900 dark:text-white uppercase tracking-tight leading-none">{title}</h3>
                        {description && <p className="text-sm text-gray-500 mt-1">{description}</p>}
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors text-gray-400 hover:text-gray-600">
                        <span className="material-symbols-outlined text-2xl">close</span>
                    </button>
                </div>

                {/* Search Bar (Only in TARGET step) */}
                {flowStep === 'TARGET' && (
                    <div className="p-4 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 sticky top-0 z-10">
                        <div className="relative">
                            <span className="material-symbols-outlined absolute left-3 top-2.5 text-gray-400">search</span>
                            <input 
                                autoFocus
                                type="text" 
                                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-gray-800 border-none rounded-xl text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                                placeholder="Vorgangsnummer oder Delikt suchen..."
                                value={searchTerm}
                                onChange={e => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>
                )}

                {/* Main Content Area */}
                <div className="flex-1 overflow-y-auto custom-scrollbar p-6 bg-gray-50/30 dark:bg-black/10">
                    {flowStep === 'TARGET' ? (
                        <div className="space-y-1">
                            {filteredCases.map(c => (
                                <button 
                                    key={c.id}
                                    onClick={() => handleSelectTarget(c)}
                                    className="w-full text-left p-4 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-xl border border-transparent hover:border-blue-100 dark:hover:border-blue-800 group transition-all"
                                >
                                    <div className="flex justify-between items-start">
                                        <div className="min-w-0 flex-1">
                                            <div className="font-mono text-xs font-bold text-primary mb-0.5 group-hover:underline">{c.number}</div>
                                            <div className="text-sm font-black text-gray-900 dark:text-white truncate">{c.delict}</div>
                                            <div className="flex items-center gap-3 mt-1.5 text-[10px] text-gray-500 font-bold uppercase tracking-wider">
                                                <span className="flex items-center gap-1"><span className="material-symbols-outlined text-sm">person</span> {c.agent}</span>
                                                <span className="flex items-center gap-1"><span className="material-symbols-outlined text-sm">apartment</span> {c.station?.split(' ')[0]}</span>
                                            </div>
                                        </div>
                                        <span className="material-symbols-outlined text-gray-300 group-hover:text-primary transition-all">arrow_forward</span>
                                    </div>
                                </button>
                            ))}
                            {filteredCases.length === 0 && (
                                <div className="text-center py-20 text-gray-400 flex flex-col items-center">
                                    <span className="material-symbols-outlined text-5xl mb-3 opacity-20">search_off</span>
                                    <p className="text-sm font-bold">Keine Vorgänge gefunden</p>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="animate-in slide-in-from-right-4 duration-300">
                            {selectedTargetCase && (
                                <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/10 rounded-xl border border-blue-100 dark:border-blue-800 flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="size-10 rounded-lg bg-blue-600 text-white flex items-center justify-center">
                                            <span className="material-symbols-outlined">folder</span>
                                        </div>
                                        <div>
                                            <span className="text-[10px] font-black text-blue-600 uppercase">Zielvorgang</span>
                                            <p className="text-sm font-bold text-gray-900 dark:text-white leading-none">{selectedTargetCase.number}</p>
                                        </div>
                                    </div>
                                    <button 
                                        onClick={() => setFlowStep('TARGET')}
                                        className="text-[10px] font-black text-gray-400 hover:text-red-500 uppercase tracking-widest"
                                    >
                                        Ändern
                                    </button>
                                </div>
                            )}
                            
                            <div className="flex justify-between items-center mb-4 px-1">
                                <h3 className="text-xs font-black text-gray-500 uppercase tracking-widest">Objekte zur Übernahme wählen</h3>
                                <div className="flex gap-2">
                                    <button onClick={() => handleToggleAll(true)} className="text-[10px] font-bold text-primary hover:underline">Alle</button>
                                    <span className="text-gray-300">|</span>
                                    <button onClick={() => handleToggleAll(false)} className="text-[10px] font-bold text-gray-400 hover:text-primary">Keine</button>
                                </div>
                            </div>

                            {renderObjectSelection()}
                        </div>
                    )}
                </div>

                {/* Footer Actions */}
                <div className="p-4 border-t border-gray-100 dark:border-gray-800 flex justify-end gap-3 bg-white dark:bg-gray-900">
                    <button onClick={onClose} className="px-6 py-2.5 text-xs font-bold text-gray-500 hover:text-gray-700">ABBRECHEN</button>
                    {flowStep === 'OBJECTS' && (
                        <button 
                            onClick={handleFinalize}
                            disabled={selectedObjIds.size === 0}
                            className="px-8 py-2.5 bg-primary text-white rounded-xl font-black text-xs shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <span className="material-symbols-outlined">check</span>
                            {confirmLabel} ({selectedObjIds.size})
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};
