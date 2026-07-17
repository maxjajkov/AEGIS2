
import React, { useState, useMemo } from 'react';
import { TowingEntry, INITIAL_TOWING_ENTRIES } from './TowingRegisterEntries';
import { TowingSidebar } from './TowingSidebar';

export const TowingRegister: React.FC = () => {
    const [entries, setEntries] = useState<TowingEntry[]>(INITIAL_TOWING_ENTRIES);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [editingEntry, setEditingEntry] = useState<TowingEntry | null>(null);
    const [searchTerm, setSearchTerm] = useState('');

    const generateNextId = () => {
        const year = new Date().getFullYear();
        // Simple logic: count entries for current year or overall max
        const maxNum = entries.reduce((acc, curr) => {
            const numPart = parseInt(curr.id.split('-').pop() || '0');
            return numPart > acc ? numPart : acc;
        }, 0);
        const nextNum = (maxNum + 1).toString().padStart(3, '0');
        return `ABS-${year}-${nextNum}`;
    };

    const nextId = useMemo(() => generateNextId(), [entries]);

    const handleSaveEntry = (newEntry: TowingEntry) => {
        if (editingEntry) {
            setEntries(prev => prev.map(e => e.id === newEntry.id ? newEntry : e));
        } else {
            setEntries([newEntry, ...entries]);
        }
        setIsSidebarOpen(false);
        setEditingEntry(null);
    };

    const handleDeleteEntry = (id: string) => {
        setEntries(prev => prev.filter(e => e.id !== id));
        setIsSidebarOpen(false);
        setEditingEntry(null);
    };

    const handleRowClick = (entry: TowingEntry) => {
        setEditingEntry(entry);
        setIsSidebarOpen(true);
    };

    const handleNewEntry = () => {
        setEditingEntry(null);
        setIsSidebarOpen(true);
    };

    const filteredEntries = entries.filter(e => 
        e.plate.toLowerCase().includes(searchTerm.toLowerCase()) ||
        e.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
        e.caseNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        e.id.toLowerCase().includes(searchTerm.toLowerCase())
    ).sort((a,b) => b.id.localeCompare(a.id)); // Newer IDs first

    return (
        <section className="flex-1 flex flex-col bg-background-light dark:bg-background-dark overflow-hidden relative">
            <div className="px-8 pt-6 pb-4 shrink-0">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white flex items-center gap-3">
                        <span className="material-symbols-outlined text-orange-500 text-3xl">no_crash</span>
                        Abschleppliste
                    </h1>
                    <div className="flex gap-2">
                        <button className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-xs font-bold text-gray-600 dark:text-gray-300">
                            <span className="material-symbols-outlined text-sm">print</span> PROTOKOLL DRUCKEN
                        </button>
                    </div>
                </div>

                <div className="bg-white dark:bg-gray-900 p-4 rounded-xl shadow-sm border border-[#e7ebf3] dark:border-gray-800 flex gap-4">
                    <div className="relative flex-1">
                        <span className="material-symbols-outlined absolute left-3 top-2 text-gray-400 text-lg">search</span>
                        <input 
                            type="text" 
                            placeholder="Suche nach Nr, Kennzeichen, Ort, Aktenzeichen..." 
                            className="w-full pl-10 bg-gray-50 dark:bg-gray-800 border-none rounded-lg text-sm" 
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <button 
                        onClick={handleNewEntry}
                        className="px-6 py-2 bg-primary text-white rounded-lg text-xs font-black shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all flex items-center gap-2"
                    >
                        <span className="material-symbols-outlined text-sm">add_circle</span>
                        NEUER EINTRAG
                    </button>
                </div>
            </div>
            
            <div className="flex-1 overflow-y-auto px-8 pb-8 custom-scrollbar">
                <div className="bg-white dark:bg-gray-900 border border-[#e7ebf3] dark:border-gray-800 rounded-xl shadow-sm overflow-hidden">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
                            <tr>
                                <th className="px-6 py-3 font-bold text-[10px] text-gray-500 uppercase tracking-widest">Abs-Nr. / Zeit</th>
                                <th className="px-6 py-3 font-bold text-[10px] text-gray-500 uppercase tracking-widest">Fahrzeug & Person</th>
                                <th className="px-6 py-3 font-bold text-[10px] text-gray-500 uppercase tracking-widest">Ort & Grund</th>
                                <th className="px-6 py-3 font-bold text-[10px] text-gray-500 uppercase tracking-widest">Zuständigkeit</th>
                                <th className="px-6 py-3 font-bold text-[10px] text-gray-500 uppercase tracking-widest">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                            {filteredEntries.map(t => (
                                <tr 
                                    key={t.id} 
                                    onClick={() => handleRowClick(t)}
                                    className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors cursor-pointer group"
                                >
                                    <td className="px-6 py-4">
                                        <div className="font-mono text-xs font-bold text-gray-900 dark:text-white">{t.id}</div>
                                        <div className="text-[10px] text-gray-500">{t.date}, {t.time} Uhr</div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="font-black text-gray-900 dark:text-white">{t.plate}</div>
                                        <div className="text-xs text-gray-500 mb-1">{t.vehicleModel}</div>
                                        <div className="flex items-center gap-1 text-[10px] font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 px-1.5 py-0.5 rounded w-fit">
                                            <span className="material-symbols-outlined text-xs">person</span> {t.subjectName}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="text-xs font-bold text-gray-700 dark:text-gray-300">{t.location}</div>
                                        <div className="text-[10px] text-orange-600 font-medium line-clamp-1">{t.reason}</div>
                                        {t.caseNumber && (
                                            <div className="mt-1 font-mono text-[9px] text-primary font-bold">AZ: {t.caseNumber}</div>
                                        )}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="text-[10px] text-gray-500 uppercase font-bold mb-1">Vor Ort / Wache</div>
                                        <div className="text-xs font-medium">{t.officerSite}</div>
                                        <div className="text-[10px] text-gray-400">{t.officerStation}</div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex flex-col gap-1.5">
                                            <span className={`px-2 py-0.5 text-[9px] font-black rounded uppercase text-center border ${t.status === 'Verwahrt' || t.status === 'Sichergestellt' ? 'bg-red-50 text-red-700 border-red-100' : 'bg-green-50 text-green-700 border-green-100'}`}>
                                                {t.status}
                                            </span>
                                            {t.isSovereign ? (
                                                <span className="flex items-center gap-1 text-[8px] font-black text-blue-700 dark:text-blue-300 uppercase">
                                                    <span className="material-symbols-outlined text-xs">balance</span> Hoheitlich
                                                </span>
                                            ) : (
                                                <span className="flex items-center gap-1 text-[8px] font-black text-gray-400 uppercase">
                                                    <span className="material-symbols-outlined text-xs">person_pin</span> Privat
                                                </span>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <TowingSidebar 
                isOpen={isSidebarOpen} 
                onClose={() => { setIsSidebarOpen(false); setEditingEntry(null); }} 
                onSave={handleSaveEntry} 
                onDelete={handleDeleteEntry}
                initialEntry={editingEntry}
                nextId={nextId}
            />
        </section>
    );
};
