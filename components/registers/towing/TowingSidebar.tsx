
import React, { useState, useEffect } from 'react';
import { TowingEntry } from './TowingRegisterEntries';
import { CaseDetailExporter } from '../../shared/CaseDetailExporter';

interface TowingSidebarProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (entry: TowingEntry) => void;
    onDelete?: (id: string) => void;
    initialEntry?: TowingEntry | null;
    nextId?: string;
}

const TOWING_COMPANIES = [
    'Abschleppdienst Müller',
    'ADAC Partner Schmidt',
    'Auto-Service Wagner',
    '24h Bergung NRW',
    'Zentralverwahrung Stadt',
    'Eigener Transport'
];

export const TowingSidebar: React.FC<TowingSidebarProps> = ({ isOpen, onClose, onSave, onDelete, initialEntry, nextId }) => {
    const [isExporterOpen, setIsExporterOpen] = useState(false);
    const [formData, setFormData] = useState<Partial<TowingEntry>>({});
    const [isEditable, setIsEditable] = useState(true);

    useEffect(() => {
        if (isOpen) {
            if (initialEntry) {
                setFormData(initialEntry);
                // 1-hour rule check
                const diffMs = Date.now() - initialEntry.timestamp;
                const isTooOld = diffMs > (60 * 60 * 1000);
                setIsEditable(!isTooOld);
            } else {
                setFormData({
                    id: nextId || 'ABS-2024-000',
                    date: new Date().toLocaleDateString('de-DE'),
                    time: new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }),
                    isSovereign: true,
                    status: 'Verwahrt',
                    officerStation: 'PHK Müller',
                    timestamp: Date.now()
                });
                setIsEditable(true);
            }
        }
    }, [isOpen, initialEntry, nextId]);

    const handleExport = (data: any) => {
        if (!isEditable) return;
        setFormData(prev => ({
            ...prev,
            caseNumber: data.caseNumber,
            plate: data.item?.name || prev.plate,
            vehicleModel: data.item?.type || prev.vehicleModel,
            subjectName: data.person ? `${data.person.lastName}, ${data.person.firstName}` : prev.subjectName,
            subjectRole: data.person?.role || prev.subjectRole,
            location: data.location ? `${data.location.street} ${data.location.houseNumber}, ${data.location.city}`.trim() : prev.location,
            date: data.event?.date || prev.date,
            time: data.event?.time || prev.time,
            reason: data.event?.description || data.event?.title || prev.reason
        }));
    };

    const handleSave = () => {
        if (!isEditable) return;
        onSave(formData as TowingEntry);
    };

    const handleDelete = () => {
        if (initialEntry && onDelete && confirm('Eintrag wirklich unwiderruflich löschen?')) {
            onDelete(initialEntry.id);
        }
    };

    if (!isOpen) return null;

    return (
        <>
            <div className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-sm animate-in fade-in duration-300" onClick={onClose}></div>
            <aside className="fixed right-0 top-0 bottom-0 w-[500px] bg-white dark:bg-gray-900 shadow-2xl z-[70] flex flex-col animate-in slide-in-from-right-4 duration-300 border-l border-gray-200 dark:border-gray-800">
                <div className="px-6 py-5 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center bg-gray-50 dark:bg-gray-800/50">
                    <div className="flex flex-col">
                        <div className="flex items-center gap-3">
                            <h2 className="text-lg font-black text-gray-900 dark:text-white uppercase tracking-tight">
                                {initialEntry ? `Eintrag ${formData.id}` : 'Neuer Vorgang'}
                            </h2>
                            {!isEditable && (
                                <span className="flex items-center gap-1 bg-gray-200 text-gray-600 px-2 py-0.5 rounded text-[10px] font-bold uppercase">
                                    <span className="material-symbols-outlined text-sm">lock</span> Geschützt
                                </span>
                            )}
                        </div>
                        {initialEntry && (
                            <div className="text-[10px] text-gray-400 font-bold uppercase mt-1">
                                Erstellt: {new Date(initialEntry.timestamp).toLocaleString('de-DE')}
                            </div>
                        )}
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors"><span className="material-symbols-outlined text-gray-400">close</span></button>
                </div>

                <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-8">
                    {/* SECTION: AKTENZEICHEN */}
                    <div className="bg-primary/5 p-4 rounded-xl border border-primary/10">
                        <div className="flex justify-between items-center mb-2">
                            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest">Vorgangs-Verknüpfung</label>
                            {isEditable && (
                                <button 
                                    onClick={() => setIsExporterOpen(true)}
                                    className="text-[10px] font-bold text-primary hover:underline flex items-center gap-1"
                                >
                                    <span className="material-symbols-outlined text-xs">file_open</span> AUS AKTE LADEN
                                </button>
                            )}
                        </div>
                        <div className="flex gap-2">
                            <input 
                                readOnly={!isEditable}
                                className={`flex-1 bg-white dark:bg-gray-800 border border-primary/20 rounded-lg px-3 py-2 text-sm font-mono font-bold text-primary focus:ring-2 focus:ring-primary/20 outline-none ${!isEditable ? 'opacity-70' : ''}`}
                                placeholder="2024-NRW-..."
                                value={formData.caseNumber || ''}
                                onChange={e => setFormData({...formData, caseNumber: e.target.value})}
                            />
                        </div>
                    </div>

                    {/* SECTION: BETEILIGTE */}
                    <div className="space-y-4">
                        <h3 className="text-xs font-black text-gray-900 dark:text-white uppercase tracking-widest border-b border-gray-100 dark:border-gray-800 pb-2 flex items-center gap-2">
                            <span className="material-symbols-outlined text-sm text-blue-500">directions_car</span>
                            Fahrzeug & Person
                        </h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="col-span-1">
                                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Kennzeichen</label>
                                <input 
                                    readOnly={!isEditable}
                                    placeholder="D-XY 123" 
                                    className={`w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all ${!isEditable ? 'opacity-70 bg-gray-50' : ''}`}
                                    value={formData.plate || ''} 
                                    onChange={e => setFormData({...formData, plate: e.target.value})} 
                                />
                            </div>
                            <div className="col-span-1">
                                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Modell / Typ</label>
                                <input 
                                    readOnly={!isEditable}
                                    placeholder="VW Golf, grau" 
                                    className={`w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all ${!isEditable ? 'opacity-70 bg-gray-50' : ''}`}
                                    value={formData.vehicleModel || ''} 
                                    onChange={e => setFormData({...formData, vehicleModel: e.target.value})} 
                                />
                            </div>
                            <div className="col-span-2">
                                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Person (Halter/Fahrer)</label>
                                <input 
                                    readOnly={!isEditable}
                                    placeholder="Name, Vorname" 
                                    className={`w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all ${!isEditable ? 'opacity-70 bg-gray-50' : ''}`}
                                    value={formData.subjectName || ''} 
                                    onChange={e => setFormData({...formData, subjectName: e.target.value})} 
                                />
                            </div>
                            <div className="col-span-2">
                                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Rolle der Person</label>
                                <input 
                                    readOnly={!isEditable}
                                    placeholder="Halter, Fahrer, etc." 
                                    className={`w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all ${!isEditable ? 'opacity-70 bg-gray-50' : ''}`}
                                    value={formData.subjectRole || ''} 
                                    onChange={e => setFormData({...formData, subjectRole: e.target.value})} 
                                />
                            </div>
                        </div>
                    </div>

                    {/* SECTION: PERSONAL */}
                    <div className="space-y-4">
                        <h3 className="text-xs font-black text-gray-900 dark:text-white uppercase tracking-widest border-b border-gray-100 dark:border-gray-800 pb-2 flex items-center gap-2">
                            <span className="material-symbols-outlined text-sm text-green-500">local_police</span>
                            Sachbearbeitung
                        </h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Beamter vor Ort</label>
                                <input 
                                    readOnly={!isEditable}
                                    placeholder="Name" 
                                    className={`w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all ${!isEditable ? 'opacity-70 bg-gray-50' : ''}`}
                                    value={formData.officerSite || ''} 
                                    onChange={e => setFormData({...formData, officerSite: e.target.value})} 
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Beamter auf Wache</label>
                                <input 
                                    readOnly={!isEditable}
                                    placeholder="Name" 
                                    className={`w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all ${!isEditable ? 'opacity-70 bg-gray-50' : ''}`}
                                    value={formData.officerStation || ''} 
                                    onChange={e => setFormData({...formData, officerStation: e.target.value})} 
                                />
                            </div>
                        </div>
                    </div>

                    {/* SECTION: MASSNAHME */}
                    <div className="space-y-4">
                        <h3 className="text-xs font-black text-gray-900 dark:text-white uppercase tracking-widest border-b border-gray-100 dark:border-gray-800 pb-2 flex items-center gap-2">
                            <span className="material-symbols-outlined text-sm text-orange-500">no_crash</span>
                            Details der Maßnahme
                        </h3>
                        <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700">
                            <div>
                                <span className="text-sm font-bold text-gray-700 dark:text-gray-300">Hoheitliche Maßnahme?</span>
                                <p className="text-[10px] text-gray-500">§ 43 PolG / § 94 StPO</p>
                            </div>
                            <button 
                                disabled={!isEditable}
                                onClick={() => setFormData({...formData, isSovereign: !formData.isSovereign})}
                                className={`w-12 h-6 rounded-full transition-colors relative ${formData.isSovereign ? 'bg-primary' : 'bg-gray-300'} ${!isEditable ? 'opacity-50 cursor-not-allowed' : ''}`}
                            >
                                <div className={`absolute top-1 size-4 bg-white rounded-full transition-transform ${formData.isSovereign ? 'left-7' : 'left-1'}`}></div>
                            </button>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Datum</label>
                                <input 
                                    readOnly={!isEditable}
                                    placeholder="dd.mm.yyyy"
                                    className={`w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all ${!isEditable ? 'opacity-70 bg-gray-50' : ''}`}
                                    value={formData.date || ''} 
                                    onChange={e => setFormData({...formData, date: e.target.value})} 
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Zeit</label>
                                <input 
                                    readOnly={!isEditable}
                                    placeholder="hh:mm"
                                    className={`w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all ${!isEditable ? 'opacity-70 bg-gray-50' : ''}`}
                                    value={formData.time || ''} 
                                    onChange={e => setFormData({...formData, time: e.target.value})} 
                                />
                            </div>
                            <div className="col-span-2">
                                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Ort</label>
                                <input 
                                    readOnly={!isEditable}
                                    placeholder="Straße, Hausnummer" 
                                    className={`w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all ${!isEditable ? 'opacity-70 bg-gray-50' : ''}`}
                                    value={formData.location || ''} 
                                    onChange={e => setFormData({...formData, location: e.target.value})} 
                                />
                            </div>
                            <div className="col-span-2">
                                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Abschleppunternehmen (Vorschlag oder Text)</label>
                                <input 
                                    readOnly={!isEditable}
                                    list="towing-companies"
                                    placeholder="Name der Firma" 
                                    value={formData.company || ''} 
                                    onChange={e => setFormData({...formData, company: e.target.value})}
                                    className={`w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all ${!isEditable ? 'opacity-70 bg-gray-50' : ''}`}
                                />
                                <datalist id="towing-companies">
                                    {TOWING_COMPANIES.map(company => (
                                        <option key={company} value={company} />
                                    ))}
                                </datalist>
                            </div>
                            <div className="col-span-2">
                                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Anlass / Grund</label>
                                <textarea 
                                    readOnly={!isEditable}
                                    className={`w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-primary/20 outline-none ${!isEditable ? 'opacity-70 bg-gray-50 cursor-not-allowed' : ''}`}
                                    rows={3}
                                    placeholder="Präzise Beschreibung..."
                                    value={formData.reason || ''}
                                    onChange={e => setFormData({...formData, reason: e.target.value})}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="p-6 border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 flex flex-col gap-3">
                    {isEditable ? (
                        <>
                            <button 
                                onClick={handleSave}
                                className="w-full py-3 bg-primary text-white font-black rounded-xl shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all flex items-center justify-center gap-2"
                            >
                                <span className="material-symbols-outlined">save</span>
                                {initialEntry ? 'ÄNDERUNGEN SPEICHERN' : 'EINTRAG SPEICHERN'}
                            </button>
                            {initialEntry && (
                                <button 
                                    onClick={handleDelete}
                                    className="w-full py-2 bg-red-50 text-red-600 text-xs font-bold rounded-lg hover:bg-red-100 transition-colors flex items-center justify-center gap-2"
                                >
                                    <span className="material-symbols-outlined text-sm">delete</span>
                                    EINTRAG LÖSCHEN
                                </button>
                            )}
                        </>
                    ) : (
                        <button 
                            onClick={onClose}
                            className="w-full py-3 bg-gray-100 text-gray-500 font-black rounded-xl border border-gray-200 hover:bg-gray-200 transition-all flex items-center justify-center gap-2"
                        >
                            <span className="material-symbols-outlined">close</span>
                            FENSTER SCHLIESSEN
                        </button>
                    )}
                </div>
            </aside>

            <CaseDetailExporter 
                isOpen={isExporterOpen}
                onClose={() => setIsExporterOpen(false)}
                onExport={handleExport}
            />
        </>
    );
};
