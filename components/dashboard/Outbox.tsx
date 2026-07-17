
import React, { useState } from 'react';

// --- Types ---

interface OutboxItem {
    id: string;
    type: 'DIGITAL_TRANSFER' | 'POST_LETTER' | 'FAX' | 'E_POST';
    recipient: string;
    recipientDetails?: string;
    subject: string;
    caseNumber: string;
    createdAt: string;
    sentAt?: string;
    status: 'DRAFT' | 'PENDING_APPROVAL' | 'SENDING' | 'SENT' | 'DELIVERED' | 'FAILED';
    methodLabel: string;
}

// --- Mock Data ---

const MOCK_OUTBOX: OutboxItem[] = [
    {
        id: 'out-001',
        type: 'DIGITAL_TRANSFER',
        recipient: 'Staatsanwaltschaft Düsseldorf',
        recipientDetails: 'Abteilung 12 (Organisierte Kriminalität)',
        subject: 'Vorgangsabgabe / Schlussbericht',
        caseNumber: '2024-NRW-DE-1234-567-001',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), // 2h ago
        sentAt: new Date(Date.now() - 1000 * 60 * 60 * 1).toISOString(),
        status: 'DELIVERED',
        methodLabel: 'Justiz-Gateway (XJustiz)',
    },
    {
        id: 'out-002',
        type: 'POST_LETTER',
        recipient: 'Müller, Max (Zeuge)',
        recipientDetails: 'Hauptstraße 12, 40213 Düsseldorf',
        subject: 'Vorladung zur Zeugenvernehmung',
        caseNumber: '2024-NRW-DE-1234-567-005',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), // 1 day ago
        sentAt: new Date(Date.now() - 1000 * 60 * 60 * 20).toISOString(),
        status: 'SENT',
        methodLabel: 'Deutsche Post (Prio)',
    },
    {
        id: 'out-003',
        type: 'FAX',
        recipient: 'Ordnungsamt Stadt Düsseldorf',
        recipientDetails: '+49 211 89-99123',
        subject: 'Eilige Übermittlung: Gaststättenkontrolle',
        caseNumber: '2024-NRW-DE-1234-567-007',
        createdAt: new Date(Date.now() - 1000 * 60 * 10).toISOString(), // 10 min ago
        status: 'SENDING',
        methodLabel: 'Fax-Server',
    },
    {
        id: 'out-004',
        type: 'E_POST',
        recipient: 'Kanzlei Dr. König & Partner',
        recipientDetails: 'beA-ID: DE.BRAK.12345.67890',
        subject: 'Akteneinsicht gewährt',
        caseNumber: '2024-NRW-DE-1234-567-004',
        createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
        status: 'PENDING_APPROVAL',
        methodLabel: 'beA (Anwaltspostfach)',
    },
    {
        id: 'out-005',
        type: 'DIGITAL_TRANSFER',
        recipient: 'LKA NRW',
        recipientDetails: 'DNA-Datenbank',
        subject: 'Spurenabgleich Anforderung',
        caseNumber: '2024-NRW-DE-1234-567-001',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
        sentAt: new Date(Date.now() - 1000 * 60 * 60 * 47).toISOString(),
        status: 'DELIVERED',
        methodLabel: 'INPOL Datensatz',
    },
    {
        id: 'out-006',
        type: 'POST_LETTER',
        recipient: 'Schmidt, Kevin',
        recipientDetails: 'JVA Düsseldorf',
        subject: 'Haftbefehlsverkündung',
        caseNumber: '2024-NRW-DE-1234-567-009',
        createdAt: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
        status: 'FAILED',
        methodLabel: 'Deutsche Post (Einschreiben)',
    }
];

export const Outbox: React.FC = () => {
    const [items, setItems] = useState<OutboxItem[]>(MOCK_OUTBOX);
    const [filter, setFilter] = useState<'ALL' | 'PENDING' | 'SENT' | 'ERROR'>('ALL');
    const [searchQuery, setSearchQuery] = useState('');

    const getFilteredItems = () => {
        let filtered = items;

        if (filter === 'PENDING') filtered = items.filter(i => ['DRAFT', 'PENDING_APPROVAL', 'SENDING'].includes(i.status));
        if (filter === 'SENT') filtered = items.filter(i => ['SENT', 'DELIVERED'].includes(i.status));
        if (filter === 'ERROR') filtered = items.filter(i => i.status === 'FAILED');

        if (searchQuery) {
            const q = searchQuery.toLowerCase();
            filtered = filtered.filter(i => 
                i.recipient.toLowerCase().includes(q) || 
                i.subject.toLowerCase().includes(q) ||
                i.caseNumber.toLowerCase().includes(q)
            );
        }

        return filtered;
    };

    const getStatusStyle = (status: OutboxItem['status']) => {
        switch (status) {
            case 'DRAFT': return 'bg-gray-100 text-gray-600 border-gray-200';
            case 'PENDING_APPROVAL': return 'bg-yellow-50 text-yellow-700 border-yellow-200';
            case 'SENDING': return 'bg-blue-50 text-blue-700 border-blue-200 animate-pulse';
            case 'SENT': return 'bg-blue-100 text-blue-800 border-blue-200';
            case 'DELIVERED': return 'bg-green-100 text-green-700 border-green-200';
            case 'FAILED': return 'bg-red-100 text-red-700 border-red-200';
            default: return 'bg-gray-100 text-gray-600';
        }
    };

    // Helper to determine visual style based on transmission medium
    const getTransmissionMeta = (type: OutboxItem['type']) => {
        switch(type) {
            case 'DIGITAL_TRANSFER': 
                return { 
                    icon: 'cloud_upload', 
                    label: 'Digital', 
                    theme: 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800',
                    badge: 'bg-blue-100 text-blue-800'
                };
            case 'POST_LETTER': 
                return { 
                    icon: 'mail', 
                    label: 'Papier', 
                    theme: 'bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800',
                    badge: 'bg-amber-100 text-amber-800'
                };
            case 'FAX': 
                return { 
                    icon: 'fax', 
                    label: 'Telefax', 
                    theme: 'bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-400 border-purple-200 dark:border-purple-800',
                    badge: 'bg-purple-100 text-purple-800'
                };
            case 'E_POST': 
                return { 
                    icon: 'alternate_email', 
                    label: 'E-Post', 
                    theme: 'bg-cyan-50 dark:bg-cyan-900/20 text-cyan-700 dark:text-cyan-400 border-cyan-200 dark:border-cyan-800',
                    badge: 'bg-cyan-100 text-cyan-800'
                };
            default: 
                return { icon: 'outbox', label: 'Sonstiges', theme: 'bg-gray-100', badge: 'bg-gray-200' };
        }
    };

    return (
        <section className="flex-1 flex flex-col bg-background-light dark:bg-background-dark overflow-hidden relative">
            {/* Header */}
            <div className="px-8 pt-6 pb-4 shrink-0 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 z-10">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white flex items-center gap-3">
                            <span className="material-symbols-outlined text-primary text-3xl">outbox</span>
                            Ausgangsprotokoll
                        </h1>
                        <p className="text-sm text-gray-500 mt-1 ml-11">
                            Übersicht aller ausgehenden Sendungen und Übermittlungen.
                        </p>
                    </div>
                    <div className="flex gap-4">
                        <div className="relative">
                            <span className="material-symbols-outlined absolute left-3 top-2 text-gray-400">search</span>
                            <input 
                                type="text" 
                                placeholder="Suche..." 
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-10 pr-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm bg-gray-50 dark:bg-gray-800 focus:ring-2 focus:ring-primary/20 w-64"
                            />
                        </div>
                        <button className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-xs font-bold hover:bg-gray-50 transition-colors">
                            <span className="material-symbols-outlined text-sm">print</span> LISTE DRUCKEN
                        </button>
                    </div>
                </div>
                
                {/* Tabs */}
                <div className="flex gap-6 border-b border-gray-100 dark:border-gray-700">
                    <button 
                        onClick={() => setFilter('ALL')}
                        className={`pb-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors ${filter === 'ALL' ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                    >
                        Alle Ausgänge
                    </button>
                    <button 
                        onClick={() => setFilter('PENDING')}
                        className={`pb-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors ${filter === 'PENDING' ? 'border-yellow-500 text-yellow-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                    >
                        In Bearbeitung
                    </button>
                    <button 
                        onClick={() => setFilter('SENT')}
                        className={`pb-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors ${filter === 'SENT' ? 'border-green-500 text-green-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                    >
                        Erfolgreich
                    </button>
                    <button 
                        onClick={() => setFilter('ERROR')}
                        className={`pb-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors ${filter === 'ERROR' ? 'border-red-500 text-red-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                    >
                        Fehlerhaft
                    </button>
                </div>
            </div>

            {/* List Content */}
            <div className="flex-1 overflow-y-auto custom-scrollbar px-8 py-6">
                <div className="bg-white dark:bg-gray-900 border border-[#e7ebf3] dark:border-gray-800 rounded-xl shadow-sm overflow-hidden">
                    <table className="w-full text-left text-sm border-collapse">
                        <thead className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
                            <tr>
                                <th className="px-6 py-3 font-bold text-[10px] text-gray-500 uppercase tracking-widest w-48">Kanal / Medium</th>
                                <th className="px-6 py-3 font-bold text-[10px] text-gray-500 uppercase tracking-widest w-1/4">Empfänger</th>
                                <th className="px-6 py-3 font-bold text-[10px] text-gray-500 uppercase tracking-widest">Inhalt / Vorgang</th>
                                <th className="px-6 py-3 font-bold text-[10px] text-gray-500 uppercase tracking-widest w-32">Status</th>
                                <th className="px-6 py-3 font-bold text-[10px] text-gray-500 uppercase tracking-widest text-right w-40">Zeitpunkt</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                            {getFilteredItems().map(item => {
                                const meta = getTransmissionMeta(item.type);
                                return (
                                    <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className={`size-10 rounded-lg flex items-center justify-center border shadow-sm ${meta.theme}`}>
                                                    <span className="material-symbols-outlined text-xl">{meta.icon}</span>
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="text-xs font-bold text-gray-900 dark:text-white truncate max-w-[120px]">{item.methodLabel}</span>
                                                    <span className={`text-[9px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded w-fit mt-0.5 ${meta.badge}`}>
                                                        {meta.label}
                                                    </span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="font-bold text-gray-900 dark:text-white">{item.recipient}</div>
                                            <div className="text-xs text-gray-500 truncate max-w-[200px]">{item.recipientDetails}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-sm font-medium text-gray-800 dark:text-gray-200">{item.subject}</div>
                                            <div className="flex items-center gap-2 mt-1">
                                                <span className="text-[10px] font-mono bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded text-gray-600 dark:text-gray-400">
                                                    {item.caseNumber}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2.5 py-1 rounded text-[10px] font-bold uppercase border ${getStatusStyle(item.status)}`}>
                                                {item.status.replace('_', ' ')}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="text-xs font-medium text-gray-900 dark:text-white">
                                                {new Date(item.sentAt || item.createdAt).toLocaleDateString('de-DE')}
                                            </div>
                                            <div className="text-[10px] text-gray-500">
                                                {new Date(item.sentAt || item.createdAt).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })} Uhr
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                            {getFilteredItems().length === 0 && (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center text-gray-400">
                                        <span className="material-symbols-outlined text-4xl mb-2 opacity-30">outbox</span>
                                        <p>Keine Einträge gefunden.</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </section>
    );
};
