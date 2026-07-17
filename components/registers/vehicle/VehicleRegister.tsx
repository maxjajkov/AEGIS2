
import React, { useState, useEffect } from 'react';
import { Vehicle, INITIAL_VEHICLES, LogEntry, Defect } from './Vehicles';
import { VehicleList } from './VehicleList';
import { VehicleRegisterModal, ActionType } from './VehicleRegisterModal';

export const VehicleRegister: React.FC = () => {
    const [vehicles, setVehicles] = useState<Vehicle[]>(INITIAL_VEHICLES);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    
    // Main Modal State
    const [modal, setModal] = useState<{ open: boolean, action: ActionType }>({ open: false, action: 'TAKEOVER' });
    
    // Unlock Modal State (Simple)
    const [unlockModalOpen, setUnlockModalOpen] = useState(false);
    const [unlockVehicle, setUnlockVehicle] = useState<Vehicle | null>(null);

    // External Warning State
    const [showExtWarning, setShowExtWarning] = useState(false);
    const [pendingExtSuffix, setPendingExtSuffix] = useState('');

    // Timer to force re-render for duration updates
    const [, setTick] = useState(0);
    useEffect(() => {
        const timer = setInterval(() => setTick(t => t + 1), 60000);
        return () => clearInterval(timer);
    }, []);

    const selectedVehicle = vehicles.find(v => v.id === selectedId);

    // Splitting Data
    const availableVehicles = vehicles.filter(v => v.status === 'Einsatzbereit');
    const activeTrips = vehicles.filter(v => v.status === 'Unterwegs');
    const unavailableVehicles = vehicles.filter(v => v.status === 'Werkstatt' || v.status === 'Sperre');

    // Direct Action Handler
    const handleVehicleClick = (v: Vehicle) => {
        if (v.status === 'Werkstatt' || v.status === 'Sperre') {
            setUnlockVehicle(v);
            setUnlockModalOpen(true);
            return;
        }

        setSelectedId(v.id);
        
        let defaultAction: ActionType = 'TAKEOVER';
        if (v.status === 'Unterwegs') defaultAction = 'RETURN';
        
        setModal({ open: true, action: defaultAction });
    };

    const handleListSelect = (id: string) => {
        const v = vehicles.find(veh => veh.id === id);
        if (v) handleVehicleClick(v);
    };

    const handleAddExternalRequest = (suffix: string) => {
        const exists = vehicles.find(v => v.plateNumber === suffix);
        if (exists) {
            handleVehicleClick(exists);
            return;
        }
        setPendingExtSuffix(suffix);
        setShowExtWarning(true);
    };

    const confirmAddExternal = () => {
        const suffix = pendingExtSuffix;
        const fullPlate = `NRW 4-${suffix}`;
        
        const newV: Vehicle = {
            id: Date.now().toString(),
            plateNumber: suffix,
            plateFull: fullPlate,
            name: 'Fremdfahrzeug',
            type: 'Unbekannt',
            status: 'Einsatzbereit',
            mileage: 0,
            fuelLevel: 50,
            tankVolume: 60,
            avgConsumption: 8.0,
            fuelType: 'Diesel',
            power: 0,
            tireType: 'Allwetter',
            tireCondition: 'OK',
            lastInspection: '-',
            nextInspection: '-',
            brakeStatus: 'Gut',
            isExternal: true,
            history: [{
                id: 'init',
                date: new Date().toLocaleDateString('de-DE'),
                timestamp: Date.now(),
                action: 'Übernahme',
                driver: 'System',
                detail: 'Fremdfahrzeug temporär erfasst'
            }],
            defects: []
        };
        setVehicles([newV, ...vehicles]);
        setShowExtWarning(false);
        setSelectedId(newV.id);
        setModal({ open: true, action: 'TAKEOVER' });
    };

    const handleAction = (updates: Partial<Vehicle>, entry: LogEntry, newDefect?: Defect) => {
        if (!selectedVehicle) return;
        let updatedVehicle = { ...selectedVehicle, ...updates, history: [entry, ...selectedVehicle.history] };
        
        if (newDefect) {
            updatedVehicle.defects = [newDefect, ...updatedVehicle.defects];
        }

        setVehicles(prev => prev.map(v => v.id === selectedVehicle.id ? updatedVehicle : v));
        setModal({ ...modal, open: false });
        setSelectedId(null);
    };

    // Unlock Action
    const handleUnlock = () => {
        if (!unlockVehicle) return;
        
        const logEntry: LogEntry = {
            id: Date.now().toString(),
            date: new Date().toLocaleDateString('de-DE') + ' ' + new Date().toLocaleTimeString('de-DE', {hour:'2-digit', minute:'2-digit'}),
            timestamp: Date.now(),
            action: 'Wartung',
            driver: 'System',
            detail: 'Fahrzeug wieder freigegeben (Mangel behoben).'
        };

        const updatedVehicle = { 
            ...unlockVehicle, 
            status: 'Einsatzbereit', 
            defects: [], // Clear defects
            history: [logEntry, ...unlockVehicle.history]
        } as Vehicle;

        setVehicles(prev => prev.map(v => v.id === unlockVehicle.id ? updatedVehicle : v));
        setUnlockModalOpen(false);
        setUnlockVehicle(null);
    };

    const getDuration = (timestamp?: number) => {
        if (!timestamp) return '-';
        const diff = Date.now() - timestamp;
        const mins = Math.floor(diff / 60000);
        const hrs = Math.floor(mins / 60);
        return `${hrs}h ${mins % 60}m`;
    };

    return (
        <section className="flex-1 flex overflow-hidden bg-background-light dark:bg-background-dark relative">
            
            <VehicleList 
                vehicles={availableVehicles}
                selectedId={selectedId}
                onSelect={handleListSelect}
                onAddExternal={handleAddExternalRequest}
            />
            
            <div className="flex-1 bg-gray-50/50 dark:bg-black/10 overflow-y-auto custom-scrollbar relative flex flex-col p-8">
                
                <div className="flex items-center gap-3 mb-6">
                    <span className="size-3 rounded-full bg-blue-500 animate-pulse shadow-[0_0_12px_rgba(59,130,246,0.6)]"></span>
                    <h2 className="text-xl font-black text-gray-900 dark:text-white uppercase tracking-wider">Offene Fahrten</h2>
                </div>

                {activeTrips.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-64 bg-white dark:bg-gray-900 rounded-3xl border-2 border-dashed border-gray-200 dark:border-gray-800">
                            <div className="size-16 bg-gray-50 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
                                <span className="material-symbols-outlined text-3xl text-gray-300">no_crash</span>
                            </div>
                            <p className="text-gray-400 font-medium">Keine Fahrzeuge unterwegs.</p>
                            <p className="text-xs text-gray-400">Klicken Sie links auf ein Fahrzeug, um eine Fahrt zu starten.</p>
                        </div>
                ) : (
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                        {activeTrips.map(v => (
                            <div 
                                key={v.id} 
                                onClick={() => handleVehicleClick(v)}
                                className="bg-white dark:bg-gray-900 p-5 rounded-2xl border border-blue-100 dark:border-blue-900 shadow-sm hover:shadow-md hover:border-blue-300 transition-all cursor-pointer group relative overflow-hidden"
                            >
                                <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
                                    <span className="material-symbols-outlined text-6xl text-blue-600">timer</span>
                                </div>

                                <div className="flex justify-between items-start relative z-10 mb-4">
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <h3 className="text-2xl font-black font-mono text-gray-900 dark:text-white">{v.plateNumber}</h3>
                                            {v.isExternal && <span className="bg-yellow-400 text-yellow-900 text-[9px] font-black px-1.5 py-0.5 rounded">EXT</span>}
                                        </div>
                                        <p className="text-xs font-bold text-gray-500 uppercase">{v.name}</p>
                                    </div>
                                    <div className="text-right">
                                        <span className="block text-2xl font-black text-blue-600">{getDuration(v.sinceTimestamp)}</span>
                                        <span className="text-[10px] text-blue-400 uppercase font-bold tracking-widest">Fahrtzeit</span>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 bg-blue-50 dark:bg-blue-900/20 p-3 rounded-xl border border-blue-100 dark:border-blue-800/50">
                                    <div className="size-10 rounded-full bg-white dark:bg-blue-900 flex items-center justify-center text-blue-600">
                                        <span className="material-symbols-outlined">person</span>
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-gray-900 dark:text-white">{v.currentDriver}</p>
                                        <p className="text-xs text-gray-500">Gestartet: {v.since}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* RIGHT: Unavailable (Workshop/Blocked) */}
            <div className="w-[280px] bg-white dark:bg-gray-900 border-l border-gray-200 dark:border-gray-800 flex flex-col z-20 shrink-0 shadow-[-4px_0_24px_rgba(0,0,0,0.02)]">
                <div className="p-5 border-b border-gray-100 dark:border-gray-800 bg-red-50/10">
                    <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                        <span className="material-symbols-outlined text-sm">build_circle</span>
                        Nicht Verfügbar
                    </h3>
                </div>
                
                <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-3">
                    {unavailableVehicles.length === 0 ? (
                        <div className="text-center py-10 text-gray-400 italic text-xs">Alles einsatzbereit.</div>
                    ) : (
                        unavailableVehicles.map(v => (
                            <div 
                                key={v.id} 
                                onClick={() => handleVehicleClick(v)}
                                className="p-3 rounded-xl border border-red-100 dark:border-red-900/30 bg-red-50/50 dark:bg-red-900/10 cursor-pointer hover:bg-red-100 dark:hover:bg-red-900/20 transition-colors"
                            >
                                <div className="flex justify-between items-start mb-2">
                                    <div className="flex items-center gap-2">
                                        <span className="font-mono font-bold text-sm text-gray-900 dark:text-white">{v.plateNumber}</span>
                                        {v.isExternal && <span className="bg-yellow-400 text-yellow-900 text-[8px] font-black px-1 py-0.5 rounded">EXT</span>}
                                    </div>
                                    <span className="material-symbols-outlined text-red-500 text-lg">
                                        {v.status === 'Werkstatt' ? 'build' : 'block'}
                                    </span>
                                </div>
                                <div className="text-xs font-medium text-red-800 dark:text-red-400 mb-2">{v.status}</div>
                                {v.defects.length > 0 && (
                                    <div className="text-[10px] text-gray-600 dark:text-gray-400 bg-white dark:bg-gray-800 p-2 rounded border border-red-100 dark:border-red-900/30">
                                        {v.defects[0].description}
                                    </div>
                                )}
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Standard Modal for Active/Available */}
            <VehicleRegisterModal 
                isOpen={modal.open} 
                vehicle={selectedVehicle || null} 
                initialAction={modal.action} 
                onClose={() => { setModal({...modal, open: false}); setSelectedId(null); }} 
                onSubmit={handleAction} 
            />

            {/* Simple Unlock Modal */}
            {unlockModalOpen && unlockVehicle && (
                <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
                    <div className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-sm border border-red-200 dark:border-red-800 p-6 animate-in zoom-in-95 duration-200">
                        <div className="flex flex-col items-center text-center">
                            <div className="size-14 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mb-4 text-red-600 dark:text-red-500 border border-red-200 dark:border-red-800">
                                <span className="material-symbols-outlined text-3xl">lock</span>
                            </div>
                            <h3 className="text-lg font-black text-gray-900 dark:text-white uppercase tracking-tight mb-1">Fahrzeug gesperrt</h3>
                            <p className="text-xs font-mono text-gray-500 mb-4">{unlockVehicle.plateFull}</p>
                            
                            <div className="w-full bg-red-50 dark:bg-red-900/20 p-3 rounded-lg border border-red-100 dark:border-red-900/50 mb-6 text-left">
                                <p className="text-[10px] font-bold text-red-800 dark:text-red-400 uppercase mb-1">Grund der Sperrung</p>
                                <p className="text-sm text-gray-700 dark:text-gray-300">
                                    {unlockVehicle.defects[0]?.description || 'Unbekannter Defekt / Wartung'}
                                </p>
                            </div>

                            <p className="text-xs text-gray-500 mb-6">
                                Möchten Sie das Fahrzeug als <strong>repariert / einsatzbereit</strong> melden?
                            </p>

                            <div className="flex gap-3 w-full">
                                <button 
                                    onClick={() => setUnlockModalOpen(false)} 
                                    className="flex-1 py-3 border border-gray-200 dark:border-gray-700 rounded-xl font-bold text-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-xs uppercase tracking-wide"
                                >
                                    Abbrechen
                                </button>
                                <button 
                                    onClick={handleUnlock}
                                    className="flex-1 py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl font-bold transition-colors shadow-lg text-xs uppercase tracking-wide flex items-center justify-center gap-2"
                                >
                                    <span className="material-symbols-outlined text-base">check_circle</span> Freigeben
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* EXTERNAL VEHICLE WARNING MODAL */}
            {showExtWarning && (
                <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
                    <div className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-sm border border-orange-200 dark:border-orange-800 p-6 animate-in zoom-in-95 duration-200">
                        <div className="flex flex-col items-center text-center">
                            <div className="size-14 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center mb-4 text-orange-600 dark:text-orange-500 border border-orange-200 dark:border-orange-800">
                                <span className="material-symbols-outlined text-3xl">garage</span>
                            </div>
                            <h3 className="text-lg font-black text-gray-900 dark:text-white uppercase tracking-tight mb-2">Fremdfahrzeug erfassen?</h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 leading-relaxed">
                                Das Kennzeichen <span className="font-mono font-bold text-gray-900 dark:text-white">NRW 4-{pendingExtSuffix}</span> gehört nicht zum festen Bestand dieser Dienststelle.
                            </p>
                            <p className="text-xs text-orange-600 dark:text-orange-400 font-bold bg-orange-50 dark:bg-orange-900/20 p-2 rounded border border-orange-100 dark:border-orange-900/50 mb-6 w-full">
                                Fahrzeug wird temporär ins Fahrtenbuch aufgenommen.
                            </p>
                            <div className="flex gap-3 w-full">
                                <button 
                                    onClick={() => setShowExtWarning(false)} 
                                    className="flex-1 py-3 border border-gray-200 dark:border-gray-700 rounded-xl font-bold text-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-xs uppercase tracking-wide"
                                >
                                    Abbrechen
                                </button>
                                <button 
                                    onClick={confirmAddExternal}
                                    className="flex-1 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-bold transition-colors shadow-lg shadow-orange-500/20 text-xs uppercase tracking-wide flex items-center justify-center gap-2"
                                >
                                    <span className="material-symbols-outlined text-base">add_circle</span> Hinzufügen
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
};
