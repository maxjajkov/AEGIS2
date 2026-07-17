
import React, { useState } from 'react';

interface HistoryEntry {
    id: string;
    query: string;
    type: 'PERSON' | 'VEHICLE' | 'LOCATION' | 'FULLTEXT' | 'SYSTEM';
    systems: string[];
    timestamp: string;
    hits: number;
}

const MOCK_HISTORY: HistoryEntry[] = [
    {
        id: 'h1',
        query: 'Jajkov, Max (18.02.2002)',
        type: 'PERSON',
        systems: ['INPOL', 'ZEVIS', 'EMA'],
        timestamp: 'Heute, 11:20',
        hits: 1
    },
    {
        id: 'h2',
        query: 'K-XY 123',
        type: 'VEHICLE',
        systems: ['ZEVIS'],
        timestamp: 'Heute, 10:45',
        hits: 1
    },
    {
        id: 'h3',
        query: 'Industriestraße 40',
        type: 'LOCATION',
        systems: ['AEGIS', 'GEOPOLIS_V'],
        timestamp: 'Gestern, 16:30',
        hits: 12
    },
    {
        id: 'h4',
        query: 'Raubüberfall Kiosk',
        type: 'FULLTEXT',
        systems: ['AEGIS'],
        timestamp: 'Gestern, 09:15',
        hits: 3
    }
];

export const ResearchHistory: React.FC = () => {
    const [history, setHistory] = useState<HistoryEntry[]>(MOCK_HISTORY);

    const handleDelete = (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        setHistory(prev => prev.filter(h => h.id !== id));
    };

    const handleRepeat = (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        alert(`Suche wird wiederholt...`);
    };

    const getIcon = (type: HistoryEntry['type']) => {
        switch(type) {
            case 'PERSON': return 'person';
            case 'VEHICLE': return 'directions_car';
            case 'LOCATION': return 'location_on';
            case 'FULLTEXT': return 'text_fields';
            default: return 'history';
        }
    };

    return (
        <div className="flex-1 flex flex-col bg-background-light dark:bg-background-dark overflow-hidden">
            <div className="px-8 pt-6 pb-4 shrink-0">
                <div className="flex items-center justify-between mb-6">
                    <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white flex items-center gap-3">
                        <span className="material-symbols-outlined text-gray-500 text-3xl">history</span>
                        Suchverlauf
                    </h1>
                    <button 
                        onClick={() => setHistory([])}
                        className="text-xs font-bold text-gray-400 hover:text-red-600 transition-colors flex items-center gap-1"
                    >
                        <span className="material-symbols-outlined text-sm">delete_sweep</span>
                        VERLAUF LEEREN
                    </button>
                </div>
            </div>

            <div className="flex-1 overflow-x-auto px-8 pb-8 custom-scrollbar">
                <div className="bg-white dark:bg-gray-900 border border-[#e7ebf3] dark:border-gray-800 rounded-xl shadow-sm overflow-hidden">
                    <table className="w-full text-left text-sm border-collapse">
                        <thead className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
                            <tr>
                                <th className="px-6 py-4 font-bold text-[11px] text-gray-500 uppercase tracking-wider w-10">Typ</th>
                                <th className="px-6 py-4 font-bold text-[11px] text-gray-500 uppercase tracking-wider">Suchbegriff / Query</th>
                                <th className="px-6 py-4 font-bold text-[11px] text-gray-500 uppercase tracking-wider">Systeme</th>
                                <th className="px-6 py-4 font-bold text-[11px] text-gray-500 uppercase tracking-wider text-center">Treffer</th>
                                <th className="px-6 py-4 font-bold text-[11px] text-gray-500 uppercase tracking-wider text-right">Zeitpunkt</th>
                                <th className="px-6 py-4 font-bold text-[11px] text-gray-500 uppercase tracking-wider text-right">Aktion</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                            {history.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center text-gray-400 italic">
                                        Der Suchverlauf ist leer.
                                    </td>
                                </tr>
                            ) : (
                                history.map(item => (
                                    <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors group">
                                        <td className="px-6 py-4">
                                            <span className="material-symbols-outlined text-gray-400 group-hover:text-primary transition-colors">
                                                {getIcon(item.type)}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="font-bold text-gray-900 dark:text-white leading-tight">{item.query}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex gap-1 flex-wrap">
                                                {item.systems.map(sys => (
                                                    <span key={sys} className="text-[9px] font-bold text-gray-500 bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded border border-gray-200 dark:border-gray-700">
                                                        {sys}
                                                    </span>
                                                ))}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <span className={`text-xs font-bold ${item.hits > 0 ? 'text-primary' : 'text-gray-300'}`}>
                                                {item.hits}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right text-xs text-gray-500 font-medium">
                                            {item.timestamp}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex justify-end items-center gap-1">
                                                <button 
                                                    onClick={(e) => handleRepeat(item.id, e)}
                                                    className="p-2 text-primary hover:bg-primary/10 rounded-lg transition-colors"
                                                    title="Wiederholen"
                                                >
                                                    <span className="material-symbols-outlined">refresh</span>
                                                </button>
                                                <button 
                                                    onClick={(e) => handleDelete(item.id, e)}
                                                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                                                    title="Aus Verlauf löschen"
                                                >
                                                    <span className="material-symbols-outlined text-lg">delete</span>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
            
            <div className="px-8 py-2 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 flex justify-between items-center text-[10px] text-gray-400 shrink-0 uppercase font-bold tracking-widest">
                <span>{history.length} Einträge protokolliert</span>
                <span className="flex items-center gap-1.5"><span className="size-1.5 bg-green-500 rounded-full"></span> Sitzungsdaten gesichert</span>
            </div>
        </div>
    );
};
