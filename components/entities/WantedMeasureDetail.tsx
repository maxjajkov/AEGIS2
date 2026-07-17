
import React, { useState, useEffect } from 'react';
import { WantedMeasure, DetailViewMode, Case } from '../../types';
import { ActionToolbar } from '../shared/ActionToolbar';
import { DocumentView } from '../documents/DocumentView';

interface WantedMeasureDetailProps {
    measure: WantedMeasure;
    caseData: Case;
    onUpdate: (measure: WantedMeasure) => void;
    onDelete?: () => void;
    onOpenPortal?: (measure: WantedMeasure) => void;
}

type TabMode = 'CREATION' | 'DELETION';

export const WantedMeasureDetail: React.FC<WantedMeasureDetailProps> = ({ measure, caseData, onUpdate, onDelete, onOpenPortal }) => {
    const [viewMode, setViewMode] = useState<DetailViewMode>('mask');
    const [activeTab, setActiveTab] = useState<TabMode>('CREATION');
    const [isDragOver, setIsDragOver] = useState(false);
    const [isActivating, setIsActivating] = useState(false);

    // Kern-Logik für Sperr-Status
    const isLocked = measure.status !== 'Inaktiv';
    const isDone = measure.status === 'Erledigt';

    // Sicherstellen, dass der Tab gewechselt werden kann, wenn aktiv
    const showDeletionTab = measure.status === 'Aktiv' || measure.status === 'Erledigt';

    const handleChange = (field: keyof WantedMeasure, value: any) => {
        if (isLocked) return;
        onUpdate({ ...measure, [field]: value });
    };

    const handleActivateInpol = () => {
        if (measure.status !== 'Inaktiv') return;
        
        // Validierung vor Aktivierung
        if (!measure.lastName || !measure.firstName) {
            alert("Bitte vervollständigen Sie die Personalien (z.B. per Drag & Drop aus der Sidebar).");
            return;
        }

        setIsActivating(true);
        
        // Simulation der Übertragung an INPOL/Zentralregister
        setTimeout(() => {
            const updatedMeasure: WantedMeasure = { 
                ...measure, 
                status: 'Aktiv',
                inpolId: `INP-NRW-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`,
                activatedAt: new Date().toLocaleString('de-DE', { 
                    day: '2-digit', month: '2-digit', year: 'numeric', 
                    hour: '2-digit', minute: '2-digit' 
                })
            };
            
            onUpdate(updatedMeasure);
            setIsActivating(false);
            
            // Optional: Wechsel direkt zum Lösch-Tab oder zeige Erfolg
            setActiveTab('CREATION');
        }, 1200);
    };

    const handleFinalizeDeletion = () => {
        if (!measure.deletionReason) {
            alert("Bitte wählen Sie einen Löschungsgrund aus.");
            return;
        }

        const updatedMeasure: WantedMeasure = {
            ...measure,
            status: 'Erledigt',
            deletedAt: new Date().toLocaleString('de-DE')
        };
        onUpdate(updatedMeasure);
    };

    // Drag & Drop Handling
    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        if (!isLocked) setIsDragOver(true);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(false);
        if (isLocked) return;

        try {
            const dataStr = e.dataTransfer.getData('application/polizei-app');
            if (!dataStr) return;
            const data = JSON.parse(dataStr);
            
            if (data && data.type === 'person') {
                const person = caseData.people?.find(p => p.id === data.id);
                if (person) {
                    onUpdate({
                        ...measure,
                        personId: person.id,
                        firstName: person.firstName || measure.firstName,
                        lastName: person.lastName || measure.lastName,
                        birthName: person.birthName || measure.birthName,
                        dob: person.birthDate || measure.dob,
                        pob: person.birthPlace || measure.pob,
                        nationality: person.nationality || measure.nationality,
                    });
                }
            }
        } catch (err) {
            console.error("Fehler beim Verarbeiten der Drag-Daten", err);
        }
    };

    const renderCreationTab = () => (
        <div className="space-y-6 relative">
            {/* Visuelle Sperr-Ebene wenn Aktiv */}
            {isLocked && (
                <div className="absolute inset-0 z-10 bg-background-light/40 dark:bg-background-dark/40 backdrop-grayscale-[0.5] pointer-events-none rounded-xl"></div>
            )}

            {/* Status Info Banner */}
            {isLocked && (
                <div className="bg-red-600 text-white p-4 rounded-xl shadow-lg flex items-center justify-between animate-in slide-in-from-top-4 duration-300">
                    <div className="flex items-center gap-4">
                        <div className="size-10 bg-white/20 rounded-lg flex items-center justify-center">
                            <span className="material-symbols-outlined text-white animate-pulse">emergency_home</span>
                        </div>
                        <div>
                            <p className="text-[10px] font-black uppercase tracking-widest opacity-80">Ausschreibung ist System-Aktiv</p>
                            <h4 className="text-sm font-bold">INPOL-Referenz: {measure.inpolId}</h4>
                        </div>
                    </div>
                    <div className="text-right">
                        <p className="text-[10px] font-bold uppercase opacity-80">Aktiviert am</p>
                        <p className="text-xs font-mono">{measure.activatedAt}</p>
                    </div>
                </div>
            )}

            {/* Personalien Sektion */}
            <div 
                className={`bg-white dark:bg-gray-900 border transition-all p-6 rounded-xl shadow-sm ${isDragOver ? 'border-primary ring-4 ring-primary/10 bg-primary/5' : 'border-[#e7ebf3] dark:border-gray-800'}`}
                onDragOver={handleDragOver}
                onDragLeave={() => setIsDragOver(false)}
                onDrop={handleDrop}
            >
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                        <span className="material-symbols-outlined text-sm">person</span>
                        Personalien
                    </h3>
                    {!isLocked && (
                        <span className="text-[10px] font-bold text-primary animate-pulse flex items-center gap-1">
                            <span className="material-symbols-outlined text-xs">info</span>
                            Person zur Übernahme hier ablegen
                        </span>
                    )}
                </div>

                <div className="grid grid-cols-2 gap-6">
                    <div className="col-span-1">
                        <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1.5">Nachname</label>
                        <input 
                            disabled={isLocked}
                            className="w-full text-sm font-bold border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 rounded-lg p-2.5 disabled:text-gray-500"
                            value={measure.lastName}
                            onChange={e => handleChange('lastName', e.target.value)}
                        />
                    </div>
                    <div className="col-span-1">
                        <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1.5">Vorname</label>
                        <input 
                            disabled={isLocked}
                            className="w-full text-sm font-bold border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 rounded-lg p-2.5 disabled:text-gray-500"
                            value={measure.firstName}
                            onChange={e => handleChange('firstName', e.target.value)}
                        />
                    </div>
                    <div className="col-span-1">
                        <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1.5">Geburtsdatum</label>
                        <input 
                            type="date"
                            disabled={isLocked}
                            className="w-full text-sm border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 rounded-lg p-2.5"
                            value={measure.dob}
                            onChange={e => handleChange('dob', e.target.value)}
                        />
                    </div>
                    <div className="col-span-1">
                        <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1.5">Nationalität</label>
                        <input 
                            disabled={isLocked}
                            className="w-full text-sm border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 rounded-lg p-2.5"
                            value={measure.nationality}
                            onChange={e => handleChange('nationality', e.target.value)}
                        />
                    </div>
                </div>
            </div>

            {/* Fahndungsdaten Sektion */}
            <div className="bg-white dark:bg-gray-900 border border-[#e7ebf3] dark:border-gray-800 rounded-xl p-6 shadow-sm">
                <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                    <span className="material-symbols-outlined text-sm">gavel</span>
                    Rechtsgrundlage & Grund
                </h3>
                <div className="grid grid-cols-2 gap-6">
                    <div className="col-span-2">
                        <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1.5">Ausschreibung zur...</label>
                        <select 
                            disabled={isLocked}
                            className="w-full text-sm font-bold border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 rounded-lg p-2.5"
                            value={measure.reason}
                            onChange={e => handleChange('reason', e.target.value)}
                        >
                            <option>Haftbefehl (U-Haft)</option>
                            <option>Haftbefehl (Vollstreckung)</option>
                            <option>Aufenthaltsermittlung</option>
                            <option>Ingewahrsamnahme</option>
                            <option>Zurückweisung</option>
                        </select>
                    </div>
                    <div className="col-span-1">
                        <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1.5">Ausschreibende Behörde</label>
                        <input 
                            disabled={isLocked}
                            className="w-full text-sm border-gray-200 dark:border-gray-700 rounded-lg p-2.5"
                            value={measure.authority}
                            onChange={e => handleChange('authority', e.target.value)}
                        />
                    </div>
                    <div className="col-span-1">
                        <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1.5">Aktenzeichen (Behörde)</label>
                        <input 
                            disabled={isLocked}
                            className="w-full text-sm font-mono border-gray-200 dark:border-gray-700 rounded-lg p-2.5"
                            value={measure.az}
                            onChange={e => handleChange('az', e.target.value)}
                        />
                    </div>
                </div>
            </div>
        </div>
    );

    const renderDeletionTab = () => (
        <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-8 shadow-sm relative overflow-hidden">
                {isDone && (
                    <div className="absolute inset-0 bg-green-500/10 backdrop-blur-[2px] z-10 flex flex-col items-center justify-center text-center p-6">
                        <div className="size-20 bg-white dark:bg-gray-800 rounded-full shadow-xl flex items-center justify-center text-green-600 mb-4 animate-in zoom-in duration-300">
                            <span className="material-symbols-outlined text-5xl">task_alt</span>
                        </div>
                        <h3 className="text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tight">Fahndung Gelöscht</h3>
                        <p className="text-gray-500 font-medium mt-1">Der Datensatz wurde im INPOL-System als erledigt markiert.</p>
                        <div className="mt-4 text-xs font-mono text-gray-400">Zeitpunkt: {measure.deletedAt}</div>
                    </div>
                )}

                <div className="max-w-xl mx-auto space-y-6">
                    <div className="text-center">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white">Fahndungserledigung melden</h3>
                        <p className="text-sm text-gray-500 mt-1">Wählen Sie den Grund für die Löschung aus dem System aus.</p>
                    </div>

                    <div className="space-y-4 pt-4 border-t border-gray-100 dark:border-gray-800">
                        <div>
                            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2 text-center">Grund der Löschung</label>
                            <select 
                                className="w-full text-sm font-bold border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-gray-50 dark:bg-gray-800 focus:ring-2 focus:ring-primary/20"
                                value={measure.deletionReason || ''}
                                onChange={e => onUpdate({...measure, deletionReason: e.target.value})}
                            >
                                <option value="">-- Bitte wählen --</option>
                                <option>Festnahme / Ergreifung</option>
                                <option>Aufenthaltsort ermittelt</option>
                                <option>Haftbefehl aufgehoben</option>
                                <option>Zweck erreicht</option>
                                <option>Fristablauf</option>
                            </select>
                        </div>

                        <div className="bg-yellow-50 dark:bg-yellow-900/10 border border-yellow-200 dark:border-yellow-900/30 p-4 rounded-xl flex gap-3 items-start">
                            <span className="material-symbols-outlined text-yellow-600">info</span>
                            <p className="text-xs text-yellow-800 dark:text-yellow-400 leading-relaxed">
                                <strong>Hinweis:</strong> Die Löschung erfolgt unmittelbar im zentralen Fahndungssystem. Dieser Schritt kann nicht rückgängig gemacht werden.
                            </p>
                        </div>

                        <button 
                            onClick={handleFinalizeDeletion}
                            disabled={!measure.deletionReason}
                            className="w-full py-4 bg-gray-900 dark:bg-primary text-white rounded-xl font-black text-sm uppercase tracking-widest shadow-xl hover:opacity-90 transition-all active:scale-[0.98] disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                            Fahndung jetzt löschen
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );

    return (
        <section className="flex-1 flex flex-col bg-background-light dark:bg-background-dark overflow-hidden relative">
            <div className="sticky top-0 z-20 bg-background-light/95 dark:bg-background-dark/95 backdrop-blur-sm border-b border-[#e7ebf3] dark:border-gray-800 shadow-sm shrink-0">
                <div className="px-8 pt-6 pb-0">
                    <div className="flex justify-between items-start mb-6">
                        <div>
                            <div className="flex items-center gap-3">
                                <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">Fahndungs-Ausschreibung</h1>
                                <span className={`px-2 py-0.5 text-[10px] font-bold rounded uppercase tracking-wider ${
                                    measure.status === 'Aktiv' ? 'bg-red-100 text-red-700' : 
                                    measure.status === 'Erledigt' ? 'bg-green-100 text-green-700' :
                                    'bg-gray-200 text-gray-600'
                                }`}>
                                    {measure.status}
                                </span>
                            </div>
                            <div className="flex gap-4 mt-2 text-xs text-gray-500 font-mono">
                                <span>Ref: {measure.id.slice(-6).toUpperCase()}</span>
                                {measure.inpolId && (
                                    <>
                                        <span className="text-gray-300">|</span>
                                        <span className="text-red-600 font-bold uppercase">System: {measure.inpolId}</span>
                                    </>
                                )}
                            </div>
                        </div>
                        <div className="flex gap-2">
                            {measure.status === 'Inaktiv' && (
                                <button 
                                    onClick={handleActivateInpol}
                                    disabled={isActivating}
                                    className="px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-black uppercase rounded-xl flex items-center gap-2 shadow-lg shadow-red-600/20 transition-all active:scale-95 disabled:opacity-50"
                                >
                                    <span className={`material-symbols-outlined text-lg ${isActivating ? 'animate-spin' : ''}`}>
                                        {isActivating ? 'sync' : 'publish'}
                                    </span>
                                    {isActivating ? 'ÜBERTRAGE...' : 'IN INPOL AKTIVIEREN'}
                                </button>
                            )}
                            <button className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 text-xs font-bold rounded-xl hover:bg-gray-50 flex items-center gap-2 shadow-sm transition-colors">
                                <span className="material-symbols-outlined text-sm">save</span>
                                SPEICHERN
                            </button>
                        </div>
                    </div>

                    {/* Sub-Navigation Tabs */}
                    <div className="flex gap-8 border-b border-transparent">
                         <button 
                            onClick={() => setActiveTab('CREATION')}
                            className={`pb-3 text-xs font-bold uppercase tracking-widest border-b-2 transition-colors ${activeTab === 'CREATION' ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                        >
                            Ausschreibung
                        </button>
                        {showDeletionTab && (
                            <button 
                                onClick={() => setActiveTab('DELETION')}
                                className={`pb-3 text-xs font-bold uppercase tracking-widest border-b-2 transition-colors animate-in fade-in slide-in-from-left-2 ${activeTab === 'DELETION' ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                            >
                                Fahndungslöschung
                            </button>
                        )}
                    </div>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto px-8 py-8 custom-scrollbar">
                {activeTab === 'CREATION' ? renderCreationTab() : renderDeletionTab()}
            </div>
        </section>
    );
};
