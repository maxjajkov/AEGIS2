
import React, { useState, useMemo, useEffect } from 'react';

export type NotificationType = 'ASSIGNMENT' | 'MAIL' | 'EVIDENCE' | 'APPROVAL' | 'DEADLINE';

export interface Notification {
    id: string;
    type: NotificationType;
    title: string;
    message: string;
    detailText?: string; 
    timestamp: string;
    rawTime: number; 
    caseNumber?: string;
    sender?: string;
    isRead: boolean;
}

const MOCK_NOTIFICATIONS: Notification[] = [
    {
        id: 'n1',
        type: 'ASSIGNMENT',
        title: 'Neuer Vorgang zugewiesen',
        message: 'DGL hat Ihnen den Vorgang "Schwerer Raub auf Tankstelle" zur weiteren Sachbearbeitung zugewiesen.',
        detailText: 'Bitte um zeitnahe Übernahme. Erste Maßnahmen wurden durch den Frühdienst getroffen. Zeugenvernehmungen stehen noch aus. Rücksprache mit Kriminalwache erforderlich.',
        caseNumber: '2024-NRW-DE-1234-567-001',
        timestamp: 'Vor 15 Min',
        rawTime: Date.now() - 1000 * 60 * 15,
        sender: 'DGL (PHK Müller)',
        isRead: false
    },
    {
        id: 'n2',
        type: 'MAIL',
        title: 'Neuer Posteingang',
        message: 'Ein Fax der Staatsanwaltschaft (Nachermittlung) wurde zum Vorgang hinzugefügt.',
        caseNumber: '2024-NRW-DE-1234-567-005',
        timestamp: 'Vor 2 Std',
        rawTime: Date.now() - 1000 * 60 * 120,
        sender: 'Geschäftszimmer',
        isRead: false
    },
    {
        id: 'n3',
        type: 'EVIDENCE',
        title: 'Asservatenbewegung',
        message: 'Das Asservat "Mobiltelefon Samsung" wurde durch die Asservatenstelle an den Eigentümer ausgehändigt.',
        caseNumber: '2024-NRW-DE-1234-567-003',
        timestamp: 'Gestern, 14:30',
        rawTime: Date.now() - 1000 * 60 * 60 * 24,
        sender: 'Asservatenstelle',
        isRead: true
    },
    {
        id: 'n4',
        type: 'APPROVAL',
        title: 'Abverfügung genehmigt',
        message: 'Ihr Abgabebericht an das Kriminalkommissariat 14 wurde vom DGL genehmigt und versendet.',
        caseNumber: '2024-NRW-DE-1234-567-002',
        timestamp: 'Gestern, 09:15',
        rawTime: Date.now() - 1000 * 60 * 60 * 29,
        sender: 'System',
        isRead: true
    },
    {
        id: 'n5',
        type: 'DEADLINE',
        title: 'Wiedervorlage fällig',
        message: 'Vorgang zur Haftprüfung fällig. Bitte Sachstand prüfen.',
        caseNumber: '2024-NRW-DE-1234-567-004',
        timestamp: '10.04.2024',
        rawTime: Date.now() - 1000 * 60 * 60 * 48,
        sender: 'System',
        isRead: true
    }
];

interface NotificationsModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export const NotificationsModal: React.FC<NotificationsModalProps> = ({ isOpen, onClose }) => {
    const [notifications, setNotifications] = useState<Notification[]>(MOCK_NOTIFICATIONS);
    const [showFullCenter, setShowFullCenter] = useState(false);
    const [filter, setFilter] = useState<'ALL' | 'UNREAD' | NotificationType>('ALL');
    const [selectedNotifId, setSelectedNotifId] = useState<string | null>(null);

    // Reset to dropdown view whenever the modal is closed
    useEffect(() => {
        if (!isOpen) {
            setShowFullCenter(false);
        }
    }, [isOpen]);

    if (!isOpen) return null;

    // Actions
    const markAsRead = (id: string, e?: React.MouseEvent) => {
        if (e) e.stopPropagation();
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
    };

    const markAllRead = () => {
        setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    };

    const deleteNotification = (id: string, e?: React.MouseEvent) => {
        if (e) e.stopPropagation();
        setNotifications(prev => prev.filter(n => n.id !== id));
        if (selectedNotifId === id) setSelectedNotifId(null);
    };

    const handleOpenFullCenter = () => {
        setShowFullCenter(true);
    };

    const handleBackToDropdown = () => {
        setShowFullCenter(false);
    };

    const unreadCount = notifications.filter(n => !n.isRead).length;

    // Derived Data for Views
    const dropdownList = notifications.filter(n => !n.isRead).sort((a,b) => b.rawTime - a.rawTime);
    
    const fullCenterList = notifications.filter(n => {
        if (filter === 'ALL') return true;
        if (filter === 'UNREAD') return !n.isRead;
        return n.type === filter;
    }).sort((a,b) => b.rawTime - a.rawTime);

    const selectedNotification = notifications.find(n => n.id === selectedNotifId) || fullCenterList[0];

    const getIconStyle = (type: NotificationType) => {
        switch (type) {
            case 'ASSIGNMENT': return { icon: 'folder_shared', bg: 'bg-blue-100 dark:bg-blue-900/30', text: 'text-blue-600 dark:text-blue-400' };
            case 'MAIL': return { icon: 'mark_email_unread', bg: 'bg-yellow-100 dark:bg-yellow-900/30', text: 'text-yellow-700 dark:text-yellow-400' };
            case 'EVIDENCE': return { icon: 'inventory_2', bg: 'bg-orange-100 dark:bg-orange-900/30', text: 'text-orange-600 dark:text-orange-400' };
            case 'APPROVAL': return { icon: 'gavel', bg: 'bg-green-100 dark:bg-green-900/30', text: 'text-green-600 dark:text-green-400' };
            case 'DEADLINE': return { icon: 'timer', bg: 'bg-red-100 dark:bg-red-900/30', text: 'text-red-600 dark:text-red-400' };
            default: return { icon: 'notifications', bg: 'bg-gray-100', text: 'text-gray-600' };
        }
    };

    // --- FULL NOTIFICATION CENTER VIEW ---
    if (showFullCenter) {
        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-6 animate-in fade-in duration-200">
                <div className="bg-white dark:bg-gray-900 w-full max-w-7xl h-[85vh] rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 flex overflow-hidden">
                    
                    {/* Sidebar */}
                    <div className="w-72 bg-gray-50 dark:bg-gray-800/50 border-r border-gray-200 dark:border-gray-700 flex flex-col">
                        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                            <button 
                                onClick={handleBackToDropdown}
                                className="mb-4 flex items-center gap-1 text-[10px] font-bold text-gray-500 hover:text-primary transition-colors"
                            >
                                <span className="material-symbols-outlined text-sm">arrow_back</span> ZURÜCK
                            </button>
                            <h2 className="text-xl font-black text-gray-900 dark:text-white flex items-center gap-2">
                                <span className="material-symbols-outlined text-primary">notifications</span>
                                Nachrichten
                            </h2>
                        </div>
                        <nav className="flex-1 p-4 space-y-1">
                            <button onClick={() => setFilter('ALL')} className={`w-full text-left px-4 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider flex justify-between items-center ${filter === 'ALL' ? 'bg-white dark:bg-gray-700 shadow-sm text-primary' : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800'}`}>
                                <span>Alle</span>
                                <span className="bg-gray-200 dark:bg-gray-600 text-gray-600 dark:text-gray-300 px-1.5 py-0.5 rounded text-[10px]">{notifications.length}</span>
                            </button>
                            <button onClick={() => setFilter('UNREAD')} className={`w-full text-left px-4 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider flex justify-between items-center ${filter === 'UNREAD' ? 'bg-white dark:bg-gray-700 shadow-sm text-primary' : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800'}`}>
                                <span>Ungelesen</span>
                                {unreadCount > 0 && <span className="bg-red-500 text-white px-1.5 py-0.5 rounded text-[10px]">{unreadCount}</span>}
                            </button>
                            <div className="my-4 h-px bg-gray-200 dark:bg-gray-700"></div>
                            <button onClick={() => setFilter('ASSIGNMENT')} className={`w-full text-left px-4 py-2 rounded-lg text-xs font-medium flex items-center gap-3 ${filter === 'ASSIGNMENT' ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-100'}`}>
                                <span className="material-symbols-outlined text-sm">folder_shared</span> Zuweisungen
                            </button>
                            <button onClick={() => setFilter('MAIL')} className={`w-full text-left px-4 py-2 rounded-lg text-xs font-medium flex items-center gap-3 ${filter === 'MAIL' ? 'bg-yellow-50 text-yellow-700' : 'text-gray-600 hover:bg-gray-100'}`}>
                                <span className="material-symbols-outlined text-sm">mail</span> Posteingang
                            </button>
                            <button onClick={() => setFilter('APPROVAL')} className={`w-full text-left px-4 py-2 rounded-lg text-xs font-medium flex items-center gap-3 ${filter === 'APPROVAL' ? 'bg-green-50 text-green-700' : 'text-gray-600 hover:bg-gray-100'}`}>
                                <span className="material-symbols-outlined text-sm">gavel</span> Genehmigungen
                            </button>
                        </nav>
                        <div className="p-4 border-t border-gray-200 dark:border-gray-700">
                            <button onClick={onClose} className="w-full py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-xs font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                                SCHLIESSEN
                            </button>
                        </div>
                    </div>

                    {/* Master List */}
                    <div className="w-[450px] border-r border-gray-200 dark:border-gray-700 flex flex-col bg-white dark:bg-gray-900">
                        <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center bg-gray-50/30">
                            <span className="text-xs font-bold text-gray-500">{fullCenterList.length} Einträge</span>
                            <button onClick={markAllRead} className="text-[10px] font-bold text-primary hover:underline">ALLES GELESEN</button>
                        </div>
                        <div className="flex-1 overflow-y-auto custom-scrollbar">
                            {fullCenterList.map(n => {
                                const style = getIconStyle(n.type);
                                return (
                                    <div 
                                        key={n.id} 
                                        onClick={() => { setSelectedNotifId(n.id); if(!n.isRead) markAsRead(n.id); }}
                                        className={`p-4 border-b border-gray-100 dark:border-gray-800 cursor-pointer transition-colors hover:bg-gray-50 dark:hover:bg-gray-800 relative ${selectedNotification?.id === n.id ? 'bg-primary/5 border-l-4 border-l-primary -ml-[1px]' : 'border-l-4 border-l-transparent'} ${n.isRead ? 'opacity-75' : ''}`}
                                    >
                                        {!n.isRead && <div className="absolute top-4 right-4 size-2 bg-blue-500 rounded-full"></div>}
                                        <div className="flex gap-3">
                                            <div className={`size-10 rounded-full flex items-center justify-center shrink-0 ${style.bg} ${style.text}`}>
                                                <span className="material-symbols-outlined text-lg">{style.icon}</span>
                                            </div>
                                            <div className="min-w-0">
                                                <h4 className={`text-sm font-bold truncate mb-1 ${n.isRead ? 'text-gray-600 dark:text-gray-400' : 'text-gray-900 dark:text-white'}`}>{n.title}</h4>
                                                <p className="text-xs text-gray-500 line-clamp-2">{n.message}</p>
                                                <span className="text-[10px] text-gray-400 mt-2 block">{n.timestamp}</span>
                                            </div>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </div>

                    {/* Detail View */}
                    <div className="flex-1 flex flex-col bg-gray-50/50 dark:bg-gray-900/50">
                        {selectedNotification ? (
                            <>
                                <div className="p-8 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="flex items-center gap-3">
                                            <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${getIconStyle(selectedNotification.type).bg} ${getIconStyle(selectedNotification.type).text}`}>
                                                {selectedNotification.type}
                                            </span>
                                            <span className="text-xs text-gray-400">{selectedNotification.timestamp}</span>
                                        </div>
                                        <div className="flex gap-2">
                                            <button onClick={() => deleteNotification(selectedNotification.id)} className="p-2 hover:bg-red-50 text-gray-400 hover:text-red-500 rounded-full transition-colors" title="Löschen">
                                                <span className="material-symbols-outlined">delete</span>
                                            </button>
                                        </div>
                                    </div>
                                    <h1 className="text-2xl font-black text-gray-900 dark:text-white mb-2">{selectedNotification.title}</h1>
                                    <div className="flex items-center gap-2 text-sm text-gray-500">
                                        <span className="material-symbols-outlined text-base">person</span>
                                        <span>Von: <span className="font-bold text-gray-700 dark:text-gray-300">{selectedNotification.sender || 'System'}</span></span>
                                    </div>
                                </div>
                                <div className="p-8 flex-1 overflow-y-auto">
                                    <div className="prose dark:prose-invert max-w-none">
                                        <p className="font-bold text-gray-800 dark:text-gray-200">{selectedNotification.message}</p>
                                        {selectedNotification.detailText && (
                                            <p className="text-gray-600 dark:text-gray-400 mt-4 leading-relaxed bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                                                {selectedNotification.detailText}
                                            </p>
                                        )}
                                    </div>
                                    
                                    {selectedNotification.caseNumber && (
                                        <div className="mt-8">
                                            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2 block">Betroffener Vorgang</label>
                                            <div className="flex items-center justify-between bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="size-10 bg-primary/10 rounded-lg flex items-center justify-center text-primary">
                                                        <span className="material-symbols-outlined">folder</span>
                                                    </div>
                                                    <div>
                                                        <div className="font-mono font-bold text-sm text-gray-900 dark:text-white">{selectedNotification.caseNumber}</div>
                                                        <div className="text-xs text-gray-500">Klicken zum Öffnen</div>
                                                    </div>
                                                </div>
                                                <button className="px-4 py-2 bg-primary text-white text-xs font-bold rounded hover:bg-primary/90 transition-colors">
                                                    ÖFFNEN
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </>
                        ) : (
                            <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
                                <span className="material-symbols-outlined text-6xl mb-4 opacity-20">inbox</span>
                                <p className="text-sm font-medium">Keine Nachricht ausgewählt</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    // --- DROPDOWN VIEW (Standard) ---
    return (
        <>
            <div className="fixed inset-0 z-40" onClick={onClose}></div>
            
            <div className="absolute top-16 right-4 w-96 bg-white dark:bg-gray-900 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 z-50 overflow-hidden flex flex-col animate-in slide-in-from-top-2 duration-200">
                <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center bg-gray-50/50 dark:bg-gray-800/50">
                    <div className="flex items-center gap-2">
                        <h3 className="text-sm font-bold text-gray-900 dark:text-white">Ungelesen</h3>
                        {unreadCount > 0 && <span className="bg-primary text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">{unreadCount}</span>}
                    </div>
                    <button 
                        onClick={markAllRead}
                        className="text-[10px] font-bold text-gray-500 hover:text-primary transition-colors disabled:opacity-50"
                        disabled={dropdownList.length === 0}
                    >
                        ALLE LESEN
                    </button>
                </div>

                <div className="max-h-[450px] overflow-y-auto custom-scrollbar">
                    {dropdownList.length === 0 ? (
                        <div className="p-8 text-center text-gray-400">
                            <div className="size-12 bg-green-50 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto mb-3 text-green-500">
                                <span className="material-symbols-outlined text-2xl">check</span>
                            </div>
                            <p className="text-xs font-bold text-gray-600 dark:text-gray-300">Alles erledigt!</p>
                            <p className="text-[10px] mt-1">Keine neuen Benachrichtigungen.</p>
                        </div>
                    ) : (
                        <div className="divide-y divide-gray-100 dark:divide-gray-800">
                            {dropdownList.map(n => {
                                const style = getIconStyle(n.type);
                                return (
                                    <div key={n.id} className="p-4 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors group relative animate-in fade-in slide-in-from-right-4 duration-300">
                                        <div className="flex gap-3">
                                            <div className={`size-10 rounded-full flex items-center justify-center shrink-0 ${style.bg} ${style.text}`}>
                                                <span className="material-symbols-outlined text-xl">{style.icon}</span>
                                            </div>
                                            <div className="flex-1 min-w-0 pr-8">
                                                <div className="flex justify-between items-start mb-0.5">
                                                    <h4 className="text-xs font-bold truncate text-gray-900 dark:text-white pr-2">
                                                        {n.title}
                                                    </h4>
                                                    <span className="text-[10px] text-gray-400 whitespace-nowrap">{n.timestamp}</span>
                                                </div>
                                                <p className="text-xs text-gray-600 dark:text-gray-400 leading-snug mb-1.5 line-clamp-2">
                                                    {n.message}
                                                </p>
                                                {n.caseNumber && (
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-[10px] font-mono text-gray-400 bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded">
                                                            {n.caseNumber}
                                                        </span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                        
                                        <button 
                                            onClick={(e) => markAsRead(n.id, e)}
                                            className="absolute top-4 right-4 p-1 text-gray-300 hover:text-green-500 hover:bg-green-50 rounded-full transition-all"
                                            title="Als gelesen markieren"
                                        >
                                            <span className="material-symbols-outlined text-lg">check_circle</span>
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
                
                <div className="p-3 border-t border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50 text-center">
                    <button 
                        onClick={handleOpenFullCenter}
                        className="text-xs font-bold text-primary hover:text-primary/80 transition-colors w-full py-1 flex items-center justify-center gap-1"
                    >
                        Alle Anzeigen <span className="material-symbols-outlined text-sm">open_in_new</span>
                    </button>
                </div>
            </div>
        </>
    );
};
    