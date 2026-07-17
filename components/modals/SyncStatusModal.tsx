
import React, { useState, useEffect } from 'react';

interface SyncStatusModalProps {
    isOpen: boolean;
    onClose: () => void;
}

interface SyncLogEntry {
    id: string;
    action: string;
    entity: string;
    time: string;
    status: 'SUCCESS' | 'PENDING' | 'ERROR';
    size?: string;
}

const MOCK_LOGS: SyncLogEntry[] = [
    { id: '1', action: 'Update', entity: 'Vorgang #2024-001', time: 'Gerade eben', status: 'SUCCESS', size: '12 KB' },
    { id: '2', action: 'Upload', entity: 'Tatortfoto_01.jpg', time: 'Vor 2 Min', status: 'SUCCESS', size: '4.2 MB' },
    { id: '3', action: 'Create', entity: 'Person: Müller, Max', time: 'Vor 15 Min', status: 'SUCCESS', size: '2 KB' },
    { id: '4', action: 'Sync', entity: 'Katalogdaten (Inpol)', time: 'Heute, 08:00', status: 'SUCCESS', size: '150 KB' },
    { id: '5', action: 'Upload', entity: 'Bericht.pdf', time: 'Gestern, 16:30', status: 'ERROR', size: '0 KB' },
];

export const SyncStatusModal: React.FC<SyncStatusModalProps> = ({ isOpen, onClose }) => {
    const [isSyncing, setIsSyncing] = useState(false);
    const [progress, setProgress] = useState(100);
    const [status, setStatus] = useState<'IDLE' | 'SYNCING' | 'COMPLETED'>('IDLE');
    const [logs, setLogs] = useState<SyncLogEntry[]>(MOCK_LOGS);

    useEffect(() => {
        if (isOpen) {
            // Check status on open
            setStatus('IDLE');
        }
    }, [isOpen]);

    const handleManualSync = () => {
        setIsSyncing(true);
        setStatus('SYNCING');
        setProgress(0);

        const interval = setInterval(() => {
            setProgress(prev => {
                if (prev >= 100) {
                    clearInterval(interval);
                    setIsSyncing(false);
                    setStatus('COMPLETED');
                    
                    // Add a new log entry
                    const newLog: SyncLogEntry = {
                        id: Date.now().toString(),
                        action: 'Manuelle Synch.',
                        entity: 'Alle Datenbestände',
                        time: 'Gerade eben',
                        status: 'SUCCESS',
                        size: '45 KB'
                    };
                    setLogs([newLog, ...logs]);
                    
                    return 100;
                }
                return prev + Math.floor(Math.random() * 20);
            });
        }, 300);
    };

    if (!isOpen) return null;

    return (
        <>
            <div className="fixed inset-0 z-[60]" onClick={onClose}></div>
            <div className="absolute top-16 right-20 w-[400px] bg-white dark:bg-gray-900 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 z-[70] overflow-hidden flex flex-col animate-in fade-in slide-in-from-top-2 duration-200">
                
                {/* Header */}
                <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center bg-gray-50/50 dark:bg-gray-800/50">
                    <div className="flex items-center gap-2">
                        <div className={`size-8 rounded-lg flex items-center justify-center ${isSyncing ? 'bg-blue-100 text-blue-600 animate-pulse' : 'bg-green-100 text-green-600'}`}>
                            <span className={`material-symbols-outlined text-lg ${isSyncing ? 'animate-spin' : ''}`}>sync</span>
                        </div>
                        <div>
                            <h3 className="text-sm font-black text-gray-900 dark:text-white uppercase tracking-wide">SyncManager</h3>
                            <p className="text-[10px] text-gray-500 font-medium">
                                {isSyncing ? 'Synchronisiere Daten...' : 'Alle Systeme aktuell'}
                            </p>
                        </div>
                    </div>
                    {!isSyncing && (
                        <button 
                            onClick={handleManualSync}
                            className="text-[10px] font-bold text-primary hover:bg-primary/10 px-3 py-1.5 rounded transition-colors"
                        >
                            JETZT SYNCHRONISIEREN
                        </button>
                    )}
                </div>

                {/* Progress Bar (Visible only when syncing) */}
                {isSyncing && (
                    <div className="h-1 w-full bg-gray-100 dark:bg-gray-800">
                        <div 
                            className="h-full bg-blue-500 transition-all duration-300 ease-out" 
                            style={{ width: `${progress}%` }}
                        ></div>
                    </div>
                )}

                {/* Status Cards */}
                <div className="grid grid-cols-2 gap-px bg-gray-100 dark:bg-gray-800 border-b border-gray-100 dark:border-gray-800">
                    <div className="bg-white dark:bg-gray-900 p-4 flex flex-col gap-1">
                        <span className="text-[10px] font-bold text-gray-400 uppercase">Warteschlange</span>
                        <div className="flex items-center gap-2">
                            <span className="text-xl font-black text-gray-900 dark:text-white">{isSyncing ? '3' : '0'}</span>
                            <span className="text-xs text-gray-500">Objekte</span>
                        </div>
                    </div>
                    <div className="bg-white dark:bg-gray-900 p-4 flex flex-col gap-1">
                        <span className="text-[10px] font-bold text-gray-400 uppercase">Letzter Abgleich</span>
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-gray-700 dark:text-gray-300">
                                {status === 'COMPLETED' ? 'Gerade eben' : 'Vor 5 Min'}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Logs List */}
                <div className="flex-1 max-h-[300px] overflow-y-auto custom-scrollbar bg-gray-50/30 dark:bg-gray-900/30">
                    <div className="px-4 py-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest sticky top-0 bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm border-b border-gray-100 dark:border-gray-800 z-10">
                        Übertragungsprotokoll
                    </div>
                    <div className="divide-y divide-gray-100 dark:divide-gray-800">
                        {logs.map((log) => (
                            <div key={log.id} className="px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors flex items-start gap-3">
                                <div className={`mt-0.5 size-2 rounded-full shrink-0 ${
                                    log.status === 'SUCCESS' ? 'bg-green-500' :
                                    log.status === 'PENDING' ? 'bg-yellow-500' : 'bg-red-500'
                                }`}></div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-center mb-0.5">
                                        <span className="text-xs font-bold text-gray-900 dark:text-white truncate pr-2">{log.entity}</span>
                                        <span className="text-[9px] text-gray-400 whitespace-nowrap">{log.time}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-[10px] text-gray-500">
                                        <span>{log.action}</span>
                                        <span className="font-mono">{log.size}</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Footer */}
                <div className="p-3 bg-gray-50 dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 text-center">
                    <div className="flex justify-center items-center gap-2 text-[10px] text-gray-400">
                        <span className="size-1.5 rounded-full bg-green-500"></span>
                        <span className="font-mono">Server: connected (14ms)</span>
                    </div>
                </div>
            </div>
        </>
    );
};
