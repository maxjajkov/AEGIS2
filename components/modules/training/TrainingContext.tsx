
import React, { useState } from 'react';

interface TrainingContextProps {
    onExit: () => void;
}

const STEPS = [
    { id: 1, title: 'Rechtliche Grundlagen', subtitle: 'Die Zweckbindung' },
    { id: 2, title: 'Navigation', subtitle: 'Start vom Dashboard' },
    { id: 3, title: 'Kontext setzen', subtitle: 'Protokollierung' },
    { id: 4, title: 'Recherche-Start', subtitle: 'Aktiver Modus' },
];

export const TrainingContext: React.FC<TrainingContextProps> = ({ onExit }) => {
    const [currentStep, setCurrentStep] = useState(1);
    
    // Simulation States
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formAnlass, setFormAnlass] = useState('');
    const [formAktenzeichen, setFormAktenzeichen] = useState('');

    const progress = (currentStep / STEPS.length) * 100;

    const handleNext = () => {
        if (currentStep < STEPS.length) {
            setCurrentStep(currentStep + 1);
        } else {
            onExit();
        }
    };

    const handleBack = () => {
        if (currentStep > 1) {
            setCurrentStep(currentStep - 1);
            if (currentStep === 3) setIsModalOpen(false); // Reset modal if going back
        }
    };

    // --- Simulation Actions ---

    const handleDashboardSearchClick = () => {
        if (currentStep === 2) {
            setCurrentStep(3);
            setIsModalOpen(true);
        }
    };

    const handleModalSubmit = () => {
        if (formAnlass && formAktenzeichen) {
            setIsModalOpen(false);
            setCurrentStep(4);
        }
    };

    // Fix: Only disable button during interactive steps where user MUST perform an action
    const isNextDisabled = currentStep === 2 || currentStep === 3;

    return (
        <div className="flex flex-col h-full w-full bg-white dark:bg-gray-900 absolute inset-0 z-50 animate-in fade-in zoom-in-95 duration-300">
            {/* Header / Progress */}
            <div className="h-20 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between px-8 bg-white dark:bg-gray-900 shrink-0 z-30 relative shadow-sm">
                <div className="flex items-center gap-4">
                    <div className="size-10 bg-blue-600 rounded-lg flex items-center justify-center text-white shadow-lg shadow-blue-500/30">
                        <span className="material-symbols-outlined">gavel</span>
                    </div>
                    <div>
                        <h2 className="text-lg font-black text-gray-900 dark:text-white uppercase tracking-tight leading-none">
                            Training: Erhebungskontext
                        </h2>
                        <p className="text-xs text-gray-500 font-bold mt-1">
                            Schritt {currentStep} von {STEPS.length}: <span className="text-blue-600">{STEPS[currentStep - 1].title}</span>
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-4 w-1/3">
                    <div className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-600 transition-all duration-500 ease-out" style={{ width: `${progress}%` }}></div>
                    </div>
                    <button onClick={onExit} className="text-gray-400 hover:text-red-500 transition-colors">
                        <span className="material-symbols-outlined">close</span>
                    </button>
                </div>
            </div>

            {/* Content Body */}
            <div className="flex-1 overflow-hidden flex relative">
                
                {/* Left: Instructions */}
                <div className="w-[350px] shrink-0 border-r border-gray-200 dark:border-gray-800 p-6 flex flex-col bg-white dark:bg-gray-900 overflow-y-auto shadow-[4px_0_24px_rgba(0,0,0,0.05)] z-20 relative">
                    <div className="space-y-6">
                        <div>
                            <h1 className="text-2xl font-black text-gray-900 dark:text-white mb-1">
                                {STEPS[currentStep - 1].title}
                            </h1>
                            <h3 className="text-sm text-blue-600 font-bold uppercase tracking-wide">
                                {STEPS[currentStep - 1].subtitle}
                            </h3>
                        </div>
                        
                        <div className="prose dark:prose-invert text-sm text-gray-600 dark:text-gray-300 leading-relaxed space-y-4">
                            {currentStep === 1 && (
                                <>
                                    <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl border border-blue-100 dark:border-blue-800">
                                        <p className="font-bold text-blue-800 dark:text-blue-300 mb-2">Grundsatz:</p>
                                        <p className="text-xs">
                                            Polizeiliche Datensysteme unterliegen strengen Zugriffsregeln. 
                                            Jede Abfrage wird protokolliert und muss einem konkreten Zweck dienen.
                                        </p>
                                    </div>
                                    <p>
                                        In AEGIS ist die Recherche strikt vom Vorgangsmanagement getrennt. 
                                        Bevor Sie auf Daten zugreifen können, müssen Sie einen <strong>Erhebungskontext</strong> definieren.
                                    </p>
                                    <ul className="list-disc pl-4 space-y-2 mt-4 text-xs font-medium">
                                        <li><strong>Offen:</strong> Standardbearbeitung, keine besonderen Maßnahmen.</li>
                                        <li><strong>Teilverdeckt:</strong> Sensible Ermittlungen (z.B. OK).</li>
                                        <li><strong>Verdeckt:</strong> Höchste Geheimhaltung, Zugriff nur für Spezialkräfte.</li>
                                    </ul>
                                </>
                            )}
                            {currentStep === 2 && (
                                <>
                                    <p>
                                        Sie befinden sich auf dem <strong>Dashboard</strong>. Dies ist Ihr Startpunkt.
                                    </p>
                                    <div className="bg-orange-50 dark:bg-orange-900/20 p-4 rounded-xl border-l-4 border-orange-500 shadow-sm">
                                        <p className="font-bold text-orange-800 dark:text-orange-300 mb-2 uppercase text-xs tracking-wider">Ihre Aufgabe</p>
                                        <p className="text-orange-700 dark:text-orange-400 font-medium">
                                            Klicken Sie in der linken Seitenleiste auf den Button <strong>"NEUE RECHERCHE"</strong>, um den Prozess zu starten.
                                        </p>
                                    </div>
                                    <p className="text-xs text-gray-500 mt-2">
                                        Alternativ finden Sie die Recherche auch unter dem Menüpunkt "Recherchewerkzeuge".
                                    </p>
                                </>
                            )}
                            {currentStep === 3 && (
                                <>
                                    <p>
                                        Das System verlangt nun eine Begründung für den Zugriff. Dieses Fenster wird "Datenerhebungsprotokoll" genannt.
                                    </p>
                                    <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-xl border-l-4 border-purple-500 shadow-sm">
                                        <p className="font-bold text-purple-800 dark:text-purple-300 mb-2 uppercase text-xs tracking-wider">Ihre Aufgabe</p>
                                        <ul className="list-disc pl-4 space-y-1 text-purple-700 dark:text-purple-400 font-medium">
                                            <li>Wählen Sie als Anlass <strong>"Ermittlung"</strong>.</li>
                                            <li>Geben Sie ein fiktives Aktenzeichen ein (z.B. <strong>2024-TEST</strong>).</li>
                                            <li>Bestätigen Sie mit <strong>"Protokollieren & Starten"</strong>.</li>
                                        </ul>
                                    </div>
                                </>
                            )}
                            {currentStep === 4 && (
                                <>
                                    <div className="flex flex-col items-center py-6 bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-100 dark:border-green-800">
                                        <span className="material-symbols-outlined text-5xl text-green-500 mb-2">lock_open</span>
                                        <p className="text-center font-black text-green-700 dark:text-green-400">Kontext aktiv!</p>
                                    </div>
                                    <p>
                                        Die Rechercheumgebung ist nun freigeschaltet. Alle folgenden Suchanfragen werden unter dem angegebenen Aktenzeichen protokolliert.
                                    </p>
                                    <p className="text-xs text-gray-500">
                                        Beachten Sie die Statusanzeige unten links in der Sidebar ("Protokoll aktiv").
                                    </p>
                                </>
                            )}
                        </div>
                    </div>
                </div>

                {/* Right: Simulation Area */}
                <div className="flex-1 bg-gray-100 dark:bg-black/20 flex flex-col overflow-hidden relative">
                    
                    {/* TRAINING BANNER */}
                    <div className="bg-blue-600 text-white px-4 py-1.5 flex items-center justify-center gap-2 text-xs font-black uppercase tracking-widest shadow-md z-20">
                        <span className="material-symbols-outlined text-base">school</span>
                        SIMULATION - NAVIGATIONSTRAINING
                    </div>

                    <div className="flex-1 overflow-y-auto custom-scrollbar relative bg-[#f8fafc] dark:bg-gray-900/50 p-8 flex items-center justify-center">
                        
                        {currentStep === 1 && (
                            <div className="flex flex-col items-center text-center opacity-50 grayscale">
                                <div className="size-32 bg-white dark:bg-gray-800 rounded-2xl shadow-sm mb-4 border border-gray-200 dark:border-gray-700"></div>
                                <h3 className="text-xl font-bold text-gray-400">Dashboard-Vorschau</h3>
                                <p className="text-gray-400">Wird im nächsten Schritt aktiviert.</p>
                            </div>
                        )}

                        {currentStep >= 2 && currentStep !== 4 && (
                            // MOCK DASHBOARD
                            <div className="w-full max-w-5xl h-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl shadow-2xl flex overflow-hidden relative transform scale-95">
                                {/* Sidebar Mock */}
                                <div className="w-64 border-r border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-4 flex flex-col gap-4">
                                    <div className="h-10 bg-gray-100 dark:bg-gray-800 rounded-lg w-full mb-4"></div>
                                    
                                    <div className="space-y-2">
                                        <div className="h-10 bg-gray-900 dark:bg-primary rounded-lg w-full flex items-center justify-center text-white font-bold text-xs gap-2 opacity-50">
                                            <span>NEUER VORGANG</span>
                                        </div>
                                        <div className="h-10 bg-blue-600 text-white rounded-lg w-full flex items-center justify-center font-bold text-xs gap-2 opacity-50">
                                            <span>RECHERCHEKARTE</span>
                                        </div>
                                        {/* THE TARGET BUTTON */}
                                        <button 
                                            onClick={handleDashboardSearchClick}
                                            className={`h-10 w-full flex items-center justify-center font-bold text-xs gap-2 rounded-lg transition-all ${
                                                currentStep === 2 
                                                ? 'bg-white border-2 border-blue-500 text-blue-600 shadow-lg shadow-blue-500/30 scale-105 animate-pulse' 
                                                : 'bg-white border border-gray-200 text-gray-400'
                                            }`}
                                        >
                                            <span className="material-symbols-outlined">search</span> NEUE RECHERCHE
                                        </button>
                                    </div>
                                    
                                    <div className="mt-8 space-y-2 opacity-30 pointer-events-none">
                                        {[1,2,3,4].map(i => <div key={i} className="h-8 bg-gray-50 dark:bg-gray-800 rounded w-full"></div>)}
                                    </div>
                                </div>
                                
                                {/* Content Mock */}
                                <div className="flex-1 bg-gray-50 dark:bg-black/10 p-8 grid grid-cols-2 gap-4 opacity-50 pointer-events-none">
                                     <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm h-40"></div>
                                     <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm h-40"></div>
                                     <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm h-full col-span-2"></div>
                                </div>

                                {/* CONTEXT MODAL OVERLAY */}
                                {isModalOpen && (
                                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
                                        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-md border border-gray-200 dark:border-gray-700 overflow-hidden animate-in zoom-in-95 duration-200">
                                            <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 bg-slate-900 text-white flex justify-between items-center">
                                                <div className="flex items-center gap-3">
                                                    <span className="material-symbols-outlined text-blue-400">gavel</span>
                                                    <div>
                                                        <h3 className="font-bold text-sm uppercase tracking-wide">Datenerhebungsprotokoll</h3>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="p-6 space-y-4">
                                                <div>
                                                    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1.5">
                                                        Anlass <span className="text-red-500">*</span>
                                                    </label>
                                                    <select
                                                        className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-lg p-2.5 bg-gray-50 dark:bg-gray-800 focus:ring-2 focus:ring-blue-500"
                                                        value={formAnlass}
                                                        onChange={(e) => setFormAnlass(e.target.value)}
                                                    >
                                                        <option value="">Bitte wählen...</option>
                                                        <option value="Ermittlung">Ermittlung</option>
                                                        <option value="Gefahrenabwehr">Gefahrenabwehr</option>
                                                    </select>
                                                </div>
                                                <div>
                                                    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1.5">
                                                        Aktenzeichen <span className="text-red-500">*</span>
                                                    </label>
                                                    <input
                                                        type="text"
                                                        className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-lg p-2.5 bg-gray-50 dark:bg-gray-800 focus:ring-2 focus:ring-blue-500 font-mono"
                                                        placeholder="z.B. 2024-..."
                                                        value={formAktenzeichen}
                                                        onChange={(e) => setFormAktenzeichen(e.target.value)}
                                                    />
                                                </div>
                                            </div>
                                            <div className="p-4 border-t border-gray-100 dark:border-gray-800 flex justify-end gap-3 bg-gray-50 dark:bg-gray-800/50">
                                                <button
                                                    onClick={handleModalSubmit}
                                                    disabled={!formAnlass || !formAktenzeichen}
                                                    className="px-6 py-2 bg-slate-900 text-white rounded-lg text-xs font-bold shadow-md transition-all hover:bg-slate-800 disabled:opacity-50"
                                                >
                                                    PROTOKOLLIEREN & STARTEN
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {currentStep === 4 && (
                            <div className="w-full max-w-5xl h-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in duration-500">
                                {/* MOCK RESEARCH INTERFACE */}
                                <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-800 flex items-center gap-4 bg-white dark:bg-gray-900">
                                    <span className="text-sm font-bold text-gray-400">RECHERCHE</span>
                                    <div className="flex-1 relative">
                                        <input type="text" className="w-full bg-gray-100 dark:bg-gray-800 rounded-lg py-2 px-4 text-sm" placeholder="Globale Suche..." />
                                        <span className="material-symbols-outlined absolute right-3 top-2 text-gray-400">search</span>
                                    </div>
                                </div>
                                <div className="flex-1 bg-gray-50 dark:bg-black/10 flex items-center justify-center">
                                    <div className="text-center">
                                        <div className="size-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                                            <span className="material-symbols-outlined text-4xl">lock_open</span>
                                        </div>
                                        <h3 className="text-lg font-bold text-gray-700 dark:text-gray-300">Zugriff erteilt</h3>
                                        <p className="text-sm text-gray-500">Kontext: {formAnlass} ({formAktenzeichen})</p>
                                    </div>
                                </div>
                                {/* Footer Context Bar */}
                                <div className="p-2 border-t border-gray-100 dark:border-gray-800 bg-slate-50 dark:bg-slate-900 flex gap-4">
                                    <div className="flex items-center gap-2 px-2">
                                        <div className="size-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
                                            <span className="material-symbols-outlined text-xs">search</span>
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-bold text-gray-900 dark:text-white">Protokoll aktiv</p>
                                            <p className="text-[9px] text-gray-500 font-mono">{formAktenzeichen}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                    </div>
                </div>
            </div>

            {/* Footer Navigation */}
            <div className="h-20 border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 px-8 flex items-center justify-between shrink-0 z-30 relative shadow-[0_-4px_24px_rgba(0,0,0,0.05)]">
                <button 
                    onClick={handleBack}
                    disabled={currentStep === 1}
                    className="px-6 py-3 rounded-xl font-bold text-sm text-gray-600 hover:bg-gray-100 disabled:opacity-30 transition-colors"
                >
                    Zurück
                </button>
                <div className="flex items-center gap-4">
                    {isNextDisabled && (
                        <span className="text-xs font-bold text-orange-600 animate-pulse bg-orange-50 px-2 py-1 rounded">
                            Bitte Aufgabe im Simulator lösen
                        </span>
                    )}
                    <button 
                        onClick={handleNext}
                        disabled={isNextDisabled}
                        className="px-8 py-3 bg-blue-600 text-white rounded-xl font-bold text-sm shadow-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
                    >
                        {currentStep === STEPS.length ? 'Abschließen' : 'Weiter'}
                        <span className="material-symbols-outlined text-lg">arrow_forward</span>
                    </button>
                </div>
            </div>
        </div>
    );
};
