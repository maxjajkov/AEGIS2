
import React, { useState } from 'react';

interface SavedSearch {
    id: string;
    title: string;
    type: 'PERSON' | 'VEHICLE' | 'CASE' | 'MIXED';
    systems: string[];
    date: string;
    lastExecuted: string;
    hitsLastTime: number;
    description: string;
    tags: string[];
}

const MOCK_SAVED_SEARCHES: SavedSearch[] = [
    {
        id: 's1',
        title: 'Bande "Nordstadt-Hehler"',
        type: 'PERSON',
        systems: ['INPOL', 'EMA', 'ZEVIS'],
        date: '10.03.2024',
        lastExecuted: '15.04.2024, 14:20',
        hitsLastTime: 5,
        description: 'Überprüfung der bekannten Bandenmitglieder auf neue Fahrzeuge und Wohnsitze.',
        tags: ['OK']
    },
    {
        id: 's2',
        title: 'Fahrzeuge Serie "Golf GTI"',
        type: 'VEHICLE',
        systems: ['ZEVIS', 'SIS'],
        date: '15.04.2024',
        lastExecuted: 'Heute, 08:00',
        hitsLastTime: 0,
        description: 'Fahndung nach entwendeten Golf GTI im Bereich Düsseldorf-Nord.',
        tags: ['KFZ']
    },
    {
        id: 's3',
        title: 'Vermisste "Lisa M." Umfeld',
        type: 'MIXED',
        systems: ['EMA', 'INPOL', 'ASTA'],
        date: '14.04.2024',
        lastExecuted: 'Gestern',
        hitsLastTime: 12,
        description: 'Kontaktpersonen und mögliche Aufenthaltsorte im Stadtgebiet.',
        tags: ['Vermisst']
    },
    {
        id: 's4',
        title: 'Cybercrime "Phishing-Welle"',
        type: 'CASE',
        systems: ['AEGIS', 'RTK'],
        date: '01.04.2024',
        lastExecuted: '10.04.2024',
        hitsLastTime: 82,
        description: 'Sammelverfahren Phishing-Mails Sparkasse. Suche nach Kontoverbindungen.',
        tags: ['Betrug']
    }
];

export const SavedSearches: React.FC = () => {
    const [searches, setSearches] = useState<SavedSearch[]>(MOCK_SAVED_SEARCHES);
    const [filter, setFilter] = useState('');

    const handleDelete = (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (confirm('Profil löschen?')) {
            setSearches(prev => prev.filter(s => s.id !== id));
        }
    };

    const handleExecute = (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        alert(`Suche wird gestartet...`);
    };

    const filteredSearches = searches.filter(s => 
        s.title.toLowerCase().includes(filter.toLowerCase()) ||
        s.description.toLowerCase().includes(filter.toLowerCase())
    );

    const getIcon = (type: SavedSearch['type']) => {
        switch(type) {
            case 'PERSON': return 'person';
            case 'VEHICLE': return 'directions_car';
            case 'CASE': return 'folder';
            case 'MIXED': return 'hub';
            default: return 'search';
        }
    };

    return (
        <div className="flex-1 flex flex-col bg-background-light dark:bg-background-dark overflow-hidden">
            <div className="px-8 pt-6 pb-4 shrink-0">
                <div className="flex items-center justify-between mb-6">
                    <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white flex items-center gap-3">
                        <span className="material-symbols-outlined text-gray-500 text-3xl">bookmark</span>
                        Gespeicherte Suchen
                    </h1>
                    <div className="relative w-72">
                        <span className="material-symbols-outlined absolute left-3 top-2 text-gray-400 text-lg">filter_list</span>
                        <input 
                            type="text" 
                            className="w-full pl-10 pr-4 py-1.5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg text-sm focus:ring-2 focus:ring-primary/20"
                            placeholder="Liste filtern..."
                            value={filter}
                            onChange={(e) => setFilter(e.target.value)}
                        />
                    </div>
                </div>
            </div>

            <div className="flex-1 overflow-x-auto px-8 pb-8 custom-scrollbar">
                <div className="bg-white dark:bg-gray-900 border border-[#e7ebf3] dark:border-gray-800 rounded-xl shadow-sm overflow-hidden">
                    <table className="w-full text-left text-sm border-collapse">
                        <thead className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
                            <tr>
                                <th className="px-6 py-4 font-bold text-[11px] text-gray-500 uppercase tracking-wider w-10">Typ</th>
                                <th className="px-6 py-4 font-bold text-[11px] text-gray-500 uppercase tracking-wider">Profilname / Beschreibung</th>
                                <th className="px-6 py-4 font-bold text-[11px] text-gray-500 uppercase tracking-wider">Systeme</th>
                                <th className="px-6 py-4 font-bold text-[11px] text-gray-500 uppercase tracking-wider">Letzte Ausf.</th>
                                <th className="px-6 py-4 font-bold text-[11px] text-gray-500 uppercase tracking-wider text-center">Hits</th>
                                <th className="px-6 py-4 font-bold text-[11px] text-gray-500 uppercase tracking-wider text-right">Aktionen</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                            {filteredSearches.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center text-gray-400 italic">
                                        Keine Suchprofile gefunden.
                                    </td>
                                </tr>
                            ) : (
                                filteredSearches.map(item => (
                                    <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors group">
                                        <td className="px-6 py-4">
                                            <span className="material-symbols-outlined text-gray-400 group-hover:text-primary transition-colors">
                                                {getIcon(item.type)}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="font-bold text-gray-900 dark:text-white leading-tight mb-0.5">{item.title}</div>
                                            <div className="text-xs text-gray-500 truncate max-w-md">{item.description}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex gap-1">
                                                {item.systems.map(sys => (
                                                    <span key={sys} className="text-[9px] font-bold text-gray-500 bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded border border-gray-200 dark:border-gray-700 uppercase">
                                                        {sys}
                                                    </span>
                                                ))}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-xs text-gray-600 dark:text-gray-400">
                                            {item.lastExecuted}
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <span className={`text-xs font-bold ${item.hitsLastTime > 0 ? 'text-primary' : 'text-gray-400'}`}>
                                                {item.hitsLastTime}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex justify-end items-center gap-1">
                                                <button 
                                                    onClick={(e) => handleExecute(item.id, e)}
                                                    className="p-2 text-primary hover:bg-primary/10 rounded-lg transition-colors"
                                                    title="Ausführen"
                                                >
                                                    <span className="material-symbols-outlined">play_circle</span>
                                                </button>
                                                <button 
                                                    onClick={(e) => handleDelete(item.id, e)}
                                                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                                                    title="Löschen"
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
                <span>{filteredSearches.length} Profile geladen</span>
                <span className="flex items-center gap-1.5"><span className="size-1.5 bg-green-500 rounded-full"></span> Register synchronisiert</span>
            </div>
        </div>
    );
};
