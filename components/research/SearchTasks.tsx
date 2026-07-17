
import React, { useState } from 'react';

interface SearchTask {
    id: string;
    title: string;
    target: string;
    type: 'PERSON' | 'VEHICLE' | 'SYSTEM' | 'IP';
    systems: string[];
    status: 'ACTIVE' | 'PAUSED' | 'EXPIRED';
    hits: number;
    newHits: number;
    createdAt: string;
    expiresAt: string;
    caseNumber?: string;
}

const MOCK_TASKS: SearchTask[] = [
    {
        id: 'task-1',
        title: 'Überwachung Volkov',
        target: 'Volkov, Dimitri (12.04.1985)',
        type: 'PERSON',
        systems: ['INPOL', 'ZEVIS', 'EMA'],
        status: 'ACTIVE',
        hits: 2,
        newHits: 1,
        createdAt: '10.04.2024',
        expiresAt: '10.07.2024',
        caseNumber: '2024-NRW-OK-992'
    },
    {
        id: 'task-2',
        title: 'Kennzeichen-Fahndung D-XY 123',
        target: 'D-XY 123 (VW Golf)',
        type: 'VEHICLE',
        systems: ['ZEVIS', 'SIS'],
        status: 'ACTIVE',
        hits: 0,
        newHits: 0,
        createdAt: '15.04.2024',
        expiresAt: '15.05.2024',
        caseNumber: '2024-NRW-VU-299'
    },
    {
        id: 'task-3',
        title: 'IP-Auskunft (Provider-Überwachung)',
        target: '84.122.55.10 (Telekom)',
        type: 'IP',
        systems: ['RTK', 'ASTA'],
        status: 'PAUSED',
        hits: 5,
        newHits: 0,
        createdAt: '01.04.2024',
        expiresAt: '01.05.2024',
        caseNumber: '2024-NRW-CYB-192'
    }
];

export const SearchTasks: React.FC = () => {
    const [tasks, setTasks] = useState<SearchTask[]>(MOCK_TASKS);

    const toggleStatus = (id: string) => {
        setTasks(prev => prev.map(t => {
            if (t.id === id) {
                const newStatus: SearchTask['status'] = t.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE';
                return { ...t, status: newStatus };
            }
            return t;
        }));
    };

    const handleDelete = (id: string) => {
        if (confirm('Suchauftrag dauerhaft beenden und löschen?')) {
            setTasks(prev => prev.filter(t => t.id !== id));
        }
    };

    const getIcon = (type: SearchTask['type']) => {
        switch(type) {
            case 'PERSON': return 'person_search';
            case 'VEHICLE': return 'directions_car';
            case 'IP': return 'lan';
            default: return 'monitoring';
        }
    };

    return (
        <div className="flex-1 flex flex-col bg-background-light dark:bg-background-dark overflow-hidden">
            <div className="px-8 pt-6 pb-4 shrink-0">
                <div className="flex items-center justify-between mb-6">
                    <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white flex items-center gap-3">
                        <span className="material-symbols-outlined text-gray-500 text-3xl">task</span>
                        Suchaufträge (Monitoring)
                    </h1>
                    <button className="px-4 py-2 bg-primary text-white text-xs font-bold rounded-lg hover:bg-primary/90 transition-all shadow-md flex items-center gap-2">
                        <span className="material-symbols-outlined text-sm">add_task</span>
                        NEUER AUFTRAG
                    </button>
                </div>
            </div>

            <div className="flex-1 overflow-x-auto px-8 pb-8 custom-scrollbar">
                <div className="bg-white dark:bg-gray-900 border border-[#e7ebf3] dark:border-gray-800 rounded-xl shadow-sm overflow-hidden">
                    <table className="w-full text-left text-sm border-collapse">
                        <thead className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
                            <tr>
                                <th className="px-6 py-4 font-bold text-[11px] text-gray-500 uppercase tracking-wider w-10">Typ</th>
                                <th className="px-6 py-4 font-bold text-[11px] text-gray-500 uppercase tracking-wider">Auftrag & Ziel</th>
                                <th className="px-6 py-4 font-bold text-[11px] text-gray-500 uppercase tracking-wider">Quellen</th>
                                <th className="px-6 py-4 font-bold text-[11px] text-gray-500 uppercase tracking-wider">Gültig bis</th>
                                <th className="px-6 py-4 font-bold text-[11px] text-gray-500 uppercase tracking-wider text-center">Treffer</th>
                                <th className="px-6 py-4 font-bold text-[11px] text-gray-500 uppercase tracking-wider text-right">Aktionen</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                            {tasks.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center text-gray-400 italic">
                                        Keine aktiven Überwachungsaufträge.
                                    </td>
                                </tr>
                            ) : (
                                tasks.map(task => (
                                    <tr key={task.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors group">
                                        <td className="px-6 py-4">
                                            <span className="material-symbols-outlined text-gray-400 group-hover:text-primary transition-colors">
                                                {getIcon(task.type)}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2 mb-0.5">
                                                <div className="font-bold text-gray-900 dark:text-white leading-tight">{task.title}</div>
                                                {task.status === 'PAUSED' && (
                                                    <span className="bg-yellow-100 text-yellow-700 text-[8px] font-black px-1 rounded uppercase tracking-tighter">PAUSE</span>
                                                )}
                                            </div>
                                            <div className="text-xs text-gray-500 truncate max-w-md">{task.target}</div>
                                            {task.caseNumber && <div className="text-[9px] font-mono text-primary font-bold mt-1 uppercase">AZ: {task.caseNumber}</div>}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex gap-1 flex-wrap">
                                                {task.systems.map(sys => (
                                                    <span key={sys} className="text-[9px] font-bold text-gray-500 bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded border border-gray-200 dark:border-gray-700">
                                                        {sys}
                                                    </span>
                                                ))}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-xs text-gray-600 dark:text-gray-400 font-medium">{task.expiresAt}</div>
                                            <div className="w-20 h-1 bg-gray-100 dark:bg-gray-800 rounded-full mt-1.5 overflow-hidden">
                                                <div className="h-full bg-green-500 w-[65%]"></div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <div className="flex flex-col items-center">
                                                <span className={`text-xs font-bold ${task.hits > 0 ? 'text-gray-900 dark:text-white' : 'text-gray-300'}`}>{task.hits}</span>
                                                {task.newHits > 0 && (
                                                    <span className="bg-red-500 text-white text-[8px] font-black px-1 rounded-full mt-1">+{task.newHits} NEU</span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex justify-end items-center gap-1">
                                                <button 
                                                    onClick={() => toggleStatus(task.id)}
                                                    className="p-2 text-gray-500 hover:text-primary rounded-lg transition-colors"
                                                    title={task.status === 'ACTIVE' ? 'Pausieren' : 'Fortsetzen'}
                                                >
                                                    <span className="material-symbols-outlined">{task.status === 'ACTIVE' ? 'pause_circle' : 'play_circle'}</span>
                                                </button>
                                                <button 
                                                    className="p-2 text-gray-500 hover:text-gray-900 dark:hover:text-white rounded-lg transition-colors"
                                                    title="Ergebnisse anzeigen"
                                                >
                                                    <span className="material-symbols-outlined">assignment_turned_in</span>
                                                </button>
                                                <button 
                                                    onClick={() => handleDelete(task.id)}
                                                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                                                    title="Löschen"
                                                >
                                                    <span className="material-symbols-outlined">delete</span>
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
                <span>{tasks.length} Überwachungsaufträge aktiv</span>
                <span className="flex items-center gap-1.5"><span className="size-1.5 bg-blue-500 rounded-full"></span> Monitoring-Server online</span>
            </div>
        </div>
    );
};
