
import React, { useState, useMemo } from 'react';
import { Case, CaseHistoryEntry } from '../../types';

interface CaseHistoryProps {
    data: Case;
}

type HistoryFilter = 'ALL' | 'COMMUNICATION' | 'ADMIN' | 'FILE';

export const CaseHistory: React.FC<CaseHistoryProps> = ({ data }) => {
    const [activeFilter, setActiveFilter] = useState<HistoryFilter>('ALL');
    const [searchQuery, setSearchQuery] = useState('');
    const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

    const history = data.history || [];

    // --- Filter Logic ---
    const filteredHistory = useMemo(() => {
        let entries = [...history];

        if (activeFilter === 'COMMUNICATION') {
            entries = entries.filter(e => ['INBOX', 'OUTBOX'].includes(e.type));
        } else if (activeFilter === 'ADMIN') {
            entries = entries.filter(e => ['ACCESS', 'TRANSFER', 'TASK'].includes(e.type));
        } else if (activeFilter === 'FILE') {
            entries = entries.filter(e => ['CREATION', 'UPDATE', 'NOTE'].includes(e.type));
        }

        if (searchQuery) {
            const q = searchQuery.toLowerCase();
            entries = entries.filter(e => 
                e.title.toLowerCase().includes(q) || 
                e.description.toLowerCase().includes(q) ||
                e.user.toLowerCase().includes(q)
            );
        }

        return entries.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    }, [history, activeFilter, searchQuery]);

    const groupedHistory = useMemo(() => {
        const groups: Record<string, CaseHistoryEntry[]> = {};
        filteredHistory.forEach(entry => {
            const date = new Date(entry.timestamp).toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric' });
            if (!groups[date]) groups[date] = [];
            groups[date].push(entry);
        });
        return groups;
    }, [filteredHistory]);

    const toggleExpand = (id: string) => {
        const newSet = new Set(expandedIds);
        if (newSet.has(id)) newSet.delete(id);
        else newSet.add(id);
        setExpandedIds(newSet);
    };

    const toggleAll = () => {
        if (expandedIds.size === filteredHistory.length) {
            setExpandedIds(new Set());
        } else {
            setExpandedIds(new Set(filteredHistory.map(e => e.id)));
        }
    };

    const getTypeConfig = (type: CaseHistoryEntry['type']) => {
        switch (type) {
            case 'CREATION': return { color: 'text-green-600 bg-green-50 border-green-200', icon: 'add_circle' };
            case 'UPDATE': return { color: 'text-slate-600 bg-slate-50 border-slate-200', icon: 'edit' };
            case 'TRANSFER': return { color: 'text-blue-600 bg-blue-50 border-blue-200', icon: 'forward' };
            case 'ACCESS': return { color: 'text-orange-600 bg-orange-50 border-orange-200', icon: 'vpn_key' };
            case 'INBOX': return { color: 'text-purple-600 bg-purple-50 border-purple-200', icon: 'move_to_inbox' };
            case 'OUTBOX': return { color: 'text-indigo-600 bg-indigo-50 border-indigo-200', icon: 'outbox' };
            case 'TASK': return { color: 'text-teal-600 bg-teal-50 border-teal-200', icon: 'task_alt' };
            case 'NOTE': return { color: 'text-gray-600 bg-gray-50 border-gray-200', icon: 'sticky_note_2' };
            default: return { color: 'text-gray-500 bg-gray-50 border-gray-200', icon: 'circle' };
        }
    };

    return (
        <div className="flex flex-col h-full bg-gray-50/30 dark:bg-black/20 overflow-hidden">
            
            {/* --- HEADER & CONTROLS --- */}
            <div className="px-8 pt-6 pb-2 shrink-0 space-y-4">
                {/* Stats Bar */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 text-xs text-gray-500">
                        <span className="font-bold text-gray-900 dark:text-white">{filteredHistory.length} Einträge</span>
                        <span className="w-px h-3 bg-gray-300 dark:bg-gray-700"></span>
                        <span>Letzte Aktivität: {history.length > 0 ? new Date(Math.max(...history.map(e => new Date(e.timestamp).getTime()))).toLocaleString('de-DE') : '-'}</span>
                    </div>
                    <div className="flex gap-2">
                        <button 
                            onClick={toggleAll}
                            className="text-[10px] font-bold text-gray-500 hover:text-primary uppercase tracking-wider px-2 py-1"
                        >
                            {expandedIds.size === filteredHistory.length ? 'Alle einklappen' : 'Alle aufklappen'}
                        </button>
                    </div>
                </div>

                {/* Filter Toolbar */}
                <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-800 pb-0">
                    <div className="flex gap-6">
                        {(['ALL', 'FILE', 'COMMUNICATION', 'ADMIN'] as const).map(f => (
                            <button 
                                key={f}
                                onClick={() => setActiveFilter(f)}
                                className={`pb-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors ${activeFilter === f ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}
                            >
                                {f === 'ALL' ? 'Alle' : f === 'FILE' ? 'Akte' : f === 'COMMUNICATION' ? 'Komm.' : 'Admin'}
                            </button>
                        ))}
                    </div>
                    <div className="relative mb-2">
                        <span className="material-symbols-outlined absolute left-2 top-1 text-gray-400 text-sm">search</span>
                        <input 
                            type="text" 
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Filtern..." 
                            className="pl-7 pr-3 py-0.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md text-xs w-48 focus:ring-1 focus:ring-primary/20 transition-all h-7"
                        />
                    </div>
                </div>
            </div>

            {/* --- COMPACT LIST VIEW --- */}
            <div className="flex-1 overflow-y-auto custom-scrollbar px-8 py-4">
                {Object.keys(groupedHistory).length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                        <span className="material-symbols-outlined text-4xl mb-2 opacity-30">history_toggle_off</span>
                        <p className="text-sm font-medium">Keine Einträge gefunden.</p>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {Object.entries(groupedHistory).map(([date, entries]: [string, CaseHistoryEntry[]]) => (
                            <div key={date}>
                                <div className="flex items-center gap-3 mb-2 sticky top-0 bg-[#fbfbfc] dark:bg-[#151b28] z-10 py-1">
                                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded">{date}</span>
                                    <div className="h-px bg-gray-200 dark:bg-gray-800 flex-1"></div>
                                </div>

                                <div className="border border-gray-200 dark:border-gray-800 rounded-lg bg-white dark:bg-gray-900 overflow-hidden shadow-sm">
                                    {entries.map((entry, idx) => {
                                        const typeInfo = getTypeConfig(entry.type);
                                        const isExpanded = expandedIds.has(entry.id);
                                        const isLast = idx === entries.length - 1;
                                        
                                        return (
                                            <div key={entry.id} className={`group ${!isLast ? 'border-b border-gray-100 dark:border-gray-800' : ''}`}>
                                                {/* Header Row (Always Visible) */}
                                                <div 
                                                    onClick={() => toggleExpand(entry.id)}
                                                    className={`flex items-center gap-3 px-3 py-2 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors ${isExpanded ? 'bg-gray-50 dark:bg-gray-800/30' : ''}`}
                                                >
                                                    {/* Chevron */}
                                                    <span className={`material-symbols-outlined text-gray-400 text-lg transition-transform duration-200 ${isExpanded ? 'rotate-90' : ''}`}>chevron_right</span>
                                                    
                                                    {/* Time */}
                                                    <span className="font-mono text-xs font-bold text-gray-500 w-12 shrink-0">
                                                        {new Date(entry.timestamp).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })}
                                                    </span>

                                                    {/* Type Icon */}
                                                    <div className={`size-6 rounded flex items-center justify-center border shrink-0 ${typeInfo.color}`} title={entry.type}>
                                                        <span className="material-symbols-outlined text-sm">{typeInfo.icon}</span>
                                                    </div>

                                                    {/* Title & Preview */}
                                                    <div className="flex-1 min-w-0 flex items-center gap-2">
                                                        <span className="text-xs font-bold text-gray-900 dark:text-white whitespace-nowrap">{entry.title}</span>
                                                        {!isExpanded && (
                                                            <span className="text-xs text-gray-400 truncate hidden sm:block font-medium">
                                                                — {entry.description}
                                                            </span>
                                                        )}
                                                    </div>

                                                    {/* User */}
                                                    <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wide bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded shrink-0">
                                                        {entry.user}
                                                    </div>
                                                </div>

                                                {/* Expanded Details */}
                                                {isExpanded && (
                                                    <div className="px-10 py-3 bg-gray-50/50 dark:bg-gray-900/50 text-xs border-t border-gray-100 dark:border-gray-800 animate-in slide-in-from-top-1 duration-150">
                                                        <div className="grid grid-cols-12 gap-4">
                                                            <div className="col-span-12 md:col-span-9">
                                                                <p className="text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">{entry.description}</p>
                                                            </div>
                                                            <div className="col-span-12 md:col-span-3 border-l border-gray-200 dark:border-gray-700 pl-4 space-y-2">
                                                                <div>
                                                                    <span className="block text-[9px] font-bold text-gray-400 uppercase">Zeitstempel</span>
                                                                    <span className="font-mono text-gray-600 dark:text-gray-400">{new Date(entry.timestamp).toLocaleString('de-DE')}</span>
                                                                </div>
                                                                <div>
                                                                    <span className="block text-[9px] font-bold text-gray-400 uppercase">System-ID</span>
                                                                    <span className="font-mono text-gray-600 dark:text-gray-400">{entry.id}</span>
                                                                </div>
                                                                <div>
                                                                    <span className="block text-[9px] font-bold text-gray-400 uppercase">Aktionstyp</span>
                                                                    <span className="font-mono text-gray-600 dark:text-gray-400">{entry.type}</span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
                
                <div className="py-8 text-center">
                    <span className="text-[10px] text-gray-400 font-medium opacity-50 uppercase tracking-widest">Ende der Aufzeichnungen</span>
                </div>
            </div>
        </div>
    );
};
