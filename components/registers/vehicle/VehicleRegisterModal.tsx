
import React, { useState, useEffect } from 'react';
import { Vehicle, LogEntry, Defect } from './Vehicles';

export type ActionType = 'TAKEOVER' | 'RETURN' | 'REFUEL';

interface Props {
    isOpen: boolean;
    vehicle: Vehicle | null;
    initialAction: ActionType;
    onClose: () => void;
    onSubmit: (updates: Partial<Vehicle>, entry: LogEntry, newDefect?: Defect) => void;
}

const NO_SPINNER_CLASS = "[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none";

export const VehicleRegisterModal: React.FC<Props> = ({ isOpen, vehicle, initialAction, onClose, onSubmit }) => {
    const [activeTab, setActiveTab] = useState<ActionType>(initialAction);
    
    // Standard Fields
    const [driver, setDriver] = useState('');
    const [mileage, setMileage] = useState('');
    
    // Fuel Logic
    const [calculatedFuel, setCalculatedFuel] = useState<number | null>(null);
    const [refuelAmount, setRefuelAmount] = useState('');
    const [isFullTank, setIsFullTank] = useState(false);
    
    // Defect Logic
    const [reportDefect, setReportDefect] = useState(false);
    const [defectDesc, setDefectDesc] = useState('');
    const [isNotUsable, setIsNotUsable] = useState(false); 

    // Maintenance Logic
    const [maintenancePerformed, setMaintenancePerformed] = useState({
        inspection: false,
        brakes: false,
        tires: false,
        oil: false
    });

    useEffect(() => {
        if (isOpen && vehicle) {
            setDriver(vehicle.currentDriver || '');
            setMileage(vehicle.mileage.toString());
            setRefuelAmount('');
            setIsFullTank(false);
            setReportDefect(false);
            setDefectDesc('');
            setIsNotUsable(false);
            setCalculatedFuel(vehicle.fuelLevel);
            setMaintenancePerformed({ inspection: false, brakes: false, tires: false, oil: false });
            
            // Validate Initial Action
            let safeAction = initialAction;
            // Workflow: Vehicle must be TAKEN OVER before REFUEL/MAINTENANCE
            if (vehicle.status === 'Einsatzbereit' && initialAction === 'REFUEL') safeAction = 'TAKEOVER';
            
            if (vehicle.status === 'Unterwegs' && initialAction === 'TAKEOVER') safeAction = 'RETURN';
            if (vehicle.status === 'Einsatzbereit' && initialAction === 'RETURN') safeAction = 'TAKEOVER';
            
            setActiveTab(safeAction);
        }
    }, [isOpen, vehicle, initialAction]);

    // Dynamic Fuel Calculation on Mileage Change
    useEffect(() => {
        if (activeTab === 'RETURN' && vehicle && mileage) {
            const newKm = parseInt(mileage);
            const dist = newKm - vehicle.mileage;
            if (dist > 0) {
                // Calculate used liters: (dist / 100) * avgConsumption
                const usedLiters = (dist / 100) * vehicle.avgConsumption;
                // Calculate used percentage: (usedLiters / tankVolume) * 100
                const usedPercent = (usedLiters / vehicle.tankVolume) * 100;
                
                let newLevel = vehicle.fuelLevel - usedPercent;
                if (newLevel < 0) newLevel = 0;
                setCalculatedFuel(Math.round(newLevel));
            } else {
                setCalculatedFuel(vehicle.fuelLevel);
            }
        }
    }, [mileage, activeTab, vehicle]);

    if (!isOpen || !vehicle) return null;

    const handleSubmit = () => {
        const newKm = parseInt(mileage) || vehicle.mileage;
        let updates: Partial<Vehicle> = {};
        let actionLabel = 'Übernahme';
        let detailText = '';

        // Defect Handling
        let newDefect: Defect | undefined = undefined;
        if (reportDefect && defectDesc) {
            newDefect = {
                id: Date.now().toString(),
                date: new Date().toLocaleDateString('de-DE'),
                description: defectDesc,
                reportedBy: driver || 'Unbekannt',
                status: 'OPEN',
                priority: isNotUsable ? 'CRITICAL' : 'HIGH'
            };
        }

        if (activeTab === 'TAKEOVER') {
            if (reportDefect && isNotUsable) {
                updates = { status: 'Werkstatt' }; 
                actionLabel = 'Mangel';
                detailText += `Übernahme abgebrochen: ${defectDesc}`;
            } else {
                updates = {
                    status: 'Unterwegs',
                    currentDriver: driver,
                    since: new Date().toLocaleTimeString('de-DE', {hour:'2-digit', minute:'2-digit'}) + ' Uhr',
                    sinceTimestamp: Date.now(),
                    mileage: newKm
                };
                actionLabel = 'Übernahme';
                detailText += reportDefect ? `Mit Mangel übernommen: ${defectDesc}` : 'Dienstfahrt gestartet';
            }
        } else if (activeTab === 'RETURN') {
            updates = {
                status: (reportDefect && isNotUsable) ? 'Werkstatt' : 'Einsatzbereit',
                currentDriver: undefined,
                since: undefined,
                sinceTimestamp: undefined,
                mileage: newKm,
                fuelLevel: calculatedFuel || vehicle.fuelLevel,
                location: 'Hof'
            };
            actionLabel = 'Abgabe';
            const kmDiff = newKm - vehicle.mileage;
            detailText = `Fahrtende (+${kmDiff} km). Tank: ${calculatedFuel}%.` + (reportDefect ? ` Mangel: ${defectDesc}` : '');
        } else if (activeTab === 'REFUEL') {
            // Maintenance & Refuel Logic
            let newFuel = vehicle.fuelLevel;
            let refuelMsg = '';
            
            const liters = parseFloat(refuelAmount) || 0;

            if (isFullTank) {
                // If "Volltanken", force to 100% regardless of math
                newFuel = 100;
                refuelMsg = `Volltanken (${liters} Liter).`;
            } else if (liters > 0) {
                // If partial, calculate based on liters added
                const addedPercent = (liters / vehicle.tankVolume) * 100;
                newFuel = Math.min(100, vehicle.fuelLevel + addedPercent);
                refuelMsg = `${liters} Liter getankt.`;
            } else {
                refuelMsg = 'Keine Betankung.';
            }

            // Maintenance Updates
            if (maintenancePerformed.inspection) updates.lastInspection = new Date().toLocaleDateString('de-DE');
            if (maintenancePerformed.brakes) updates.brakeStatus = 'Gut';
            if (maintenancePerformed.tires) updates.tireCondition = 'Gut';

            updates = { ...updates, fuelLevel: Math.round(newFuel), mileage: newKm };
            actionLabel = 'Wartung';
            
            const maintenanceList = Object.keys(maintenancePerformed).filter(k => maintenancePerformed[k as keyof typeof maintenancePerformed]).map(k => k.toUpperCase());
            detailText = `${refuelMsg} ${maintenanceList.length > 0 ? 'Wartung: ' + maintenanceList.join(', ') : ''}`;
        }

        let logEntry: LogEntry = {
            id: Date.now().toString(),
            date: new Date().toLocaleDateString('de-DE') + ' ' + new Date().toLocaleTimeString('de-DE', {hour:'2-digit', minute:'2-digit'}),
            timestamp: Date.now(),
            action: actionLabel as any,
            driver: driver || 'Unbekannt',
            detail: detailText,
            mileageSnapshot: newKm
        };

        onSubmit(updates, logEntry, newDefect);
    };

    const TabButton = ({ id, icon, label }: { id: ActionType, icon: string, label: string }) => {
        // Validation for tabs
        let disabled = false;
        
        // Takeover only allowed if not busy
        if (id === 'TAKEOVER') disabled = vehicle.status === 'Unterwegs';
        
        // Return only allowed if busy
        if (id === 'RETURN') disabled = vehicle.status === 'Einsatzbereit';
        
        // Refuel only allowed if busy (must be taken over to be serviced)
        if (id === 'REFUEL') disabled = vehicle.status === 'Einsatzbereit'; 

        return (
            <button
                onClick={() => !disabled && setActiveTab(id)}
                disabled={disabled}
                className={`flex-1 py-4 flex flex-col items-center gap-1 border-b-2 transition-colors ${
                    activeTab === id 
                    ? 'border-blue-600 text-blue-600 bg-blue-50 dark:bg-blue-900/10' 
                    : disabled
                        ? 'border-transparent text-gray-300 cursor-not-allowed opacity-50'
                        : 'border-transparent text-gray-400 hover:text-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800'
                }`}
            >
                <span className="material-symbols-outlined text-2xl">{icon}</span>
                <span className="text-[10px] font-bold uppercase tracking-wide">{label}</span>
            </button>
        );
    };

    // Helper Component for Data display
    const DataItem = ({ label, value, icon, warning }: { label: string, value: string, icon: string, warning?: boolean }) => (
        <div className={`p-2 rounded border flex items-center gap-2 ${warning ? 'bg-red-50 border-red-200 text-red-700' : 'bg-gray-50 border-gray-100 text-gray-600'} dark:bg-gray-800 dark:border-gray-700`}>
            <span className={`material-symbols-outlined text-lg ${warning ? 'text-red-500' : 'text-gray-400'}`}>{icon}</span>
            <div className="flex-1 min-w-0">
                <div className="text-[9px] font-bold uppercase opacity-70">{label}</div>
                <div className="text-xs font-bold truncate dark:text-gray-200">{value}</div>
            </div>
        </div>
    );

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-in fade-in">
            <div className="bg-white dark:bg-gray-900 rounded-3xl shadow-2xl w-full max-w-6xl border border-gray-200 dark:border-gray-700 flex overflow-hidden h-[85vh]">
                
                {/* LEFT SIDE: Actions */}
                <div className="flex-1 flex flex-col border-r border-gray-200 dark:border-gray-700 min-w-0">
                    
                    {/* Header */}
                    <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 px-6 py-4 shrink-0">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <div className="flex items-center gap-2 mb-1">
                                    {vehicle.isExternal && <span className="bg-yellow-400 text-yellow-900 text-[10px] font-black px-1.5 py-0.5 rounded">EXTERN</span>}
                                    <h2 className="text-2xl font-black text-gray-900 dark:text-white font-mono tracking-tight">{vehicle.plateFull}</h2>
                                </div>
                                <p className="text-sm font-medium text-gray-500">{vehicle.name} • {vehicle.type} ({vehicle.power} PS)</p>
                            </div>
                        </div>
                        
                        {/* Technical Data Grid */}
                        <div className="grid grid-cols-4 gap-2">
                            <DataItem label="Kraftstoff" value={vehicle.fuelType} icon="local_gas_station" />
                            <DataItem label="Tankvolumen" value={`${vehicle.tankVolume} Liter`} icon="water_drop" />
                            <DataItem label="Verbrauch (Ø)" value={`${vehicle.avgConsumption} l/100km`} icon="speed" />
                            <DataItem label="Reifen" value={`${vehicle.tireType} (${vehicle.tireCondition})`} icon="tire_repair" warning={vehicle.tireCondition === 'Wechseln'} />
                            <DataItem label="Bremsen" value={vehicle.brakeStatus} icon="disc_full" warning={vehicle.brakeStatus === 'Verschlissen'} />
                            <DataItem label="Nächste Insp." value={vehicle.nextInspection} icon="build" warning={vehicle.nextInspection === 'Überfällig'} />
                            <DataItem label="Aktuell" value={`${vehicle.mileage} km`} icon="add_road" />
                            <DataItem label="Standort" value={vehicle.location || 'Unterwegs'} icon="place" />
                        </div>
                    </div>

                    {/* Tabs */}
                    <div className="flex border-b border-gray-200 dark:border-gray-700 shrink-0 bg-white dark:bg-gray-900">
                        <TabButton id="TAKEOVER" icon="key" label="Übernahme" />
                        <TabButton id="REFUEL" icon="build_circle" label="Wartung" />
                        <TabButton id="RETURN" icon="check_circle" label="Abgabe" />
                    </div>

                    {/* Scrollable Form Content */}
                    <div className="p-8 overflow-y-auto custom-scrollbar flex-1 bg-white dark:bg-gray-900">
                        
                        {activeTab === 'TAKEOVER' && (
                            <div className="space-y-6 animate-in slide-in-from-right-4 duration-200">
                                <div>
                                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Fahrer</label>
                                    <input autoFocus type="text" className="w-full text-xl font-bold border border-gray-300 dark:border-gray-600 rounded-xl p-4 dark:bg-gray-800 focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all" placeholder="Name eingeben..." value={driver} onChange={e => setDriver(e.target.value)} />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-xl border border-gray-100 dark:border-gray-700">
                                        <span className="block text-xs font-bold text-gray-400 uppercase mb-1">Aktueller Tankstand</span>
                                        <div className="text-2xl font-black text-gray-900 dark:text-white">{vehicle.fuelLevel}%</div>
                                    </div>
                                    <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-xl border border-gray-100 dark:border-gray-700">
                                        <span className="block text-xs font-bold text-gray-400 uppercase mb-1">Start-Kilometer</span>
                                        <div className="text-2xl font-black text-gray-900 dark:text-white">{vehicle.mileage}</div>
                                    </div>
                                </div>
                                
                                <div className="pt-4 border-t border-gray-100 dark:border-gray-800">
                                    <label className="flex items-center gap-2 cursor-pointer text-gray-600 hover:text-red-600 transition-colors w-fit">
                                        <input type="checkbox" className="rounded text-red-600 focus:ring-red-500 border-gray-300" checked={reportDefect} onChange={e => setReportDefect(e.target.checked)} />
                                        <span className="text-xs font-bold uppercase tracking-wide">Neuen Vorschaden melden?</span>
                                    </label>
                                    {reportDefect && (
                                        <div className="mt-3">
                                            <textarea className="w-full border p-2 rounded-lg text-sm" placeholder="Mangelbeschreibung..." value={defectDesc} onChange={e => setDefectDesc(e.target.value)} />
                                            <label className="flex items-center gap-2 mt-2"><input type="checkbox" checked={isNotUsable} onChange={e => setIsNotUsable(e.target.checked)} /> <span className="text-xs font-bold text-red-600">Nicht fahrbereit</span></label>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {activeTab === 'RETURN' && (
                            <div className="space-y-6 animate-in slide-in-from-right-4 duration-200">
                                <div className="grid grid-cols-2 gap-6">
                                    <div className="col-span-2">
                                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">KM-Stand Ende</label>
                                        <div className="relative">
                                            <input autoFocus type="number" className={`w-full text-3xl font-mono font-black border border-green-200 rounded-2xl p-5 text-green-700 focus:ring-4 focus:ring-green-500/20 focus:border-green-500 bg-green-50/50 dark:bg-green-900/10 ${NO_SPINNER_CLASS}`} value={mileage} onChange={e => setMileage(e.target.value)} />
                                            <div className="absolute right-5 top-1/2 -translate-y-1/2 text-right">
                                                <span className="block text-[10px] font-bold text-gray-400 uppercase">Gefahren</span>
                                                <span className="text-lg font-bold text-green-600">+{Math.max(0, parseInt(mileage || '0') - vehicle.mileage)} km</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Calculated Fuel Display */}
                                    <div className="col-span-2 bg-blue-50 dark:bg-blue-900/10 p-4 rounded-xl border border-blue-100 dark:border-blue-900/30 flex items-center justify-between">
                                        <div>
                                            <span className="block text-[10px] font-bold text-blue-400 uppercase tracking-widest">Berechneter Tankinhalt</span>
                                            <span className="text-xs text-blue-600">Basierend auf {vehicle.avgConsumption} l/100km</span>
                                        </div>
                                        <div className="text-right">
                                            <span className="text-3xl font-black text-blue-600">{calculatedFuel !== null ? calculatedFuel : vehicle.fuelLevel}%</span>
                                        </div>
                                    </div>
                                    
                                    <div className="col-span-2 pt-4 border-t border-gray-100 dark:border-gray-800">
                                        <label className="flex items-center gap-2 cursor-pointer text-gray-600 hover:text-red-600 transition-colors w-fit">
                                            <input type="checkbox" className="rounded text-red-600 focus:ring-red-500 border-gray-300" checked={reportDefect} onChange={e => setReportDefect(e.target.checked)} />
                                            <span className="text-xs font-bold uppercase tracking-wide">Mangel / Schaden melden</span>
                                        </label>
                                        {reportDefect && (
                                             <div className="mt-3">
                                                <textarea className="w-full border p-2 rounded-lg text-sm" placeholder="Mangelbeschreibung..." value={defectDesc} onChange={e => setDefectDesc(e.target.value)} />
                                                <label className="flex items-center gap-2 mt-2"><input type="checkbox" checked={isNotUsable} onChange={e => setIsNotUsable(e.target.checked)} /> <span className="text-xs font-bold text-red-600">Nicht fahrbereit</span></label>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'REFUEL' && (
                            <div className="space-y-6 animate-in slide-in-from-right-4 duration-200">
                                {/* Dominant Tank Section */}
                                <div className="bg-orange-50 dark:bg-orange-900/10 p-5 rounded-2xl border-2 border-orange-100 dark:border-orange-900/30">
                                    <h3 className="text-sm font-black text-orange-800 dark:text-orange-400 uppercase tracking-wide mb-4 flex items-center gap-2">
                                        <span className="material-symbols-outlined">local_gas_station</span> Tankvorgang
                                    </h3>
                                    
                                    <div className="grid grid-cols-2 gap-6">
                                        <div className="col-span-2 md:col-span-1">
                                            <label className="block text-[10px] font-bold text-orange-700/70 uppercase tracking-widest mb-1.5">Getankte Menge</label>
                                            <div className="relative">
                                                <input 
                                                    type="number" 
                                                    className={`w-full text-2xl font-bold border border-orange-200 rounded-xl p-3 text-orange-900 focus:ring-2 focus:ring-orange-500 disabled:opacity-50 disabled:bg-gray-100 ${NO_SPINNER_CLASS}`} 
                                                    placeholder="0" 
                                                    value={refuelAmount} 
                                                    onChange={e => { setRefuelAmount(e.target.value); }}
                                                />
                                                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-orange-400 font-bold">Liter</span>
                                            </div>
                                            <p className="text-[9px] text-orange-500 mt-1 pl-1">Für Abrechnung zwingend erforderlich.</p>
                                        </div>
                                        <div className="col-span-2 md:col-span-1 flex items-start">
                                             <label className="flex items-center gap-3 p-4 bg-white dark:bg-gray-800 border border-orange-200 dark:border-orange-800 rounded-xl cursor-pointer w-full h-[62px] hover:border-orange-400 transition-colors">
                                                <input 
                                                    type="checkbox" 
                                                    className="size-5 rounded text-orange-600 focus:ring-orange-500 border-gray-300"
                                                    checked={isFullTank}
                                                    onChange={e => { setIsFullTank(e.target.checked); }}
                                                />
                                                <div>
                                                    <span className="block text-sm font-bold text-gray-900 dark:text-white">Volltanken</span>
                                                    <span className="block text-[9px] text-gray-500">Setzt Tank auf 100%</span>
                                                </div>
                                             </label>
                                        </div>
                                    </div>
                                </div>

                                <div className="h-px bg-gray-100 dark:bg-gray-800"></div>

                                <div>
                                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-3">Wartung & Pflege</h3>
                                    <div className="grid grid-cols-2 gap-3">
                                        <label className="flex items-center gap-3 p-3 border border-gray-200 dark:border-gray-700 rounded-xl cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800">
                                            <input type="checkbox" className="rounded text-blue-600" checked={maintenancePerformed.inspection} onChange={e => setMaintenancePerformed({...maintenancePerformed, inspection: e.target.checked})} />
                                            <span className="text-sm font-medium">Jahresinspektion durchgeführt</span>
                                        </label>
                                        <label className="flex items-center gap-3 p-3 border border-gray-200 dark:border-gray-700 rounded-xl cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800">
                                            <input type="checkbox" className="rounded text-blue-600" checked={maintenancePerformed.brakes} onChange={e => setMaintenancePerformed({...maintenancePerformed, brakes: e.target.checked})} />
                                            <span className="text-sm font-medium">Bremsen erneuert</span>
                                        </label>
                                        <label className="flex items-center gap-3 p-3 border border-gray-200 dark:border-gray-700 rounded-xl cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800">
                                            <input type="checkbox" className="rounded text-blue-600" checked={maintenancePerformed.tires} onChange={e => setMaintenancePerformed({...maintenancePerformed, tires: e.target.checked})} />
                                            <span className="text-sm font-medium">Reifenwechsel / Kontrolle</span>
                                        </label>
                                        <label className="flex items-center gap-3 p-3 border border-gray-200 dark:border-gray-700 rounded-xl cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800">
                                            <input type="checkbox" className="rounded text-blue-600" checked={maintenancePerformed.oil} onChange={e => setMaintenancePerformed({...maintenancePerformed, oil: e.target.checked})} />
                                            <span className="text-sm font-medium">Ölstand korrigiert</span>
                                        </label>
                                    </div>
                                </div>
                                
                                <div>
                                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Aktueller KM-Stand (Korrektur)</label>
                                    <input type="number" className={`w-full border border-gray-300 dark:border-gray-600 rounded-xl p-3 dark:bg-gray-800 font-mono ${NO_SPINNER_CLASS}`} value={mileage} onChange={e => setMileage(e.target.value)} placeholder="Nur bei Abweichung..." />
                                </div>
                            </div>
                        )}

                    </div>

                    {/* Footer */}
                    <div className="p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 shrink-0">
                        <button 
                            onClick={handleSubmit}
                            disabled={activeTab === 'TAKEOVER' && !driver}
                            className={`w-full py-4 rounded-xl font-bold text-white shadow-lg text-lg transition-all transform active:scale-[0.98] flex items-center justify-center gap-3 ${
                                activeTab === 'TAKEOVER' 
                                    ? (reportDefect && isNotUsable ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-600 hover:bg-blue-700') 
                                    : activeTab === 'RETURN' 
                                        ? ((reportDefect && isNotUsable) ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700') 
                                        : 'bg-orange-500 hover:bg-orange-600'
                            } disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-gray-400`}
                        >
                            {activeTab === 'TAKEOVER' 
                                ? (reportDefect && isNotUsable ? 'Sperren & Abbrechen' : 'Schlüssel übernehmen') 
                                : activeTab === 'RETURN' 
                                    ? ((reportDefect && isNotUsable) ? 'Fahrzeug sperren' : 'Fahrzeug abstellen') 
                                    : 'Eintrag buchen'}
                            
                            <span className="material-symbols-outlined text-2xl">
                                {reportDefect && isNotUsable ? 'block' : 'arrow_forward'}
                            </span>
                        </button>
                    </div>
                </div>

                {/* RIGHT SIDE: History (Permanent) */}
                <div className="w-96 bg-gray-50 dark:bg-black/20 flex flex-col border-l border-gray-200 dark:border-gray-700 shrink-0">
                    <div className="p-4 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 flex justify-between items-center">
                        <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest flex items-center gap-2">
                            <span className="material-symbols-outlined text-sm">history</span> Verlauf ({vehicle.plateNumber})
                        </h3>
                        <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><span className="material-symbols-outlined">close</span></button>
                    </div>
                    <div className="flex-1 overflow-y-auto custom-scrollbar p-0">
                        <div className="relative border-l-2 border-gray-200 dark:border-gray-700 ml-6 my-6 space-y-8">
                            {vehicle.history.length === 0 && <p className="pl-6 text-sm text-gray-400 italic">Keine Einträge für dieses Fahrzeug.</p>}
                            {vehicle.history.map(log => (
                                <div key={log.id} className="relative pl-6 pr-4">
                                    <div className={`absolute -left-[5px] top-1 size-2.5 rounded-full border-2 border-white dark:border-gray-900 ${
                                        log.action === 'Übernahme' ? 'bg-blue-500' :
                                        log.action === 'Abgabe' ? 'bg-green-500' :
                                        log.action === 'Mangel' ? 'bg-red-500' : 
                                        log.action === 'Wartung' || log.action === 'Tanken' ? 'bg-orange-500' : 'bg-gray-400'
                                    }`}></div>
                                    <div className="flex justify-between items-start mb-1">
                                        <span className="text-[10px] font-bold text-gray-400 uppercase">{log.date}</span>
                                        {log.mileageSnapshot && <span className="text-[10px] font-mono text-gray-500">{log.mileageSnapshot} km</span>}
                                    </div>
                                    <div className="font-bold text-sm text-gray-900 dark:text-white mb-0.5">{log.action}</div>
                                    <div className="text-xs text-gray-600 dark:text-gray-400 font-medium mb-1">{log.driver}</div>
                                    {log.detail && <div className="text-xs text-gray-500 italic bg-white dark:bg-gray-800 p-2 rounded border border-gray-100 dark:border-gray-700">"{log.detail}"</div>}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};
