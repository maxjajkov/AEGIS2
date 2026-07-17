
import React, { useState } from 'react';
import { Case, OpenCase } from '../../types';
import { CaseSelecter } from '../shared/CaseSelecter';

interface ImportProps {
  cases: OpenCase[];
  existingCases: Case[];
  onSelectCase: (c: Case) => void;
  onImport?: (openCase: OpenCase, selectedData: OpenCase['data']) => void;
  onMerge?: (targetId: string, openCase: OpenCase, selectedData: OpenCase['data']) => void;
}

const DigitalStamp: React.FC<{ date: string, id: string, source: string }> = ({ date, id, source }) => {
    return (
        <div className="flex gap-3 items-center select-none pointer-events-none p-3 border border-red-200 dark:border-red-900/30 rounded bg-red-50/10 w-fit">
            <div className="size-12 bg-white p-0.5 border border-gray-200 shadow-sm grid grid-cols-6 grid-rows-6 gap-[1px]">
                {[...Array(36)].map((_, i) => (
                    <div key={i} className={`bg-black ${Math.random() > 0.4 ? 'opacity-100' : 'opacity-0'}`}></div>
                ))}
            </div>
            <div className="flex flex-col justify-between h-12">
                <div className="text-[9px] font-black uppercase text-red-600 tracking-widest leading-none">
                    Eingangssignatur
                </div>
                <div className="font-mono text-xs text-gray-900 font-bold leading-tight">
                    {new Date(date).toLocaleDateString('de-DE')}
                    <br/>
                    {new Date(date).toLocaleTimeString('de-DE')}
                </div>
                <div className="text-[8px] text-gray-400 font-mono leading-none">
                    Ref: {id}<br/>
                    Sys: {source}
                </div>
            </div>
        </div>
    );
};

export const Import: React.FC<ImportProps> = ({ cases, existingCases, onSelectCase, onImport, onMerge }) => {
    const [selectedItemId, setSelectedItemId] = useState<string | null>(cases.length > 0 ? cases[0].id : null);
    const [activeTab, setActiveTab] = useState<'ALL' | 'ELS' | 'EXT' | 'OWI' | 'JUSTIZ'>('ALL');
    
    // Modal Management
    const [selecterMode, setSelecterMode] = useState<'IMPORT' | 'MERGE' | null>(null);

    const selectedItem = cases.find(i => i.id === selectedItemId);

    const getFilteredItems = () => {
        if (activeTab === 'ALL') return cases;
        return cases.filter(i => i.source === activeTab);
    };

    const handleSelecterConfirm = (targetCase: Case | null, filteredData?: OpenCase['data']) => {
        if (!selectedItem || !filteredData) return;

        if (selecterMode === 'MERGE' && targetCase && onMerge) {
            onMerge(targetCase.id, selectedItem, filteredData);
        } else if (selecterMode === 'IMPORT' && onImport) {
            onImport(selectedItem, filteredData);
        }

        setSelecterMode(null);
        // Auto select next if available
        if (cases.length > 1) {
             const idx = cases.findIndex(c => c.id === selectedItem.id);
             const nextIdx = idx < cases.length - 1 ? idx + 1 : idx - 1;
             if(nextIdx >= 0) setSelectedItemId(cases[nextIdx].id);
             else setSelectedItemId(null);
        } else {
            setSelectedItemId(null);
        }
    };

    const renderDetailView = (item: OpenCase) => {
        return (
            <div className="w-full max-w-4xl mx-auto bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-300">
                <div className="bg-white dark:bg-gray-800 p-6 border-b border-gray-200 dark:border-gray-700 flex justify-between items-start">
                    <div className="flex gap-4">
                        <div className="size-12 rounded-xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-800">
                            <span className="material-symbols-outlined text-2xl">{item.sourceIcon}</span>
                        </div>
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                                <h2 className="text-xl font-bold text-gray-900 dark:text-white leading-none">{item.delict}</h2>
                                {item.priority === 'Sofort' || item.priority === 'Hoch' ? <span className="bg-red-100 text-red-700 text-[10px] font-bold px-2 py-0.5 rounded uppercase">Eilt</span> : null}
                            </div>
                            <div className="flex items-center gap-2 text-xs text-gray-500">
                                <span className="font-bold">{item.sourceLabel}</span>
                                <span>•</span>
                                <span className="font-mono bg-gray-100 dark:bg-gray-700 px-1.5 rounded">{item.sourceRef}</span>
                                <span>•</span>
                                <span className="flex items-center gap-1"><span className="material-symbols-outlined text-xs">domain</span> {item.origin}</span>
                            </div>
                        </div>
                    </div>
                    <div className="opacity-70 scale-90 origin-top-right">
                        <DigitalStamp date={new Date().toISOString()} id={item.id} source={item.source} />
                    </div>
                </div>

                <div className="p-8 bg-gray-50/50 dark:bg-gray-900/50 space-y-6">
                    <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm">
                        <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Sachverhalt / Meldung</h3>
                        <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{item.description}</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {item.data.people && item.data.people.length > 0 && (
                            <div className="space-y-2">
                                <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2 border-b border-gray-200 dark:border-gray-700 pb-1">
                                    <span className="material-symbols-outlined text-sm">person</span> Personen ({item.data.people.length})
                                </h3>
                                {item.data.people.map(p => (
                                    <div key={p.id} className="bg-white dark:bg-gray-800 p-3 rounded-lg border border-gray-200 dark:border-gray-700 flex justify-between items-center">
                                        <div className="min-w-0 flex-1 pr-2">
                                            <div className="text-sm font-bold text-gray-900 dark:text-white truncate">{p.firstName} {p.lastName}</div>
                                            <div className="text-xs text-gray-500 truncate">{p.address}</div>
                                        </div>
                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${p.roleShort === 'B' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>{p.role}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                        {item.data.items && item.data.items.length > 0 && (
                            <div className="space-y-2">
                                <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2 border-b border-gray-200 dark:border-gray-700 pb-1">
                                    <span className="material-symbols-outlined text-sm">work</span> Sachen ({item.data.items.length})
                                </h3>
                                {item.data.items.map(i => (
                                    <div key={i.id} className="bg-white dark:bg-gray-800 p-3 rounded-lg border border-gray-200 dark:border-gray-700 flex justify-between items-center">
                                        <div className="min-w-0 flex-1 pr-2">
                                            <div className="text-sm font-bold text-gray-900 dark:text-white truncate">{i.name}</div>
                                            <div className="text-xs text-gray-500 truncate">{i.serialNumber || i.description}</div>
                                        </div>
                                        <span className="text-[10px] font-bold bg-gray-100 text-gray-600 px-2 py-0.5 rounded uppercase">{i.category}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                <div className="bg-white dark:bg-gray-800 p-4 border-t border-gray-100 dark:border-gray-800 flex justify-between items-center sticky bottom-0 z-10">
                    <div className="text-xs text-gray-500">
                        Status: <span className="font-bold">{item.status}</span>
                    </div>
                    <div className="flex gap-2">
                        <button 
                            onClick={() => setSelecterMode('MERGE')}
                            className="px-4 py-2 bg-white border border-gray-300 dark:border-gray-600 dark:bg-gray-800 text-gray-700 dark:text-white text-xs font-bold rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center gap-2"
                        >
                            <span className="material-symbols-outlined text-sm">post_add</span>
                            AN BESTEHENDEN VORGANG ANFÜGEN
                        </button>
                        <button 
                            onClick={() => setSelecterMode('IMPORT')}
                            className="px-6 py-2.5 bg-primary text-white text-xs font-bold rounded-lg shadow-md hover:bg-primary/90 transition-all flex items-center gap-2"
                        >
                            <span className="material-symbols-outlined text-sm">input</span>
                            ALS NEUEN VORGANG ANLEGEN
                        </button>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <section className="flex-1 flex flex-col bg-background-light dark:bg-background-dark overflow-hidden relative">
            <div className="px-6 pt-4 pb-4 shrink-0 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 z-10">
                <div className="flex justify-between items-center mb-4">
                    <div>
                        <h1 className="text-xl font-black text-gray-900 dark:text-white flex items-center gap-3">
                            <span className="material-symbols-outlined text-primary text-2xl">move_to_inbox</span>
                            Import / Eingang
                        </h1>
                        <p className="text-xs text-gray-500 mt-0.5 ml-9">Zentrale Erfassung eingehender Daten aus ELS, Online-Wache und ext. Systemen.</p>
                    </div>
                    <div className="bg-orange-50 dark:bg-orange-900/20 px-3 py-1.5 rounded-lg border border-orange-100 dark:border-orange-800 text-[10px] text-orange-800 dark:text-orange-300 font-bold uppercase flex items-center gap-2">
                        <span className="material-symbols-outlined text-sm animate-pulse">notifications_active</span>
                        {cases.length} Offene Eingänge
                    </div>
                </div>
                
                <div className="flex gap-1">
                    {(['ALL', 'ELS', 'OWI', 'EXT', 'JUSTIZ'] as const).map(tab => (
                        <button 
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`px-4 py-2 text-xs font-bold rounded-t-lg transition-colors ${activeTab === tab ? 'bg-gray-100 dark:bg-gray-800 text-primary border-b-2 border-primary' : 'text-gray-500 hover:bg-gray-50'}`}
                        >
                            {tab === 'ALL' ? 'Alle' : tab === 'EXT' ? 'Behörden' : tab}
                        </button>
                    ))}
                </div>
            </div>

            <div className="flex-1 flex overflow-hidden">
                <div className="w-[350px] flex flex-col border-r border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
                    <div className="p-2 border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/50 flex gap-2">
                        <input type="text" placeholder="Suche..." className="flex-1 text-xs border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-1.5 bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary/20" />
                        <button className="p-1.5 bg-white dark:bg-gray-800 border border-gray-200 rounded-lg text-gray-500 hover:text-primary"><span className="material-symbols-outlined text-lg">sort</span></button>
                    </div>
                    <div className="flex-1 overflow-y-auto custom-scrollbar">
                        {getFilteredItems().length === 0 ? (
                            <div className="text-center py-20 px-6 text-gray-400">
                                <span className="material-symbols-outlined text-4xl mb-2 opacity-30">inbox</span>
                                <p className="text-xs">Keine Eingänge vorhanden.</p>
                            </div>
                        ) : (
                            getFilteredItems().map(item => (
                                <div key={item.id} onClick={() => setSelectedItemId(item.id)} className={`p-4 border-b border-gray-100 dark:border-gray-800 cursor-pointer transition-all hover:bg-gray-50 dark:hover:bg-gray-800 relative group ${selectedItemId === item.id ? 'bg-blue-50 dark:bg-blue-900/10' : ''}`}>
                                    {selectedItemId === item.id && <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary"></div>}
                                    <div className="flex justify-between items-start mb-1">
                                        <div className="flex items-center gap-2"><span className="text-[10px] font-bold uppercase text-gray-400 tracking-wider truncate max-w-[120px]">{item.sourceLabel}</span></div>
                                        <span className={`text-[10px] font-mono ${item.priority === 'Sofort' || item.priority === 'Hoch' ? 'text-red-600 font-bold' : 'text-gray-400'}`}>{item.receivedAt}</span>
                                    </div>
                                    <h3 className={`text-sm mb-1 leading-tight ${selectedItemId === item.id ? 'font-bold text-primary' : 'font-semibold text-gray-900 dark:text-white'}`}>{item.delict}</h3>
                                    <p className="text-xs text-gray-500 line-clamp-2 mb-2">{item.description}</p>
                                    <div className="flex items-center gap-2 mt-1">
                                        <span className="text-[9px] font-mono bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded text-gray-600 dark:text-gray-400">{item.sourceRef}</span>
                                        <span className="text-[9px] text-gray-400 flex items-center gap-1"><span className="material-symbols-outlined text-[10px]">location_on</span> {item.locationString}</span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                <div className="flex-1 bg-gray-100 dark:bg-black/20 overflow-hidden flex flex-col relative">
                    {selectedItem ? (
                        <div className="flex-1 overflow-y-auto custom-scrollbar p-8 flex justify-center">
                            {renderDetailView(selectedItem)}
                        </div>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
                            <span className="material-symbols-outlined text-6xl mb-4 opacity-20">move_to_inbox</span>
                            <p className="text-sm font-medium">Wählen Sie einen Eintrag zur Bearbeitung</p>
                        </div>
                    )}
                </div>
            </div>

            {/* SHARED COMPONENT FLOW */}
            <CaseSelecter 
                isOpen={!!selecterMode}
                onClose={() => setSelecterMode(null)}
                existingCases={selecterMode === 'MERGE' ? existingCases : undefined}
                sourceData={selectedItem?.data}
                onConfirm={handleSelecterConfirm}
                title={selecterMode === 'MERGE' ? 'Daten anfügen' : 'Daten übernehmen'}
                description={selecterMode === 'MERGE' ? 'Wählen Sie einen Zielvorgang und die Objekte aus.' : 'Wählen Sie die Objekte für den neuen Vorgang aus.'}
                confirmLabel={selecterMode === 'MERGE' ? 'Anfügen' : 'Importieren'}
            />

        </section>
    );
};
