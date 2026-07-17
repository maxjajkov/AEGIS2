
import React, { useState, useEffect } from 'react';

interface ConnectionStatusModalProps {
    isOpen: boolean;
    onClose: () => void;
}

interface SystemStatus {
    id: string;
    name: string;
    type: string;
    category: 'SECURITY' | 'EXTERNAL' | 'INFRASTRUCTURE';
    status: 'PENDING' | 'ONLINE' | 'WARNING' | 'OFFLINE';
    latency: number;
    details: string;
}

const SYSTEMS_CONFIG: Omit<SystemStatus, 'status' | 'latency'>[] = [
    // Security & Crypto
    { id: 'hsm_1', name: 'HSM Cluster Nord', type: 'Signatur-Server', category: 'SECURITY', details: 'RSA-4096 / AES-256' },
    { id: 'hsm_2', name: 'HSM Cluster Süd', type: 'Verschlüsselung', category: 'SECURITY', details: 'RSA-4096 / Backup' },
    { id: 'pki', name: 'PKI Gateway', type: 'Zertifikatsdienst', category: 'SECURITY', details: 'SmartCard Auth Service' },
    
    // Infrastructure
    { id: 'db_main', name: 'Oracle DB Cluster', type: 'Datenbank', category: 'INFRASTRUCTURE', details: 'Vorgangsbestand (RW)' },
    { id: 'dms', name: 'DMS File Server', type: 'Dokumente', category: 'INFRASTRUCTURE', details: 'Blob Storage / PDF' },
    { id: 'exchange', name: 'Exchange Server', type: 'Kommunikation', category: 'INFRASTRUCTURE', details: 'E-Post / Fax-Gateway' },
    
    // External Systems
    { id: 'inpol', name: 'INPOL-Zentral', type: 'BKA Wiesbaden', category: 'EXTERNAL', details: 'Personen/Sachen Fahndung' },
    { id: 'zevis', name: 'ZEVIS', type: 'KBA Flensburg', category: 'EXTERNAL', details: 'Halterdaten / Führerscheine' },
    { id: 'sis', name: 'SIS II', type: 'Europol / Schengen', category: 'EXTERNAL', details: 'International Alerts' },
    { id: 'azr', name: 'AZR', type: 'BVA Köln', category: 'EXTERNAL', details: 'Ausländerzentralregister' },
];

export const ConnectionStatusModal: React.FC<ConnectionStatusModalProps> = ({ isOpen, onClose }) => {
    const [systems, setSystems] = useState<SystemStatus[]>([]);
    const [progress, setProgress] = useState(0);
    const [overallStatus, setOverallStatus] = useState<'CHECKING' | 'OK' | 'ISSUES'>('CHECKING');
    const [currentCheck, setCurrentCheck] = useState<string>('Initialisierung...');

    useEffect(() => {
        if (isOpen) {
            runChecks();
        }
    }, [isOpen]);

    const runChecks = () => {
        setOverallStatus('CHECKING');
        setProgress(0);
        setSystems(SYSTEMS_CONFIG.map(s => ({ ...s, status: 'PENDING', latency: 0 })));

        let completed = 0;
        const total = SYSTEMS_CONFIG.length;

        SYSTEMS_CONFIG.forEach((sys) => {
            // Simulate variable network delay
            const delay = Math.floor(Math.random() * 1200) + 300; 
            
            setTimeout(() => {
                setCurrentCheck(`Prüfe ${sys.name}...`);
                
                const isOffline = Math.random() > 0.98; // 2% chance complete fail
                const isSlow = !isOffline && Math.random() > 0.9; // 10% chance slow
                
                let status: SystemStatus['status'] = 'ONLINE';
                let latency = Math.floor(Math.random() * 45) + 5; // Crisp 5-50ms typically

                if (sys.category === 'EXTERNAL') latency += 25; // External slightly slower

                if (isOffline) {
                    status = 'OFFLINE';
                    latency = 0;
                } else if (isSlow) {
                    status = 'WARNING';
                    latency = Math.floor(Math.random() * 300) + 150; 
                }

                setSystems(prev => prev.map(s => s.id === sys.id ? { ...s, status, latency } : s));
                
                completed++;
                const newProgress = (completed / total) * 100;
                setProgress(newProgress);

                if (completed === total) {
                    setCurrentCheck('Diagnose abgeschlossen.');
                }
            }, delay);
        });
    };

    // Derived overall status
    useEffect(() => {
        if (progress === 100) {
            const hasOffline = systems.some(s => s.status === 'OFFLINE');
            const hasWarning = systems.some(s => s.status === 'WARNING');
            setOverallStatus(hasOffline ? 'ISSUES' : hasWarning ? 'ISSUES' : 'OK');
        }
    }, [systems, progress]);

    const getStatusIcon = (status: SystemStatus['status']) => {
        switch (status) {
            case 'PENDING': return <span className="size-2 rounded-full bg-gray-300 animate-ping"></span>;
            case 'ONLINE': return <span className="material-symbols-outlined text-green-500 text-lg">check_circle</span>;
            case 'WARNING': return <span className="material-symbols-outlined text-yellow-500 text-lg">warning</span>;
            case 'OFFLINE': return <span className="material-symbols-outlined text-red-500 text-lg">error</span>;
        }
    };

    const getRowStyle = (status: SystemStatus['status']) => {
        switch (status) {
            case 'PENDING': return 'opacity-70';
            case 'ONLINE': return 'bg-green-50/30 dark:bg-green-900/10 border-l-2 border-l-green-500';
            case 'WARNING': return 'bg-yellow-50/30 dark:bg-yellow-900/10 border-l-2 border-l-yellow-500';
            case 'OFFLINE': return 'bg-red-50/30 dark:bg-red-900/10 border-l-2 border-l-red-500';
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-2xl border border-gray-200 dark:border-gray-700 overflow-hidden flex flex-col max-h-[85vh] relative">
                
                {/* Header Section */}
                <div className={`p-6 border-b transition-colors duration-500 ${overallStatus === 'OK' ? 'bg-gradient-to-r from-green-50 to-white dark:from-green-900/20 dark:to-gray-900 border-green-100 dark:border-green-900' : overallStatus === 'ISSUES' ? 'bg-gradient-to-r from-red-50 to-white dark:from-red-900/20 dark:to-gray-900 border-red-100 dark:border-red-900' : 'bg-white dark:bg-gray-900 border-gray-100 dark:border-gray-800'}`}>
                    <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center gap-4">
                             <div className={`size-12 rounded-xl flex items-center justify-center shadow-sm border ${overallStatus === 'OK' ? 'bg-white text-green-600 border-green-200' : overallStatus === 'ISSUES' ? 'bg-white text-red-600 border-red-200' : 'bg-gray-100 text-gray-500 border-gray-200'}`}>
                                <span className={`material-symbols-outlined text-3xl ${overallStatus === 'CHECKING' ? 'animate-spin' : ''}`}>
                                    {overallStatus === 'CHECKING' ? 'sync' : overallStatus === 'OK' ? 'dns' : 'report_problem'}
                                </span>
                            </div>
                            <div>
                                <h2 className="text-xl font-black text-gray-900 dark:text-white leading-none mb-1">System-Diagnose</h2>
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                    {overallStatus === 'CHECKING' ? 'Verbindungsprüfung läuft...' : overallStatus === 'OK' ? 'Alle Systeme operational' : 'Störungen erkannt'}
                                </p>
                            </div>
                        </div>
                        <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full text-gray-400 transition-colors">
                            <span className="material-symbols-outlined">close</span>
                        </button>
                    </div>

                    {/* Live Progress Indicator */}
                    <div className="space-y-2">
                        <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider text-gray-400">
                            <span>{currentCheck}</span>
                            <span>{Math.round(progress)}%</span>
                        </div>
                        <div className="h-1.5 w-full bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                            <div className={`h-full transition-all duration-300 ease-out rounded-full ${overallStatus === 'ISSUES' ? 'bg-red-500' : 'bg-green-500'}`} style={{ width: `${progress}%` }}></div>
                        </div>
                    </div>
                </div>

                {/* Scrollable Content */}
                <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-6">
                    
                    {['SECURITY', 'INFRASTRUCTURE', 'EXTERNAL'].map((category) => (
                        <div key={category} className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                            <div className="flex items-center gap-2 mb-3">
                                <span className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">{category}</span>
                                <div className="h-px bg-gray-100 dark:bg-gray-800 flex-1"></div>
                            </div>
                            <div className="space-y-2">
                                {systems.filter(s => s.category === category).map(sys => (
                                    <div key={sys.id} className={`flex items-center justify-between p-3 rounded-lg border border-transparent hover:border-gray-200 dark:hover:border-gray-700 transition-all ${getRowStyle(sys.status)}`}>
                                        <div className="flex items-center gap-3">
                                            <div className="size-8 flex items-center justify-center bg-white dark:bg-gray-800 rounded border border-gray-100 dark:border-gray-700 shadow-sm text-gray-500">
                                                <span className="material-symbols-outlined text-lg">
                                                    {sys.category === 'SECURITY' ? 'security' : sys.category === 'EXTERNAL' ? 'public' : 'storage'}
                                                </span>
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-sm font-bold text-gray-900 dark:text-white leading-none">{sys.name}</span>
                                                    {sys.status === 'WARNING' && <span className="text-[9px] bg-yellow-100 text-yellow-800 px-1.5 rounded font-bold">SLOW</span>}
                                                    {sys.status === 'OFFLINE' && <span className="text-[9px] bg-red-100 text-red-800 px-1.5 rounded font-bold">ERROR</span>}
                                                </div>
                                                <div className="text-[10px] text-gray-500 font-mono mt-0.5">{sys.details} • {sys.type}</div>
                                            </div>
                                        </div>
                                        
                                        <div className="flex items-center gap-4">
                                            {sys.status !== 'PENDING' && sys.status !== 'OFFLINE' && (
                                                <div className="text-right">
                                                    <span className={`block font-mono text-xs font-bold ${sys.latency > 150 ? 'text-yellow-600' : 'text-green-600'}`}>
                                                        {sys.latency} ms
                                                    </span>
                                                    <span className="text-[9px] text-gray-300 uppercase">Ping</span>
                                                </div>
                                            )}
                                            <div className="w-6 flex justify-center">
                                                {getStatusIcon(sys.status)}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}

                </div>

                {/* Footer Actions */}
                <div className="p-4 border-t border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/50 flex justify-between items-center text-[10px] text-gray-400">
                    <div className="flex gap-4 font-mono">
                        <span>GW: 10.20.0.1</span>
                        <span>Client: 10.20.124.55</span>
                        <span className="text-green-600">TLS 1.3 Secured</span>
                    </div>
                    <button 
                        onClick={runChecks}
                        disabled={progress < 100}
                        className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-xs font-bold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 transition-colors shadow-sm"
                    >
                        <span className={`material-symbols-outlined text-sm ${progress < 100 ? 'animate-spin' : ''}`}>refresh</span>
                        ERNEUT PRÜFEN
                    </button>
                </div>
            </div>
        </div>
    );
};
