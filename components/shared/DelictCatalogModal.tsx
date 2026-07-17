
import React, { useState, useEffect } from 'react';
import { DELICT_CATALOG, DelictEntry, DelictType } from '../../data/delictCatalog';

interface DelictCatalogModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSelect: (entry: DelictEntry) => void;
}

export const DelictCatalogModal: React.FC<DelictCatalogModalProps> = ({ isOpen, onClose, onSelect }) => {
    const [catalogSearch, setCatalogSearch] = useState('');
    const [activeTab, setActiveTab] = useState<'all' | DelictType>('all');

    // Reset search when modal opens
    useEffect(() => {
        if (isOpen) {
            setCatalogSearch('');
            setActiveTab('all');
        }
    }, [isOpen]);

    const filteredCatalog = DELICT_CATALOG.filter(item => {
        const matchesSearch = item.name.toLowerCase().includes(catalogSearch.toLowerCase()) || 
                              item.code.toLowerCase().includes(catalogSearch.toLowerCase());
        const matchesTab = activeTab === 'all' || item.type === activeTab;
        return matchesSearch && matchesTab;
    });

    // Grouping helper
    const groupedCatalog = {
        crime: filteredCatalog.filter(i => i.type === 'crime'),
        measure: filteredCatalog.filter(i => i.type === 'measure'),
        event: filteredCatalog.filter(i => i.type === 'event')
    };

    if (!isOpen) return null;

    const renderSection = (title: string, items: DelictEntry[], colorClass: string) => {
        if (items.length === 0) return null;
        return (
            <div className="mb-4">
                <h3 className={`px-4 py-2 text-xs font-black uppercase tracking-widest sticky top-0 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 ${colorClass}`}>
                    {title} ({items.length})
                </h3>
                <div className="grid grid-cols-1 gap-1 p-2">
                    {items.map(item => (
                        <button 
                            key={item.code} 
                            onClick={() => onSelect(item)} 
                            className="text-left px-4 py-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors flex items-center justify-between group border border-transparent hover:border-gray-200 dark:hover:border-gray-700"
                        >
                            <div className="flex items-center gap-3">
                                <div className={`size-8 rounded-lg flex items-center justify-center text-gray-500 group-hover:bg-white dark:group-hover:bg-gray-700 shadow-sm border border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800`}>
                                    <span className={`material-symbols-outlined text-lg ${colorClass.replace('text-', 'text-opacity-80 text-')}`}>{item.icon}</span>
                                </div>
                                <div>
                                    <span className="block font-bold text-sm text-gray-700 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-white">{item.name}</span>
                                    <span className="text-[10px] font-mono text-gray-400 bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded">{item.code}</span>
                                </div>
                            </div>
                            <span className="material-symbols-outlined text-gray-300 group-hover:text-primary text-lg opacity-0 group-hover:opacity-100 transition-opacity">arrow_forward</span>
                        </button>
                    ))}
                </div>
            </div>
        );
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-2xl border border-gray-200 dark:border-gray-700 flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-200">
                <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <div className="size-8 bg-primary/10 rounded-lg flex items-center justify-center text-primary">
                            <span className="material-symbols-outlined">menu_book</span>
                        </div>
                        <h2 className="text-lg font-bold text-gray-900 dark:text-white">Deliktskatalog</h2>
                    </div>
                    <button onClick={onClose} className="material-symbols-outlined text-gray-400 hover:text-gray-600 text-xl">close</button>
                </div>
                
                <div className="p-4 border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/30 space-y-4">
                    <div className="relative">
                        <span className="material-symbols-outlined absolute left-3 top-2.5 text-gray-400">search</span>
                        <input 
                            autoFocus 
                            type="text" 
                            className="w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none font-medium" 
                            placeholder="Suche nach Code (z.B. FREI) oder Bezeichnung..." 
                            value={catalogSearch} 
                            onChange={(e) => setCatalogSearch(e.target.value)} 
                        />
                    </div>
                    <div className="flex gap-2">
                        <button 
                            onClick={() => setActiveTab('all')}
                            className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-colors ${activeTab === 'all' ? 'bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white' : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
                        >
                            Alle
                        </button>
                        <button 
                            onClick={() => setActiveTab('crime')}
                            className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-colors ${activeTab === 'crime' ? 'bg-red-100 text-red-700' : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
                        >
                            Straftaten
                        </button>
                        <button 
                            onClick={() => setActiveTab('measure')}
                            className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-colors ${activeTab === 'measure' ? 'bg-blue-100 text-blue-700' : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
                        >
                            Maßnahmen
                        </button>
                        <button 
                            onClick={() => setActiveTab('event')}
                            className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-colors ${activeTab === 'event' ? 'bg-orange-100 text-orange-700' : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
                        >
                            Ereignisse
                        </button>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto custom-scrollbar">
                    {filteredCatalog.length === 0 ? (
                        <div className="text-center py-16 text-gray-500">
                            <span className="material-symbols-outlined text-4xl mb-2 text-gray-300">search_off</span>
                            <p>Keine Einträge gefunden für "{catalogSearch}"</p>
                        </div>
                    ) : (
                        <div className="pb-4">
                            {renderSection("Straftaten", groupedCatalog.crime, "text-red-600")}
                            {renderSection("Maßnahmen", groupedCatalog.measure, "text-blue-600")}
                            {renderSection("Ereignisse", groupedCatalog.event, "text-orange-600")}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
