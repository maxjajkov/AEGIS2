
import React, { useState, useEffect } from 'react';
import { Dispatch, Case } from '../../types';
import { DocumentView } from '../documents/DocumentView';
import { PackageLabelModal } from './PackageLabelModal';

interface DispatchDetailProps {
    dispatch: Dispatch;
    caseData: Case;
    onUpdate: (d: Dispatch) => void;
    onDelete?: () => void;
}

interface RecipientData {
    name: string;
    street: string;
    zip: string;
    city: string;
    digitalId?: string; // Optional
}

// Mock Database with Structured Data
const RECIPIENT_DATABASE: Record<string, RecipientData> = {
    'Staatsanwaltschaft Düsseldorf': { 
        name: 'Staatsanwaltschaft Düsseldorf', 
        street: 'Fritz-Roeber-Straße 2', 
        zip: '40213', 
        city: 'Düsseldorf', 
        digitalId: 'DE.JUSTIZ.NW.1001'
    },
    'Amtsgericht Düsseldorf': { 
        name: 'Amtsgericht Düsseldorf', 
        street: 'Werdener Straße 1', 
        zip: '40227', 
        city: 'Düsseldorf',
        digitalId: 'DE.JUSTIZ.NW.2005'
    },
    'Polizeipräsidium Köln': {
        name: 'Polizeipräsidium Köln',
        street: 'Walter-Pauli-Ring 2-6',
        zip: '51103',
        city: 'Köln',
        digitalId: 'DE.POL.NW.PP.K'
    },
    'Landeskriminalamt NRW': {
        name: 'Landeskriminalamt NRW',
        street: 'Völklinger Straße 49',
        zip: '40221',
        city: 'Düsseldorf',
        digitalId: 'DE.POL.NW.LKA'
    },
    'Kreispolizeibehörde Mettmann': {
        name: 'Kreispolizeibehörde Mettmann',
        street: 'Adalbert-Bach-Platz 1',
        zip: '40822',
        city: 'Mettmann',
        digitalId: 'DE.POL.NW.KPB.ME'
    },
    'Stadtverwaltung Düsseldorf': {
        name: 'Stadtverwaltung Düsseldorf',
        street: 'Worringer Straße 111',
        zip: '40210',
        city: 'Düsseldorf',
        digitalId: 'DE.KOM.DUS.ORD'
    }
};

const INSTRUCTIONS_OPTIONS = [
    'zur Kenntnis',
    'Zuständigkeitshalber',
    'zur eigenen Veranlassung',
    'zur weiteren Entscheidung',
    'm.d.B. um Rücksprache',
    'Urschriftlich zurück',
    'Eilt / Sofort'
];

export const DispatchDetail: React.FC<DispatchDetailProps> = ({ dispatch, caseData, onUpdate, onDelete }) => {
    const [isSigning, setIsSigning] = useState(false);
    const [isOverGlobal, setIsOverGlobal] = useState(false);
    const [showLabelModal, setShowLabelModal] = useState(false);
    
    // Initialize default delivery method if not set
    useEffect(() => {
        if (!dispatch.deliveryMethod) {
            onUpdate({ ...dispatch, deliveryMethod: 'physical' });
        }
    }, [dispatch.deliveryMethod]);

    const isLocked = dispatch.status === 'Signiert' || dispatch.status === 'Versendet';
    const deliveryMethod = dispatch.deliveryMethod || 'physical';

    const updateField = (field: keyof Dispatch, value: any) => {
        if (isLocked) return;
        onUpdate({ ...dispatch, [field]: value });
    };

    const updateDeliveryMethod = (method: 'physical' | 'digital') => {
        if (isLocked) return;
        onUpdate({ ...dispatch, deliveryMethod: method });
    };

    // Auto-Fill Logic when Recipient Name changes
    const handleRecipientChange = (name: string) => {
        if (isLocked) return;
        
        const entry = RECIPIENT_DATABASE[name];
        let updates: Partial<Dispatch> = { recipient: name };

        if (entry) {
            updates.street = entry.street;
            updates.zip = entry.zip;
            updates.city = entry.city;
            if (entry.digitalId) updates.electronicId = entry.digitalId;
            
            // Auto-switch to digital if available and preferred (could logic this further)
            // keeping user selection for now unless user explicitly switches
        }

        onUpdate({ ...dispatch, ...updates });
    };

    const toggleInstruction = (option: string) => {
        if (isLocked) return;
        const current = dispatch.instructions || [];
        const updated = current.includes(option)
            ? current.filter(i => i !== option)
            : [...current, option];
        updateField('instructions', updated);
    };

    const handleSign = () => {
        setIsSigning(true);
        setTimeout(() => {
            const hash = Array.from({length: 64}, () => Math.floor(Math.random() * 16).toString(16)).join('');
            const hasPhysical = (dispatch.physicalItemIds?.length || 0) > 0;
            
            onUpdate({
                ...dispatch,
                status: 'Signiert',
                signedAt: new Date().toISOString(),
                signedBy: caseData.agent,
                hash: hash
            });
            
            setIsSigning(false);
            if (hasPhysical) {
                setShowLabelModal(true);
            }
        }, 1200);
    };

    // --- Drag & Drop Handlers ---
    const handleDragOverGlobal = (e: React.DragEvent) => {
        e.preventDefault();
        if (isLocked) return;
        setIsOverGlobal(true);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsOverGlobal(false);
        if (isLocked) return;

        try {
            const dataStr = e.dataTransfer.getData('application/polizei-app');
            if (!dataStr) return;
            const data = JSON.parse(dataStr);

            if (data.type === 'caseFile') {
                updateField('caseFileId', data.id);
            } else if (data.type === 'item' || data.type === 'evidence') {
                const current = dispatch.physicalItemIds || [];
                if (!current.includes(data.id)) {
                    updateField('physicalItemIds', [...current, data.id]);
                }
            }
        } catch (err) {
            console.error("Invalid drag data in Dispatch", err);
        }
    };

    const removePhysicalItem = (id: string) => {
        if (isLocked) return;
        const updated = (dispatch.physicalItemIds || []).filter(item => item !== id);
        updateField('physicalItemIds', updated);
    };

    const physicalItems = [
        ...(caseData.items || []).filter(i => dispatch.physicalItemIds?.includes(i.id)),
        ...(caseData.evidence || []).filter(e => dispatch.physicalItemIds?.includes(e.id))
    ];

    const currentCaseFile = caseData.caseFiles?.find(f => f.id === dispatch.caseFileId);

    // Determine layout help text based on type
    const isPrivate = dispatch.type === 'Abgabe an Privat';

    return (
        <section 
            className={`flex-1 flex flex-col bg-background-light dark:bg-background-dark overflow-hidden relative transition-all duration-500`}
            onDragOver={handleDragOverGlobal}
            onDragLeave={() => setIsOverGlobal(false)}
            onDrop={handleDrop}
        >
            <div className="sticky top-0 z-20 bg-background-light/95 dark:bg-background-dark/95 backdrop-blur-sm border-b border-[#e7ebf3] dark:border-gray-800 shadow-sm shrink-0">
                <div className="px-8 pt-6 pb-2">
                    <div className="flex justify-between items-start">
                        <div>
                            <div className="flex items-center gap-3">
                                <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">Ausgangsbearbeitung</h1>
                                <span className={`px-2 py-0.5 text-[10px] font-bold rounded uppercase tracking-wider ${
                                    dispatch.status === 'Signiert' ? 'bg-blue-100 text-blue-700 border border-blue-200' :
                                    dispatch.status === 'Versendet' ? 'bg-green-100 text-green-700 border border-green-200' :
                                    'bg-gray-100 text-gray-600 border border-gray-200'
                                }`}>
                                    {dispatch.status}
                                </span>
                            </div>
                            <p className="text-gray-500 text-sm mt-1">Vorgang: <span className="font-mono text-gray-900 dark:text-gray-300">{caseData.number}</span></p>
                        </div>
                        <div className="flex gap-2">
                            {isLocked && physicalItems.length > 0 && (
                                <button 
                                    onClick={() => setShowLabelModal(true)}
                                    className="flex items-center gap-1.5 bg-orange-50 text-orange-600 px-4 py-2 rounded-lg text-xs font-black uppercase hover:bg-orange-100 transition-colors border border-orange-200 shadow-sm"
                                >
                                    <span className="material-symbols-outlined text-lg">local_shipping</span> Paketlabel drucken
                                </button>
                            )}
                            {onDelete && !isLocked && (
                                <button 
                                    onClick={() => { if(confirm('Ausgang löschen?')) onDelete(); }}
                                    className="flex items-center gap-1 bg-red-50 text-red-600 px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase hover:bg-red-100 transition-colors"
                                >
                                    <span className="material-symbols-outlined text-sm">delete</span> Löschen
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex-1 overflow-hidden p-6">
                <div className="flex h-full gap-6">
                    <div className="w-[420px] flex flex-col gap-6 overflow-y-auto custom-scrollbar pr-2 pb-10 shrink-0">
                        
                        {/* 1. Empfänger & Typ */}
                        <div className={`bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 shadow-sm transition-opacity ${isLocked ? 'opacity-75 pointer-events-none' : ''}`}>
                            <h3 className="text-xs font-black uppercase text-gray-400 mb-4 flex items-center gap-2 tracking-widest">
                                <span className="material-symbols-outlined text-sm">mail</span> 1. Empfänger & Versandart
                            </h3>
                            
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Vorgangsart / Layout</label>
                                    <select 
                                        className="w-full text-sm font-bold py-2 px-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary/20"
                                        value={dispatch.type}
                                        onChange={e => updateField('type', e.target.value)}
                                        disabled={isLocked}
                                    >
                                        <option value="Abgabe an Behörden">Abgabe an Behörden (Offiziell)</option>
                                        <option value="Abgabe an Privat">Abgabe an Privat (Anschreiben)</option>
                                        <option value="Rücksendung">Rücksendung</option>
                                        <option value="Sonstiges">Sonstiges / Intern</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Empfänger (Name/Behörde)</label>
                                    <input 
                                        list="recipients-list"
                                        type="text" 
                                        className="w-full text-sm font-bold py-2 px-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary"
                                        value={dispatch.recipient}
                                        onChange={e => handleRecipientChange(e.target.value)}
                                        placeholder="Name, Behörde oder aus Liste wählen..."
                                        disabled={isLocked}
                                    />
                                    <datalist id="recipients-list">
                                        {Object.keys(RECIPIENT_DATABASE).map(rec => <option key={rec} value={rec} />)}
                                    </datalist>
                                </div>

                                {/* Delivery Method Toggles */}
                                <div>
                                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Versandart</label>
                                    <div className="grid grid-cols-2 gap-2">
                                        <button 
                                            onClick={() => updateDeliveryMethod('physical')}
                                            className={`flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold border transition-all ${
                                                deliveryMethod === 'physical' 
                                                ? 'bg-amber-50 border-amber-200 text-amber-700' 
                                                : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                                            }`}
                                        >
                                            <span className="material-symbols-outlined text-sm">local_post_office</span>
                                            Physisch
                                        </button>
                                        <button 
                                            onClick={() => updateDeliveryMethod('digital')}
                                            className={`flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold border transition-all ${
                                                deliveryMethod === 'digital' 
                                                ? 'bg-blue-50 border-blue-200 text-blue-700' 
                                                : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                                            }`}
                                        >
                                            <span className="material-symbols-outlined text-sm">alternate_email</span>
                                            Digital
                                        </button>
                                    </div>
                                </div>
                                
                                {deliveryMethod === 'physical' ? (
                                    <div className="space-y-2 bg-amber-50/50 p-3 rounded-lg border border-amber-100 dark:border-amber-900/30">
                                        <div>
                                            <input 
                                                placeholder="Straße / Hausnummer" 
                                                className="w-full text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded p-2 mb-2" 
                                                value={`${dispatch.street || ''} ${dispatch.houseNumber || ''}`.trim()}
                                                onChange={e => {
                                                    // Simple split for demo
                                                    const parts = e.target.value.split(/ (\d.*)/);
                                                    updateField('street', parts[0]);
                                                    updateField('houseNumber', parts[1] || '');
                                                }}
                                            />
                                        </div>
                                        <div className="flex gap-2">
                                            <input 
                                                placeholder="PLZ" 
                                                className="w-20 text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded p-2" 
                                                value={dispatch.zip || ''}
                                                onChange={e => updateField('zip', e.target.value)}
                                            />
                                            <input 
                                                placeholder="Ort" 
                                                className="flex-1 text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded p-2" 
                                                value={dispatch.city || ''}
                                                onChange={e => updateField('city', e.target.value)}
                                            />
                                        </div>
                                        <textarea 
                                            rows={2}
                                            className="w-full text-xs bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded p-2 resize-none"
                                            placeholder="Zusatz (z.B. Abteilung, Gebäude)"
                                            value={dispatch.recipientDetails || ''}
                                            onChange={e => updateField('recipientDetails', e.target.value)}
                                        />
                                    </div>
                                ) : (
                                    <div className="space-y-2 bg-blue-50/50 p-3 rounded-lg border border-blue-100 dark:border-blue-900/30">
                                        <label className="block text-[10px] font-bold text-blue-800 dark:text-blue-300 uppercase tracking-widest mb-1">Elektronische Zustelladresse</label>
                                        <div className="flex items-center gap-2">
                                            <input 
                                                placeholder="DE.JUSTIZ... / EGVP-ID" 
                                                className="flex-1 text-sm font-mono bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded p-2" 
                                                value={dispatch.electronicId || ''}
                                                onChange={e => updateField('electronicId', e.target.value)}
                                            />
                                            <div className={`size-8 rounded flex items-center justify-center border ${dispatch.electronicId ? 'bg-green-100 border-green-200 text-green-600' : 'bg-gray-100 border-gray-200 text-gray-400'}`}>
                                                <span className="material-symbols-outlined text-sm">verified_user</span>
                                            </div>
                                        </div>
                                        <p className="text-[9px] text-blue-600 dark:text-blue-400 italic">Die Zustellung erfolgt über das sichere Behördennetzwerk (OSCI).</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* 2. Inhalt (Akten & Asservate) */}
                        <div className={`bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 shadow-sm transition-all ${isLocked ? 'opacity-75 pointer-events-none' : ''}`}>
                             <div className="flex justify-between items-center mb-4">
                                <h3 className="text-xs font-black uppercase text-gray-400 flex items-center gap-2 tracking-widest">
                                    <span className="material-symbols-outlined text-sm">inventory_2</span> 2. Inhalt & Anlagen
                                </h3>
                             </div>
                            <div className="space-y-6">
                                {/* Digital Part */}
                                <div className={`relative transition-all ${dispatch.caseFileId ? 'bg-indigo-50 dark:bg-indigo-900/20 border-indigo-200 p-2 rounded-lg border shadow-sm' : ''} ${isOverGlobal && !dispatch.caseFileId ? 'ring-2 ring-primary ring-inset bg-primary/5 rounded-lg' : ''}`}>
                                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Digitale Akte (Hauptinhalt)</label>
                                    <div className="flex items-center gap-2">
                                        <select 
                                            className="flex-1 text-sm font-medium py-2 px-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary/20"
                                            value={dispatch.caseFileId || ''}
                                            onChange={e => updateField('caseFileId', e.target.value)}
                                            disabled={isLocked}
                                        >
                                            <option value="">-- Keine Akte / Nur Anschreiben --</option>
                                            {(caseData.caseFiles || []).map(cf => (
                                                <option key={cf.id} value={cf.id}>{cf.name} ({cf.status})</option>
                                            ))}
                                        </select>
                                        {dispatch.caseFileId && !isLocked && (
                                            <button onClick={() => updateField('caseFileId', undefined)} className="text-gray-400 hover:text-red-500"><span className="material-symbols-outlined">delete</span></button>
                                        )}
                                    </div>
                                    {dispatch.caseFileId && (
                                        <div className="mt-2 text-[10px] font-bold text-indigo-700 dark:text-indigo-400 flex items-center gap-1 animate-in slide-in-from-top-1">
                                            <span className="material-symbols-outlined text-sm">check_circle</span>
                                            {currentCaseFile?.name} verknüpft
                                        </div>
                                    )}
                                </div>

                                {/* Physical Part (Always visible) */}
                                <div className={`relative transition-all ${isOverGlobal ? 'ring-2 ring-primary ring-offset-2 rounded-xl' : ''}`}>
                                    <div className="flex justify-between items-center mb-2">
                                        <label className="block text-[10px] font-bold text-orange-600 uppercase tracking-widest">Physischer Versand (Asservate)</label>
                                        {isOverGlobal && <span className="text-[9px] font-black text-primary animate-pulse uppercase tracking-tight">Hier ablegen</span>}
                                    </div>
                                    <div className={`space-y-2 rounded-xl border-2 border-dashed transition-all p-2 min-h-[60px] ${isOverGlobal ? 'border-primary bg-primary/5' : 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50'}`}>
                                        {physicalItems.length === 0 ? (
                                            <div className="py-2 text-center text-[10px] text-gray-400 font-bold uppercase italic flex flex-col items-center justify-center h-full">
                                                <span className="material-symbols-outlined text-xl mb-1 opacity-50">move_to_inbox</span>
                                                Sachen aus Sidebar hierher ziehen
                                            </div>
                                        ) : (
                                            physicalItems.map(item => (
                                                <div key={item.id} className="flex items-center justify-between p-2.5 bg-orange-50 dark:bg-orange-900/20 rounded-lg border border-orange-100 dark:border-orange-800 group animate-in slide-in-from-left-2 shadow-sm">
                                                    <div className="flex items-center gap-2 overflow-hidden">
                                                        <span className="material-symbols-outlined text-orange-500 text-lg">inventory_2</span>
                                                        <span className="text-xs font-bold text-orange-800 dark:text-orange-300 truncate">{item.name || ('number' in item ? (item as any).number : '')}</span>
                                                    </div>
                                                    {!isLocked && (
                                                        <button onClick={() => removePhysicalItem(item.id)} className="text-orange-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all">
                                                            <span className="material-symbols-outlined text-sm">close</span>
                                                        </button>
                                                    )}
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* 3. Verfügung (Only visible for Official) */}
                        {!isPrivate && (
                             <div className={`bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 shadow-sm transition-opacity ${isLocked ? 'opacity-75 pointer-events-none' : ''}`}>
                                <h3 className="text-xs font-black uppercase text-gray-400 mb-4 flex items-center gap-2 tracking-widest">
                                    <span className="material-symbols-outlined text-sm">gavel</span> 3. Verfügung
                                </h3>
                                <div className="grid grid-cols-1 gap-1 mb-4">
                                    {INSTRUCTIONS_OPTIONS.map(opt => (
                                        <label key={opt} className={`flex items-center gap-3 px-3 py-2.5 rounded-lg border cursor-pointer transition-all ${
                                            dispatch.instructions?.includes(opt) 
                                            ? 'bg-blue-50 border-blue-200 text-blue-700 dark:bg-blue-900/20 dark:border-blue-800 dark:text-blue-300 shadow-sm' 
                                            : 'bg-white border-transparent text-gray-600 dark:bg-gray-800 dark:text-gray-400 hover:bg-gray-50'
                                        }`}>
                                            <input 
                                                type="checkbox" 
                                                className="rounded text-blue-600 focus:ring-blue-500 border-gray-300 size-4"
                                                checked={dispatch.instructions?.includes(opt) || false}
                                                onChange={() => toggleInstruction(opt)}
                                                disabled={isLocked}
                                            />
                                            <span className="text-xs font-bold">{opt}</span>
                                        </label>
                                    ))}
                                </div>
                                <div>
                                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Zusatztext / Bemerkung</label>
                                    <textarea 
                                        rows={3}
                                        className="w-full text-sm font-medium py-2 px-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary/20"
                                        value={dispatch.comments || ''}
                                        onChange={e => updateField('comments', e.target.value)}
                                        placeholder="Interne Anmerkungen..."
                                        disabled={isLocked}
                                    />
                                </div>
                            </div>
                        )}
                        
                        {/* Text Body for Private Letter */}
                        {isPrivate && (
                             <div className={`bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 shadow-sm transition-opacity ${isLocked ? 'opacity-75 pointer-events-none' : ''}`}>
                                <h3 className="text-xs font-black uppercase text-gray-400 mb-4 flex items-center gap-2 tracking-widest">
                                    <span className="material-symbols-outlined text-sm">edit_note</span> 3. Anschreiben Text
                                </h3>
                                <textarea 
                                    rows={10}
                                    className="w-full text-sm font-medium py-3 px-4 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary/20 resize-none leading-relaxed"
                                    value={dispatch.comments || ''}
                                    onChange={e => updateField('comments', e.target.value)}
                                    placeholder="Sehr geehrte Damen und Herren..."
                                    disabled={isLocked}
                                />
                            </div>
                        )}

                        {/* SIGNATURE ACTION */}
                        {!isLocked && (
                            <div className="sticky bottom-0 bg-white/90 dark:bg-gray-900/90 backdrop-blur p-4 border-t border-gray-200 dark:border-gray-800 -mx-2 -mb-2 z-10">
                                <button 
                                    onClick={handleSign}
                                    disabled={!dispatch.recipient || isSigning}
                                    className={`w-full py-4 bg-blue-600 text-white font-black rounded-2xl shadow-xl shadow-blue-500/20 hover:bg-blue-700 transition-all flex items-center justify-center gap-3 ${(!dispatch.recipient) ? 'opacity-50 cursor-not-allowed' : 'active:scale-95'}`}
                                >
                                    {isSigning ? (
                                        <><span className="size-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span> SIGNATUR ERZEUGEN...</>
                                    ) : (
                                        <><span className="material-symbols-outlined text-xl">verified_user</span> SIGNIEREN & ABSCHLIEßEN</>
                                    )}
                                </button>
                            </div>
                        )}
                        
                    </div>

                    <div className="flex-1 bg-gray-200 dark:bg-black/40 rounded-2xl overflow-hidden shadow-inner flex flex-col relative border border-gray-300 dark:border-gray-800">
                        <div className="absolute top-4 right-6 z-10 bg-white/90 dark:bg-gray-900/90 backdrop-blur px-3 py-1.5 rounded-full border border-gray-200 dark:border-gray-700 shadow-sm">
                            <span className="text-[10px] font-black text-gray-500 uppercase flex items-center gap-2">
                                <span className={`size-2 rounded-full ${isLocked ? 'bg-blue-500' : 'bg-green-500 animate-pulse'}`}></span>
                                {isLocked ? 'DOKUMENT (ARCHIVIERT)' : 'LIVE-VORSCHAU'}
                            </span>
                        </div>

                        <div className="flex-1 overflow-y-auto custom-scrollbar p-12 flex justify-center">
                            <div className={`origin-top transition-all duration-500 ${isSigning ? 'scale-95 opacity-50 blur-[2px]' : 'scale-100 opacity-100'}`}>
                                <DocumentView 
                                    entity={dispatch as any} 
                                    type="Ausgang" 
                                    caseData={caseData} 
                                    embedded={true} 
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <PackageLabelModal 
                isOpen={showLabelModal} 
                onClose={() => setShowLabelModal(false)} 
                dispatch={dispatch} 
                caseData={caseData} 
            />
        </section>
    );
};
