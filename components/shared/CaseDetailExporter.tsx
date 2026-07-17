
import React, { useState } from 'react';
import { Case, Person, Item, Location, Event } from '../../types';
import { INITIAL_CASES } from '../../data';

interface CaseDetailExporterProps {
    isOpen: boolean;
    onClose: () => void;
    onExport: (data: { 
        caseNumber: string, 
        person?: Person, 
        item?: Item, 
        location?: Location, 
        event?: Event 
    }) => void;
}

export const CaseDetailExporter: React.FC<CaseDetailExporterProps> = ({ isOpen, onClose, onExport }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCase, setSelectedCase] = useState<Case | null>(null);
    const [selectedPersonId, setSelectedPersonId] = useState<string | null>(null);
    const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
    const [selectedLocationId, setSelectedLocationId] = useState<string | null>(null);
    const [selectedEventId, setSelectedEventId] = useState<string | null>(null);

    if (!isOpen) return null;

    const filteredCases = INITIAL_CASES.filter(c => 
        c.number.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.delict.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleConfirm = () => {
        if (!selectedCase) return;
        const person = selectedCase.people?.find(p => p.id === selectedPersonId);
        const item = selectedCase.items?.find(i => i.id === selectedItemId);
        const location = selectedCase.locations?.find(l => l.id === selectedLocationId);
        const event = selectedCase.events?.find(e => e.id === selectedEventId);
        
        onExport({
            caseNumber: selectedCase.number,
            person,
            item,
            location,
            event
        });
        onClose();
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-5xl border border-gray-200 dark:border-gray-700 flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200">
                <div className="px-6 py-5 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center bg-gray-50 dark:bg-gray-800/50">
                    <div className="flex items-center gap-3">
                        <div className="size-10 bg-primary/10 rounded-lg flex items-center justify-center text-primary">
                            <span className="material-symbols-outlined text-2xl">file_export</span>
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-gray-900 dark:text-white">Objekt-Export (Kategorie-Auswahl)</h2>
                            <p className="text-xs text-gray-500">Wählen Sie pro Kategorie maximal ein Objekt zur Übernahme aus.</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="material-symbols-outlined text-gray-400 hover:text-gray-600">close</button>
                </div>

                <div className="flex-1 flex overflow-hidden">
                    {/* Case List */}
                    <div className="w-1/3 border-r border-gray-100 dark:border-gray-800 flex flex-col bg-gray-50/30 dark:bg-black/10">
                        <div className="p-4 border-b border-gray-100 dark:border-gray-800">
                            <div className="relative">
                                <span className="material-symbols-outlined absolute left-3 top-2 text-gray-400 text-lg">search</span>
                                <input 
                                    autoFocus
                                    className="w-full pl-9 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm"
                                    placeholder="Vorgang suchen..."
                                    value={searchTerm}
                                    onChange={e => setSearchTerm(e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-1">
                            {filteredCases.map(c => (
                                <button 
                                    key={c.id}
                                    onClick={() => { 
                                        setSelectedCase(c); 
                                        setSelectedPersonId(null); 
                                        setSelectedItemId(null); 
                                        setSelectedLocationId(null);
                                        setSelectedEventId(null);
                                    }}
                                    className={`w-full text-left p-3 rounded-xl transition-all border ${selectedCase?.id === c.id ? 'bg-primary/10 border-primary shadow-sm' : 'bg-white dark:bg-gray-800 border-transparent hover:border-gray-200'}`}
                                >
                                    <div className="text-[10px] font-mono font-bold text-primary mb-0.5">{c.number}</div>
                                    <div className="text-sm font-bold text-gray-900 dark:text-white truncate">{c.delict}</div>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Entity Selection */}
                    <div className="w-2/3 flex flex-col bg-white dark:bg-gray-900">
                        {selectedCase ? (
                            <div className="flex-1 overflow-y-auto custom-scrollbar p-6 grid grid-cols-2 gap-x-8 gap-y-10">
                                
                                {/* Kategorie: Personen */}
                                <div className="space-y-4">
                                    <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest flex items-center gap-2 border-b pb-2">
                                        <span className="material-symbols-outlined text-sm text-red-500">person</span> Personen
                                    </h3>
                                    <div className="space-y-2">
                                        {selectedCase.people?.map(p => (
                                            <label key={p.id} className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${selectedPersonId === p.id ? 'border-red-500 bg-red-50 ring-1 ring-red-500' : 'border-gray-100 hover:border-gray-300'}`}>
                                                <input type="radio" name="export-person" className="text-red-500 focus:ring-red-500" checked={selectedPersonId === p.id} onChange={() => setSelectedPersonId(p.id)} />
                                                <div className="min-w-0"><div className="text-xs font-bold truncate">{p.lastName}, {p.firstName}</div><div className="text-[9px] text-gray-400 uppercase">{p.role}</div></div>
                                            </label>
                                        ))}
                                        {(!selectedCase.people || selectedCase.people.length === 0) && <p className="text-xs text-gray-400 italic">Keine Einträge</p>}
                                    </div>
                                </div>

                                {/* Kategorie: Sachen */}
                                <div className="space-y-4">
                                    <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest flex items-center gap-2 border-b pb-2">
                                        <span className="material-symbols-outlined text-sm text-orange-500">work</span> Sachen
                                    </h3>
                                    <div className="space-y-2">
                                        {selectedCase.items?.map(i => (
                                            <label key={i.id} className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${selectedItemId === i.id ? 'border-orange-500 bg-orange-50 ring-1 ring-orange-500' : 'border-gray-100 hover:border-gray-300'}`}>
                                                <input type="radio" name="export-item" className="text-orange-500 focus:ring-orange-500" checked={selectedItemId === i.id} onChange={() => setSelectedItemId(i.id)} />
                                                <div className="min-w-0"><div className="text-xs font-bold truncate">{i.name}</div><div className="text-[9px] text-gray-400 uppercase">{i.category}</div></div>
                                            </label>
                                        ))}
                                        {(!selectedCase.items || selectedCase.items.length === 0) && <p className="text-xs text-gray-400 italic">Keine Einträge</p>}
                                    </div>
                                </div>

                                {/* Kategorie: Orte */}
                                <div className="space-y-4">
                                    <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest flex items-center gap-2 border-b pb-2">
                                        <span className="material-symbols-outlined text-sm text-teal-500">location_on</span> Tatorte
                                    </h3>
                                    <div className="space-y-2">
                                        {selectedCase.locations?.map(l => (
                                            <label key={l.id} className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${selectedLocationId === l.id ? 'border-teal-500 bg-teal-50 ring-1 ring-teal-500' : 'border-gray-100 hover:border-gray-300'}`}>
                                                <input type="radio" name="export-location" className="text-teal-500 focus:ring-teal-500" checked={selectedLocationId === l.id} onChange={() => setSelectedLocationId(l.id)} />
                                                <div className="min-w-0"><div className="text-xs font-bold truncate">{l.name}</div><div className="text-[9px] text-gray-400 uppercase">{l.captureMode}</div></div>
                                            </label>
                                        ))}
                                        {(!selectedCase.locations || selectedCase.locations.length === 0) && <p className="text-xs text-gray-400 italic">Keine Einträge</p>}
                                    </div>
                                </div>

                                {/* Kategorie: Ereignisse */}
                                <div className="space-y-4">
                                    <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest flex items-center gap-2 border-b pb-2">
                                        <span className="material-symbols-outlined text-sm text-indigo-500">event</span> Anlässe
                                    </h3>
                                    <div className="space-y-2">
                                        {selectedCase.events?.map(e => (
                                            <label key={e.id} className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${selectedEventId === e.id ? 'border-indigo-500 bg-indigo-50 ring-1 ring-indigo-500' : 'border-gray-100 hover:border-gray-300'}`}>
                                                <input type="radio" name="export-event" className="text-indigo-500 focus:ring-indigo-500" checked={selectedEventId === e.id} onChange={() => setSelectedEventId(e.id)} />
                                                <div className="min-w-0"><div className="text-xs font-bold truncate">{e.title || e.type}</div><div className="text-[9px] text-gray-400 uppercase">{e.date}</div></div>
                                            </label>
                                        ))}
                                        {(!selectedCase.events || selectedCase.events.length === 0) && <p className="text-xs text-gray-400 italic">Keine Einträge</p>}
                                    </div>
                                </div>

                            </div>
                        ) : (
                            <div className="flex-1 flex flex-col items-center justify-center text-gray-400 text-center p-8">
                                <span className="material-symbols-outlined text-6xl mb-4 opacity-20">fact_check</span>
                                <p className="text-sm font-medium">Wählen Sie links einen Vorgang aus,<br/>um die verknüpften Objekte zu sehen.</p>
                            </div>
                        )}
                    </div>
                </div>

                <div className="p-4 border-t border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50 flex justify-end gap-3">
                    <button onClick={onClose} className="px-6 py-2.5 text-xs font-bold text-gray-500 hover:text-gray-700">ABBRECHEN</button>
                    <button 
                        onClick={handleConfirm}
                        disabled={!selectedCase}
                        className="px-8 py-2.5 bg-primary text-white rounded-xl font-bold text-xs shadow-lg shadow-primary/20 hover:bg-primary/90 disabled:opacity-50"
                    >
                        AUSWAHL ÜBERNEHMEN
                    </button>
                </div>
            </div>
        </div>
    );
};
