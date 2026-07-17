
import React, { useState } from 'react';

interface CreateWantedPersonModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (data: any) => void;
}

const MOCK_EXISTING_PERSONS = [
    { id: 'p1', name: 'Müller', firstName: 'Thomas', dob: '12.04.1985', pob: 'Köln' },
    { id: 'p2', name: 'Müller', firstName: 'Thorsten', dob: '01.02.1990', pob: 'Berlin' },
];

export const CreateWantedPersonModal: React.FC<CreateWantedPersonModalProps> = ({ isOpen, onClose, onSave }) => {
    const [step, setStep] = useState<'SEARCH' | 'FORM'>('SEARCH');
    const [searchParams, setSearchParams] = useState({ lastName: '', firstName: '', dob: '' });
    const [searchResults, setSearchResults] = useState<typeof MOCK_EXISTING_PERSONS>([]);
    const [hasSearched, setHasSearched] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        lastName: '',
        firstName: '',
        birthName: '',
        dob: '',
        pob: '',
        nationality: 'Deutsch',
        gender: 'Männlich',
        reason: 'Haftbefehl',
        authority: 'StA Düsseldorf',
        az: '',
        description: '',
        riskLevel: 'Mittel',
        flags: [] as string[]
    });

    const handleSearch = () => {
        setHasSearched(true);
        // Mock search logic
        if (searchParams.lastName.toLowerCase() === 'müller') {
            setSearchResults(MOCK_EXISTING_PERSONS);
        } else {
            setSearchResults([]);
        }
    };

    const handleCreateNew = () => {
        // Pre-fill form with search params
        setFormData(prev => ({
            ...prev,
            lastName: searchParams.lastName,
            firstName: searchParams.firstName,
            dob: searchParams.dob
        }));
        setStep('FORM');
    };

    const toggleFlag = (flag: string) => {
        setFormData(prev => ({
            ...prev,
            flags: prev.flags.includes(flag) 
                ? prev.flags.filter(f => f !== flag) 
                : [...prev.flags, flag]
        }));
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-4xl border border-gray-200 dark:border-gray-700 flex flex-col overflow-hidden max-h-[90vh]">
                
                {/* Header */}
                <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center bg-slate-50 dark:bg-gray-800/50">
                    <div className="flex items-center gap-3">
                        <div className="size-10 bg-red-100 dark:bg-red-900/20 rounded-lg flex items-center justify-center text-red-600 dark:text-red-400">
                            <span className="material-symbols-outlined text-xl">person_add</span>
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-gray-900 dark:text-white uppercase tracking-tight">
                                {step === 'SEARCH' ? 'Fahndungsnotierung: Prüfung' : 'Neue Fahndung anlegen'}
                            </h2>
                            <p className="text-xs text-gray-500">
                                {step === 'SEARCH' ? 'Schritt 1/2: Dublettenprüfung' : 'Schritt 2/2: Datenerfassung'}
                            </p>
                        </div>
                    </div>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><span className="material-symbols-outlined">close</span></button>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto custom-scrollbar p-8">
                    
                    {step === 'SEARCH' && (
                        <div className="space-y-8 max-w-2xl mx-auto">
                            <div className="text-center space-y-2">
                                <h3 className="text-lg font-black text-gray-900 dark:text-white">Existiert die Person bereits?</h3>
                                <p className="text-sm text-gray-500">
                                    Bevor eine neue Fahndung angelegt wird, muss geprüft werden, ob für die Person bereits ein Datensatz im INPOL-Verbund existiert.
                                </p>
                            </div>

                            <div className="bg-gray-50 dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700 space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Nachname</label>
                                        <input 
                                            autoFocus
                                            type="text" 
                                            className="w-full border-gray-300 rounded-lg p-2.5 text-sm focus:ring-red-500 focus:border-red-500"
                                            value={searchParams.lastName}
                                            onChange={e => setSearchParams({...searchParams, lastName: e.target.value})}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Vorname</label>
                                        <input 
                                            type="text" 
                                            className="w-full border-gray-300 rounded-lg p-2.5 text-sm focus:ring-red-500 focus:border-red-500"
                                            value={searchParams.firstName}
                                            onChange={e => setSearchParams({...searchParams, firstName: e.target.value})}
                                        />
                                    </div>
                                    <div className="col-span-2">
                                        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Geburtsdatum</label>
                                        <input 
                                            type="date" 
                                            className="w-full border-gray-300 rounded-lg p-2.5 text-sm focus:ring-red-500 focus:border-red-500"
                                            value={searchParams.dob}
                                            onChange={e => setSearchParams({...searchParams, dob: e.target.value})}
                                        />
                                    </div>
                                </div>
                                <button 
                                    onClick={handleSearch}
                                    disabled={!searchParams.lastName}
                                    className="w-full py-3 bg-slate-800 text-white font-bold rounded-lg hover:bg-slate-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                                >
                                    <span className="material-symbols-outlined text-sm">search</span> PRÜFUNG STARTEN
                                </button>
                            </div>

                            {hasSearched && (
                                <div className="animate-in fade-in slide-in-from-bottom-2">
                                    {searchResults.length > 0 ? (
                                        <div className="space-y-4">
                                            <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg flex items-center gap-3 text-orange-800 text-sm font-bold">
                                                <span className="material-symbols-outlined">warning</span>
                                                {searchResults.length} mögliche Treffer gefunden.
                                            </div>
                                            <div className="space-y-2">
                                                {searchResults.map(p => (
                                                    <div key={p.id} className="flex justify-between items-center p-4 border rounded-lg bg-white hover:border-blue-500 cursor-pointer group">
                                                        <div>
                                                            <div className="font-bold text-gray-900">{p.name}, {p.firstName}</div>
                                                            <div className="text-xs text-gray-500">* {p.dob} in {p.pob}</div>
                                                        </div>
                                                        <button className="text-xs bg-gray-100 hover:bg-blue-600 hover:text-white text-gray-600 font-bold px-3 py-1.5 rounded transition-colors">
                                                            AUSWÄHLEN
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                            <div className="flex justify-center pt-4">
                                                <button onClick={handleCreateNew} className="text-xs font-bold text-slate-500 hover:text-slate-800 underline">
                                                    Keiner der genannten - Neue Person anlegen
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="text-center py-6">
                                            <div className="size-16 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-3 text-green-600">
                                                <span className="material-symbols-outlined text-3xl">check</span>
                                            </div>
                                            <h4 className="text-gray-900 font-bold mb-1">Keine Treffer im Bestand</h4>
                                            <p className="text-xs text-gray-500 mb-6">Die Person ist im System noch nicht verzeichnet.</p>
                                            <button 
                                                onClick={handleCreateNew}
                                                className="px-6 py-2 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 transition-colors shadow-lg shadow-green-600/20"
                                            >
                                                NEUE FAHNDUNG ERSTELLEN
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    )}

                    {step === 'FORM' && (
                        <div className="grid grid-cols-12 gap-8 animate-in slide-in-from-right-4 duration-300">
                            
                            {/* Left: Mugshot & Flags */}
                            <div className="col-span-3 space-y-6">
                                <div className="aspect-[3/4] bg-gray-100 dark:bg-gray-800 rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-700 flex flex-col items-center justify-center text-gray-400 cursor-pointer hover:bg-gray-200 hover:border-gray-400 transition-all">
                                    <span className="material-symbols-outlined text-4xl mb-2">add_a_photo</span>
                                    <span className="text-[10px] font-bold uppercase">Lichtbild</span>
                                </div>

                                <div>
                                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">Gefahrenhinweise (PHW)</label>
                                    <div className="space-y-2">
                                        {['Bewaffnet', 'Gewalttätig', 'Fluchtgefahr', 'BTM-Konsument', 'Ansteckungsgefahr'].map(flag => (
                                            <label key={flag} className={`flex items-center justify-between p-2 rounded-lg border cursor-pointer transition-all ${formData.flags.includes(flag) ? 'bg-red-50 border-red-200 text-red-700' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
                                                <span className="text-xs font-bold">{flag}</span>
                                                <input 
                                                    type="checkbox" 
                                                    className="rounded text-red-600 focus:ring-red-500 border-gray-300"
                                                    checked={formData.flags.includes(flag)}
                                                    onChange={() => toggleFlag(flag)}
                                                />
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Right: Data Fields */}
                            <div className="col-span-9 space-y-6">
                                {/* Personal Data */}
                                <div className="bg-white dark:bg-gray-900 border border-gray-200 rounded-xl p-5 shadow-sm">
                                    <h3 className="text-xs font-bold text-gray-900 uppercase tracking-widest border-b border-gray-100 pb-3 mb-4">Personalien</h3>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Nachname</label>
                                            <input type="text" value={formData.lastName} onChange={e => setFormData({...formData, lastName: e.target.value})} className="w-full text-sm font-bold border-gray-300 rounded-lg p-2" />
                                        </div>
                                        <div>
                                            <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Vorname</label>
                                            <input type="text" value={formData.firstName} onChange={e => setFormData({...formData, firstName: e.target.value})} className="w-full text-sm font-bold border-gray-300 rounded-lg p-2" />
                                        </div>
                                        <div>
                                            <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Geburtsdatum</label>
                                            <input type="date" value={formData.dob} onChange={e => setFormData({...formData, dob: e.target.value})} className="w-full text-sm border-gray-300 rounded-lg p-2" />
                                        </div>
                                        <div>
                                            <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Geburtsort</label>
                                            <input type="text" value={formData.pob} onChange={e => setFormData({...formData, pob: e.target.value})} className="w-full text-sm border-gray-300 rounded-lg p-2" />
                                        </div>
                                        <div>
                                            <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Nationalität</label>
                                            <select className="w-full text-sm border-gray-300 rounded-lg p-2" value={formData.nationality} onChange={e => setFormData({...formData, nationality: e.target.value})}>
                                                <option>Deutsch</option>
                                                <option>Unbekannt</option>
                                                <option>Andere...</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Geschlecht</label>
                                            <select className="w-full text-sm border-gray-300 rounded-lg p-2" value={formData.gender} onChange={e => setFormData({...formData, gender: e.target.value})}>
                                                <option>Männlich</option>
                                                <option>Weiblich</option>
                                                <option>Divers</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>

                                {/* Warrant Data */}
                                <div className="bg-white dark:bg-gray-900 border border-gray-200 rounded-xl p-5 shadow-sm">
                                    <h3 className="text-xs font-bold text-red-600 uppercase tracking-widest border-b border-red-100 pb-3 mb-4 flex items-center gap-2">
                                        <span className="material-symbols-outlined text-sm">gavel</span>
                                        Fahndungsgrund
                                    </h3>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Ausschreibung zur...</label>
                                            <select className="w-full text-sm font-bold border-gray-300 rounded-lg p-2 bg-red-50 text-red-900 border-red-200" value={formData.reason} onChange={e => setFormData({...formData, reason: e.target.value})}>
                                                <option>Haftbefehl (U-Haft)</option>
                                                <option>Haftbefehl (Vollstreckung)</option>
                                                <option>Aufenthaltsermittlung</option>
                                                <option>Ingewahrsamnahme</option>
                                                <option>Zurückweisung</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Ausschreibende Behörde</label>
                                            <input type="text" value={formData.authority} onChange={e => setFormData({...formData, authority: e.target.value})} className="w-full text-sm border-gray-300 rounded-lg p-2" placeholder="z.B. StA Köln" />
                                        </div>
                                        <div className="col-span-2">
                                            <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Aktenzeichen (Behörde)</label>
                                            <input type="text" value={formData.az} onChange={e => setFormData({...formData, az: e.target.value})} className="w-full text-sm border-gray-300 rounded-lg p-2 font-mono" placeholder="120 Js ..." />
                                        </div>
                                        <div className="col-span-2">
                                            <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Sachverhalt / Tatvorwurf</label>
                                            <textarea rows={3} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full text-sm border-gray-300 rounded-lg p-2 resize-none" placeholder="Kurzbeschreibung..." />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                </div>

                {/* Footer Actions */}
                <div className="p-4 border-t border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/50 flex justify-between items-center">
                    <div>
                        {step === 'FORM' && (
                            <button onClick={() => setStep('SEARCH')} className="text-xs font-bold text-gray-500 hover:text-gray-800 px-4 py-2">
                                ZURÜCK ZUR SUCHE
                            </button>
                        )}
                    </div>
                    <div className="flex gap-3">
                        <button onClick={onClose} className="px-6 py-2.5 text-xs font-bold text-gray-500 hover:text-gray-700 transition-colors">
                            ABBRECHEN
                        </button>
                        {step === 'FORM' && (
                            <button 
                                onClick={() => onSave(formData)}
                                className="px-8 py-2.5 bg-red-600 text-white text-xs font-bold rounded-xl shadow-lg hover:bg-red-700 transition-all flex items-center gap-2"
                            >
                                <span className="material-symbols-outlined text-sm">publish</span>
                                FAHNDUNG AKTIVIEREN
                            </button>
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
};
