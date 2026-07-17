
import React, { useState } from 'react';

interface CreateWantedPersonProps {
    onBack: () => void;
    onSave?: (person: any) => void;
}

const MOCK_EXISTING_PERSONS = [
    { id: 'p1', name: 'Müller', firstName: 'Thomas', dob: '12.04.1985', pob: 'Köln' },
    { id: 'p2', name: 'Müller', firstName: 'Thorsten', dob: '01.02.1990', pob: 'Berlin' },
];

export const CreateWantedPerson: React.FC<CreateWantedPersonProps> = ({ onBack, onSave }) => {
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
        reason: 'Haftbefehl (U-Haft)',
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
        setFormData(prev => ({
            ...prev,
            lastName: searchParams.lastName,
            firstName: searchParams.firstName,
            dob: searchParams.dob
        }));
        setStep('FORM');
    };

    const handleFinalSave = () => {
        if (!onSave) return;
        
        // Map form data to WantedPerson format
        const newPerson = {
            id: Date.now().toString(),
            name: `${formData.lastName}, ${formData.firstName}`,
            dob: formData.dob ? formData.dob.split('-').reverse().join('.') : 'Unbekannt',
            reason: formData.reason,
            risk: 'HIGH', // Defaulting new creations to High for visibility or we could map riskLevel
            image: `https://ui-avatars.com/api/?name=${formData.firstName}+${formData.lastName}&background=random&color=fff`,
            flags: formData.flags,
            date: new Date().toLocaleDateString('de-DE')
        };
        
        onSave(newPerson);
    };

    const toggleFlag = (flag: string) => {
        setFormData(prev => ({
            ...prev,
            flags: prev.flags.includes(flag) 
                ? prev.flags.filter(f => f !== flag) 
                : [...prev.flags, flag]
        }));
    };

    return (
        <div className="flex flex-col h-full bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden animate-in fade-in duration-300">
            
            {/* Page Header */}
            <div className="px-8 py-6 border-b border-gray-100 flex justify-between items-center bg-slate-50/50">
                <div className="flex items-center gap-4">
                    <button onClick={onBack} className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-500">
                        <span className="material-symbols-outlined text-xl">arrow_back</span>
                    </button>
                    <div>
                        <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight">
                            {step === 'SEARCH' ? 'Schritt 1: Identifizierung' : 'Schritt 2: Ausschreibung'}
                        </h2>
                        <div className="flex gap-2 text-xs font-bold uppercase tracking-wider text-slate-400 mt-1">
                            <span className={step === 'SEARCH' ? 'text-red-600' : ''}>1. Dublettenprüfung</span>
                            <span>&gt;</span>
                            <span className={step === 'FORM' ? 'text-red-600' : ''}>2. Erfassung</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Content Body */}
            <div className="flex-1 overflow-y-auto custom-scrollbar p-8 bg-slate-50/30">
                
                {step === 'SEARCH' && (
                    <div className="max-w-3xl mx-auto">
                        <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm space-y-6">
                            <div className="flex items-start gap-4 mb-2">
                                <div className="size-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 shrink-0">
                                    <span className="material-symbols-outlined text-2xl">search_check</span>
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-slate-900">Existiert die Person bereits?</h3>
                                    <p className="text-sm text-slate-500 leading-relaxed">
                                        Um Mehrfacherfassungen zu vermeiden, muss zunächst der bestehende INPOL-Datenbestand geprüft werden.
                                        Geben Sie die bekannten Personalien ein.
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-6 pt-4 border-t border-slate-100">
                                <div>
                                    <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2">Nachname</label>
                                    <input 
                                        autoFocus
                                        type="text" 
                                        className="w-full border-slate-200 rounded-lg p-3 text-base font-medium focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all"
                                        value={searchParams.lastName}
                                        onChange={e => setSearchParams({...searchParams, lastName: e.target.value})}
                                    />
                                </div>
                                <div>
                                    <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2">Vorname</label>
                                    <input 
                                        type="text" 
                                        className="w-full border-slate-200 rounded-lg p-3 text-base font-medium focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all"
                                        value={searchParams.firstName}
                                        onChange={e => setSearchParams({...searchParams, firstName: e.target.value})}
                                    />
                                </div>
                                <div className="col-span-2">
                                    <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2">Geburtsdatum</label>
                                    <input 
                                        type="date" 
                                        className="w-full border-slate-200 rounded-lg p-3 text-base font-medium focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all"
                                        value={searchParams.dob}
                                        onChange={e => setSearchParams({...searchParams, dob: e.target.value})}
                                    />
                                </div>
                            </div>
                            
                            <button 
                                onClick={handleSearch}
                                disabled={!searchParams.lastName}
                                className="w-full py-4 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 transition-all flex items-center justify-center gap-2 shadow-lg disabled:opacity-50 mt-4"
                            >
                                <span className="material-symbols-outlined text-lg">search</span> BESTAND PRÜFEN
                            </button>
                        </div>

                        {hasSearched && (
                            <div className="mt-8 animate-in fade-in slide-in-from-bottom-4">
                                {searchResults.length > 0 ? (
                                    <div className="space-y-4">
                                        <div className="flex items-center gap-3 p-4 bg-orange-50 border border-orange-200 rounded-xl text-orange-900">
                                            <span className="material-symbols-outlined">warning</span>
                                            <div>
                                                <p className="font-bold text-sm">Mögliche Treffer gefunden</p>
                                                <p className="text-xs opacity-90">Bitte prüfen Sie, ob die gesuchte Person bereits gelistet ist.</p>
                                            </div>
                                        </div>
                                        <div className="grid gap-3">
                                            {searchResults.map(p => (
                                                <div key={p.id} className="flex justify-between items-center p-5 border border-slate-200 rounded-xl bg-white hover:border-blue-500 hover:shadow-md transition-all cursor-pointer group">
                                                    <div className="flex items-center gap-4">
                                                        <div className="size-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 font-bold">
                                                            {p.name.charAt(0)}
                                                        </div>
                                                        <div>
                                                            <div className="font-bold text-slate-900 text-lg">{p.name}, {p.firstName}</div>
                                                            <div className="text-sm text-slate-500 font-mono">* {p.dob} in {p.pob}</div>
                                                        </div>
                                                    </div>
                                                    <button className="text-xs bg-slate-100 hover:bg-blue-600 hover:text-white text-slate-600 font-bold px-4 py-2 rounded-lg transition-colors">
                                                        AUSWÄHLEN & BEARBEITEN
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                        <div className="flex justify-center pt-6 pb-12">
                                            <button onClick={handleCreateNew} className="text-sm font-bold text-slate-500 hover:text-slate-800 underline flex items-center gap-2">
                                                <span className="material-symbols-outlined text-lg">add</span>
                                                Keiner der genannten - Neue Person anlegen
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="text-center py-12 bg-white border border-dashed border-slate-300 rounded-xl">
                                        <div className="size-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4 text-green-600 border border-green-100">
                                            <span className="material-symbols-outlined text-4xl">check</span>
                                        </div>
                                        <h4 className="text-xl font-bold text-slate-900 mb-2">Keine Treffer im Bestand</h4>
                                        <p className="text-slate-500 mb-8 max-w-md mx-auto">Die Person ist im System noch nicht verzeichnet. Sie können nun einen neuen Datensatz anlegen.</p>
                                        <button 
                                            onClick={handleCreateNew}
                                            className="px-8 py-3 bg-green-600 text-white font-bold rounded-xl hover:bg-green-700 transition-colors shadow-lg shadow-green-600/20 flex items-center gap-2 mx-auto"
                                        >
                                            <span className="material-symbols-outlined">person_add</span>
                                            NEUE FAHNDUNG ERSTELLEN
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )}

                {step === 'FORM' && (
                    <div className="grid grid-cols-12 gap-8 animate-in slide-in-from-right-8 duration-500 max-w-7xl mx-auto">
                        
                        {/* Left: Mugshot & Flags */}
                        <div className="col-span-3 space-y-6">
                            <div className="aspect-[3/4] bg-white rounded-xl border-2 border-dashed border-slate-300 flex flex-col items-center justify-center text-slate-400 cursor-pointer hover:bg-slate-50 hover:border-slate-400 transition-all group relative overflow-hidden">
                                <span className="material-symbols-outlined text-5xl mb-3 group-hover:scale-110 transition-transform">add_a_photo</span>
                                <span className="text-xs font-bold uppercase tracking-wide">Lichtbild hochladen</span>
                            </div>

                            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-4">Gefahrenhinweise (PHW)</label>
                                <div className="space-y-2">
                                    {['Bewaffnet', 'Gewalttätig', 'Fluchtgefahr', 'BTM-Konsument', 'Ansteckungsgefahr'].map(flag => (
                                        <label key={flag} className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-all ${formData.flags.includes(flag) ? 'bg-red-50 border-red-200 text-red-700' : 'border-slate-100 text-slate-600 hover:bg-slate-50'}`}>
                                            <span className="text-sm font-bold flex items-center gap-2">
                                                {formData.flags.includes(flag) && <span className="material-symbols-outlined text-sm">warning</span>}
                                                {flag}
                                            </span>
                                            <input 
                                                type="checkbox" 
                                                className="rounded text-red-600 focus:ring-red-500 border-slate-300 size-4"
                                                checked={formData.flags.includes(flag)}
                                                onChange={() => toggleFlag(flag)}
                                            />
                                        </label>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Right: Data Fields */}
                        <div className="col-span-9 space-y-6 pb-20">
                            {/* Personal Data */}
                            <div className="bg-white border border-slate-200 rounded-xl p-8 shadow-sm">
                                <div className="flex items-center gap-3 border-b border-slate-100 pb-4 mb-6">
                                    <div className="size-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center"><span className="material-symbols-outlined text-lg">person</span></div>
                                    <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Personalien</h3>
                                </div>
                                <div className="grid grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2">Nachname</label>
                                        <input type="text" value={formData.lastName} onChange={e => setFormData({...formData, lastName: e.target.value})} className="w-full text-base font-bold border-slate-200 rounded-lg p-3 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" />
                                    </div>
                                    <div>
                                        <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2">Vorname</label>
                                        <input type="text" value={formData.firstName} onChange={e => setFormData({...formData, firstName: e.target.value})} className="w-full text-base font-bold border-slate-200 rounded-lg p-3 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" />
                                    </div>
                                    <div>
                                        <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2">Geburtsdatum</label>
                                        <input type="date" value={formData.dob} onChange={e => setFormData({...formData, dob: e.target.value})} className="w-full text-sm font-medium border-slate-200 rounded-lg p-3" />
                                    </div>
                                    <div>
                                        <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2">Geburtsort</label>
                                        <input type="text" value={formData.pob} onChange={e => setFormData({...formData, pob: e.target.value})} className="w-full text-sm font-medium border-slate-200 rounded-lg p-3" />
                                    </div>
                                    <div>
                                        <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2">Nationalität</label>
                                        <select className="w-full text-sm font-medium border-slate-200 rounded-lg p-3" value={formData.nationality} onChange={e => setFormData({...formData, nationality: e.target.value})}>
                                            <option>Deutsch</option>
                                            <option>Unbekannt</option>
                                            <option>Andere...</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2">Geschlecht</label>
                                        <select className="w-full text-sm font-medium border-slate-200 rounded-lg p-3" value={formData.gender} onChange={e => setFormData({...formData, gender: e.target.value})}>
                                            <option>Männlich</option>
                                            <option>Weiblich</option>
                                            <option>Divers</option>
                                        </select>
                                    </div>
                                </div>
                            </div>

                            {/* Warrant Data */}
                            <div className="bg-white border border-slate-200 rounded-xl p-8 shadow-sm">
                                <div className="flex items-center gap-3 border-b border-red-100 pb-4 mb-6">
                                    <div className="size-8 rounded-lg bg-red-50 text-red-600 flex items-center justify-center"><span className="material-symbols-outlined text-lg">gavel</span></div>
                                    <h3 className="text-sm font-black text-red-700 uppercase tracking-widest">Fahndungsgrund</h3>
                                </div>
                                <div className="grid grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2">Ausschreibung zur...</label>
                                        <select className="w-full text-base font-bold border-red-200 bg-red-50 text-red-900 rounded-lg p-3" value={formData.reason} onChange={e => setFormData({...formData, reason: e.target.value})}>
                                            <option>Haftbefehl (U-Haft)</option>
                                            <option>Haftbefehl (Vollstreckung)</option>
                                            <option>Aufenthaltsermittlung</option>
                                            <option>Ingewahrsamnahme</option>
                                            <option>Zurückweisung</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2">Ausschreibende Behörde</label>
                                        <input type="text" value={formData.authority} onChange={e => setFormData({...formData, authority: e.target.value})} className="w-full text-sm font-medium border-slate-200 rounded-lg p-3" placeholder="z.B. StA Köln" />
                                    </div>
                                    <div className="col-span-2">
                                        <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2">Aktenzeichen (Behörde)</label>
                                        <input type="text" value={formData.az} onChange={e => setFormData({...formData, az: e.target.value})} className="w-full text-sm font-mono font-medium border-slate-200 rounded-lg p-3" placeholder="120 Js ..." />
                                    </div>
                                    <div className="col-span-2">
                                        <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2">Sachverhalt / Tatvorwurf</label>
                                        <textarea rows={4} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full text-sm font-medium border-slate-200 rounded-lg p-3 resize-none" placeholder="Kurzbeschreibung der Tat..." />
                                    </div>
                                </div>
                            </div>
                            
                            <div className="flex justify-end gap-4 pt-4">
                                <button onClick={onBack} className="px-6 py-3 text-sm font-bold text-slate-500 hover:text-slate-800 transition-colors">
                                    ABBRECHEN
                                </button>
                                <button 
                                    onClick={handleFinalSave}
                                    className="px-8 py-3 bg-red-600 text-white text-sm font-black rounded-xl shadow-lg hover:bg-red-700 transition-all flex items-center gap-2"
                                >
                                    <span className="material-symbols-outlined">publish</span>
                                    FAHNDUNG AKTIVIEREN
                                </button>
                            </div>
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
};
