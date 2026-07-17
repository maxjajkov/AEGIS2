
import React, { useState, useEffect } from 'react';
import { CollectionMethod, ResearchContextData } from '../../types';

interface ResearchContextModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (contextData: ResearchContextData) => void;
    prefillData?: ResearchContextData | null;
}

// Mock Data for Mini Search
const MOCK_CASE_SEARCH = [
    { number: '2024-NRW-DE-1234-567-001', title: 'Schwerer Raub auf Tankstelle' },
    { number: '2024-NRW-DE-1234-567-002', title: 'Wohnungseinbruchsdiebstahl' },
    { number: '2024-NRW-DE-1234-567-003', title: 'Verkehrsunfallflucht' },
    { number: '2024-NRW-DE-1234-567-004', title: 'Körperverletzung' },
    { number: '2024-NRW-DE-1234-567-005', title: 'Betrug (Online-Handel)' },
];

export const ResearchContextModal: React.FC<ResearchContextModalProps> = ({ isOpen, onClose, onSubmit, prefillData }) => {
    const [isVerifying, setIsVerifying] = useState(false);
    const [showContextInfo, setShowContextInfo] = useState(false);
    
    // Search Overlay State
    const [isCaseSearchOpen, setIsCaseSearchOpen] = useState(false);
    const [caseSearchQuery, setCaseSearchQuery] = useState('');
    
    const [form, setForm] = useState({
        anlass: '',
        aktenzeichen: '',
        grund: '',
        verantwortlicher: 'PHK Müller', // Default
        rechtsgut: '',
        straftat: ''
    });

    // Handle Open & Prefill Logic
    useEffect(() => {
        if (isOpen) {
            if (prefillData) {
                // Auto-fill form from prefill data for visual consistency (behind loading screen)
                setForm({
                    anlass: prefillData.anlass,
                    aktenzeichen: prefillData.aktenzeichen,
                    grund: prefillData.grund,
                    verantwortlicher: prefillData.verantwortlicher,
                    rechtsgut: prefillData.rechtsgut || '',
                    straftat: prefillData.straftat || ''
                });

                // Immediately trigger verification animation
                setIsVerifying(true);
                
                // Auto-submit after delay
                const timer = setTimeout(() => {
                    setIsVerifying(false);
                    onSubmit(prefillData);
                }, 1500);

                return () => clearTimeout(timer);
            } else {
                // Standard reset
                setForm({
                    anlass: '',
                    aktenzeichen: '',
                    grund: '',
                    verantwortlicher: 'PHK Müller',
                    rechtsgut: '',
                    straftat: ''
                });
                setIsVerifying(false);
            }
            
            setIsCaseSearchOpen(false);
            setCaseSearchQuery('');
        }
    }, [isOpen, prefillData]);

    // Validation Logic
    const isAnlassValid = !!form.anlass;
    const isVerantwortlicherValid = !!form.verantwortlicher.trim();
    
    const isRechtsgutRequired = form.anlass === 'Gefahrenabwehr (Sofort)';
    const isRechtsgutValid = !isRechtsgutRequired || !!form.rechtsgut;

    const isStraftatRequired = form.anlass === 'Strafverfolgung (Schwerkriminalität)' || form.anlass === 'Ermittlung' || form.anlass === 'Ermittlung (Cybercrime)';
    const isStraftatValid = !isStraftatRequired || !!form.straftat;

    // Cross-Validation: Aktenzeichen OR Grund must be present
    const hasAktenzeichen = !!form.aktenzeichen.trim();
    const hasGrund = !!form.grund.trim();
    const isContextIdentifierValid = hasAktenzeichen || hasGrund;

    // Determine visual required state (if the other is missing, this one is visually marked required)
    const isAktenzeichenVisualRequired = !hasGrund;
    const isGrundVisualRequired = !hasAktenzeichen;

    const isFormValid = () => {
        return isAnlassValid && isVerantwortlicherValid && isRechtsgutValid && isStraftatValid && isContextIdentifierValid;
    };

    // Helper to get input class based on validity (Empty & Required = Red)
    const getInputClass = (isValid: boolean, isRequired: boolean) => {
        const baseClass = "w-full text-sm border rounded-lg p-2.5 transition-all outline-none focus:ring-2";
        if (isRequired && !isValid) {
            return `${baseClass} border-red-300 bg-red-50 text-red-900 placeholder:text-red-300 focus:border-red-500 focus:ring-red-200`;
        }
        return `${baseClass} border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 focus:border-primary focus:ring-primary/20`;
    };

    const handleCaseSelect = (caseNumber: string) => {
        setForm({ ...form, aktenzeichen: caseNumber });
        setIsCaseSearchOpen(false);
    };

    const filteredCases = MOCK_CASE_SEARCH.filter(c => 
        c.number.includes(caseSearchQuery) || c.title.toLowerCase().includes(caseSearchQuery.toLowerCase())
    );

    const handleSubmit = () => {
        if (!isFormValid()) return;

        setIsVerifying(true);

        setTimeout(() => {
            let method: CollectionMethod = 'offen';

            if (form.anlass === 'Gefahrenabwehr (Sofort)') {
                if (form.rechtsgut === 'Leib und Leben' || form.rechtsgut === 'Bestand des Staates') {
                    method = 'verdeckt';
                } else {
                    method = 'teilverdeckt';
                }
            } else if (form.anlass === 'Strafverfolgung (Schwerkriminalität)') {
                method = 'verdeckt';
            } else if (form.anlass === 'Ermittlung') {
                method = 'teilverdeckt';
            } else if (form.anlass === 'Ermittlung (Cybercrime)') {
                method = 'teilverdeckt';
            } else {
                method = 'offen';
            }

            const newContext: ResearchContextData = {
                anlass: form.anlass,
                aktenzeichen: form.aktenzeichen,
                grund: form.grund,
                verantwortlicher: form.verantwortlicher,
                rechtsgut: form.rechtsgut,
                straftat: form.straftat,
                method,
                timestamp: new Date().toLocaleTimeString()
            };

            setIsVerifying(false);
            onSubmit(newContext);
        }, 1500);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-lg border border-gray-200 dark:border-gray-700 overflow-hidden flex flex-col relative">
                
                {/* Case Search Overlay */}
                {isCaseSearchOpen && (
                    <div className="absolute inset-0 z-10 bg-white dark:bg-gray-900 flex flex-col animate-in fade-in slide-in-from-bottom-4 duration-200">
                        <div className="p-4 border-b border-gray-100 dark:border-gray-800 flex items-center gap-3">
                            <span className="material-symbols-outlined text-primary">folder_managed</span>
                            <input 
                                autoFocus
                                type="text" 
                                placeholder="Vorgang suchen (Nr. oder Titel)..."
                                className="flex-1 border-none bg-transparent outline-none text-sm font-bold"
                                value={caseSearchQuery}
                                onChange={(e) => setCaseSearchQuery(e.target.value)}
                            />
                            <button onClick={() => setIsCaseSearchOpen(false)} className="text-gray-400 hover:text-gray-600">
                                <span className="material-symbols-outlined">close</span>
                            </button>
                        </div>
                        <div className="flex-1 overflow-y-auto custom-scrollbar p-2">
                            {filteredCases.map(c => (
                                <button 
                                    key={c.number}
                                    onClick={() => handleCaseSelect(c.number)}
                                    className="w-full text-left p-3 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg group transition-colors border-b border-gray-50 dark:border-gray-800 last:border-0"
                                >
                                    <div className="text-xs font-mono font-bold text-primary group-hover:underline mb-0.5">{c.number}</div>
                                    <div className="text-sm font-medium text-gray-700 dark:text-gray-300">{c.title}</div>
                                </button>
                            ))}
                            {filteredCases.length === 0 && (
                                <div className="p-8 text-center text-gray-400 text-xs">Keine Vorgänge gefunden.</div>
                            )}
                        </div>
                    </div>
                )}

                {isVerifying ? (
                    <div className="p-12 flex flex-col items-center justify-center text-center">
                        <div className="size-16 border-4 border-primary/20 border-t-primary rounded-full animate-spin mb-6"></div>
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Prüfe Berechtigungsstufe...</h3>
                        <p className="text-xs text-gray-500">Kontext wird verifiziert und protokolliert.</p>
                        {prefillData && <p className="text-[10px] text-primary mt-4 font-mono font-bold">Automatische Übernahme aus Vorgang</p>}
                    </div>
                ) : (
                    <>
                        <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 bg-slate-900 text-white flex justify-between items-center">
                            <div className="flex items-center gap-3">
                                <span className="material-symbols-outlined text-blue-400">gavel</span>
                                <div>
                                    <h3 className="font-bold text-sm uppercase tracking-wide">Datenerhebungsprotokoll</h3>
                                    <p className="text-[10px] text-gray-400">Pflichtangaben gem. DSG-NRW</p>
                                </div>
                            </div>
                            <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
                                <span className="material-symbols-outlined">close</span>
                            </button>
                        </div>

                        <div className="p-6 overflow-y-auto max-h-[60vh] custom-scrollbar space-y-5">
                            <div className="bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-800 p-3 rounded-lg flex gap-3">
                                <span className="material-symbols-outlined text-blue-600">info</span>
                                <p className="text-xs text-blue-800 dark:text-blue-300">
                                    Für den Zugriff auf die zentrale Recherche ist die Angabe eines dienstlichen Anlasses zwingend erforderlich.
                                </p>
                            </div>

                            <div>
                                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1.5">
                                    Anlass <span className="text-red-500">*</span>
                                </label>
                                <select
                                    className={getInputClass(!!form.anlass, true)}
                                    value={form.anlass}
                                    onChange={(e) => setForm({ ...form, anlass: e.target.value })}
                                >
                                    <option value="">Bitte wählen...</option>
                                    <option>Vorgangsbearbeitung</option>
                                    <option>Ermittlung</option>
                                    <option>Ermittlung (Cybercrime)</option>
                                    <option>Strafverfolgung (Schwerkriminalität)</option>
                                    <option>Gefahrenabwehr (Sofort)</option>
                                </select>
                            </div>

                            {/* Dynamic Fields based on Anlass */}
                            {form.anlass === 'Gefahrenabwehr (Sofort)' && (
                                <div className="animate-in slide-in-from-top-2">
                                    <label className="block text-[10px] font-bold text-red-600 uppercase tracking-widest mb-1.5">
                                        Betroffenes Rechtsgut <span className="text-red-500">*</span>
                                    </label>
                                    <select
                                        className={getInputClass(!!form.rechtsgut, true)}
                                        value={form.rechtsgut}
                                        onChange={(e) => setForm({ ...form, rechtsgut: e.target.value })}
                                    >
                                        <option value="">Bitte wählen...</option>
                                        <option value="Leib und Leben">Leib und Leben (Gefahr im Verzug)</option>
                                        <option value="Freiheit der Person">Freiheit der Person</option>
                                        <option value="Bestand des Staates">Bestand des Staates</option>
                                        <option value="Eigentum">Eigentum (Erheblicher Wert)</option>
                                    </select>
                                </div>
                            )}

                            {(form.anlass === 'Ermittlung' || form.anlass === 'Strafverfolgung (Schwerkriminalität)' || form.anlass === 'Ermittlung (Cybercrime)') && (
                                <div className="animate-in slide-in-from-top-2">
                                    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1.5">
                                        Straftatbestand <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        list="crime-list"
                                        type="text"
                                        className={getInputClass(!!form.straftat, true)}
                                        placeholder="z.B. Diebstahl, Raub..."
                                        value={form.straftat}
                                        onChange={(e) => setForm({ ...form, straftat: e.target.value })}
                                    />
                                    <datalist id="crime-list">
                                        <option value="Diebstahl (§ 242 StGB)" />
                                        <option value="Raub (§ 249 StGB)" />
                                        <option value="Körperverletzung (§ 223 StGB)" />
                                        <option value="Betrug (§ 263 StGB)" />
                                        <option value="Mord / Totschlag" />
                                        <option value="Computerbetrug (§ 263a StGB)" />
                                        <option value="Datenveränderung (§ 303a StGB)" />
                                    </datalist>
                                </div>
                            )}

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1.5">
                                        Aktenzeichen
                                        {isAktenzeichenVisualRequired && <span className="text-red-500 ml-1">*</span>}
                                    </label>
                                    <div className="relative">
                                        <input
                                            type="text"
                                            className={`${getInputClass(hasAktenzeichen, isAktenzeichenVisualRequired)} pr-9 font-mono`}
                                            placeholder={isAktenzeichenVisualRequired ? 'Pflichtfeld (o. Grund)' : 'Optional'}
                                            value={form.aktenzeichen}
                                            onChange={(e) => setForm({ ...form, aktenzeichen: e.target.value })}
                                        />
                                        <button 
                                            onClick={() => setIsCaseSearchOpen(true)}
                                            className="absolute right-2 top-2 p-0.5 text-gray-400 hover:text-primary hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
                                            title="Vorgang suchen"
                                        >
                                            <span className="material-symbols-outlined text-lg">search</span>
                                        </button>
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1.5">
                                        Verantwortlicher <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        className={getInputClass(!!form.verantwortlicher, true)}
                                        value={form.verantwortlicher}
                                        onChange={(e) => setForm({ ...form, verantwortlicher: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1.5">
                                    Grund / Bemerkung 
                                    {isGrundVisualRequired && <span className="text-red-500 ml-1">*</span>}
                                </label>
                                <textarea
                                    className={`${getInputClass(hasGrund, isGrundVisualRequired)} h-20 resize-none`}
                                    placeholder={isGrundVisualRequired ? "Pflichtfeld (wenn kein AZ vorhanden)..." : "Optional (da AZ angegeben)"}
                                    value={form.grund}
                                    onChange={(e) => setForm({ ...form, grund: e.target.value })}
                                ></textarea>
                            </div>

                            {/* Collapsible Context Help */}
                            <div className="pt-2 border-t border-gray-100 dark:border-gray-800">
                                <button
                                    onClick={() => setShowContextInfo(!showContextInfo)}
                                    className="flex items-center gap-2 text-xs font-bold text-gray-500 hover:text-primary transition-colors w-full text-left"
                                >
                                    <span className="material-symbols-outlined text-lg">
                                        {showContextInfo ? 'visibility_off' : 'visibility'}
                                    </span>
                                    Welche Angaben erlauben welchen Kontext?
                                </button>
                                {showContextInfo && (
                                    <div className="mt-3 bg-gray-50 dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden text-[10px]">
                                        <div className="p-2 border-b border-gray-200 dark:border-gray-700 flex items-center gap-2">
                                            <span className="size-2 rounded-full bg-gray-400"></span>
                                            <span className="font-bold text-gray-600 dark:text-gray-300">Offen</span>
                                            <span className="text-gray-400 ml-auto">Vorgangsbearbeitung</span>
                                        </div>
                                        <div className="p-2 border-b border-gray-200 dark:border-gray-700 flex items-center gap-2">
                                            <span className="size-2 rounded-full bg-orange-500"></span>
                                            <span className="font-bold text-orange-600 dark:text-orange-400">Teilverdeckt</span>
                                            <span className="text-gray-400 ml-auto">Ermittlung / Cybercrime</span>
                                        </div>
                                        <div className="p-2 flex items-center gap-2">
                                            <span className="size-2 rounded-full bg-red-500"></span>
                                            <span className="font-bold text-red-600 dark:text-red-400">Verdeckt</span>
                                            <span className="text-gray-400 ml-auto">Gefahr im Verzug / Schwerkr.</span>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="p-4 border-t border-gray-100 dark:border-gray-800 flex justify-end gap-3 bg-gray-50 dark:bg-gray-800/50">
                            <button
                                onClick={onClose}
                                className="px-4 py-2 text-xs font-bold text-gray-500 hover:text-gray-700 transition-colors"
                            >
                                ABBRECHEN
                            </button>
                            <button
                                onClick={handleSubmit}
                                disabled={!isFormValid()}
                                className={`px-6 py-2 bg-slate-900 text-white rounded-lg text-xs font-bold shadow-md transition-all flex items-center gap-2 ${
                                    !isFormValid() 
                                    ? 'opacity-50 cursor-not-allowed' 
                                    : 'hover:bg-slate-800'
                                }`}
                            >
                                <span className="material-symbols-outlined text-sm">lock_open</span>
                                PROTOKOLLIEREN & STARTEN
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};
